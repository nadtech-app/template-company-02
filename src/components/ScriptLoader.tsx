"use client";
import { useEffect } from "react";
import type { Script } from "@/lib/site";

// Runs the original WordPress scripts in order after hydration (React never executes injected <script>).
export default function ScriptLoader({ scripts }: { scripts: Script[] }) {
  useEffect(() => {
    // Guard against a second run (Strict Mode / remount): WP scripts are not idempotent.
    const w = window as unknown as { __wpScriptsLoaded?: boolean };
    if (w.__wpScriptsLoaded) return;
    w.__wpScriptsLoaded = true;
    // The page is already loaded, so late DOMContentLoaded/load listeners would never fire: run them now.
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (type: string, fn: EventListenerOrEventListenerObject, opts?: boolean | AddEventListenerOptions) {
      if ((type === "DOMContentLoaded" && this === document) || (type === "load" && this === window)) {
        setTimeout(() => (typeof fn === "function" ? fn.call(this, new Event(type)) : fn.handleEvent(new Event(type))));
        return;
      }
      return add.call(this, type, fn, opts);
    };
    (async () => {
      for (const s of scripts) {
        const el = document.createElement("script");
        if (s.src) {
          el.src = s.src;
          await new Promise((done) => { el.onload = el.onerror = done; document.body.appendChild(el); });
        } else {
          el.text = s.code;
          document.body.appendChild(el);
        }
      }
      EventTarget.prototype.addEventListener = add;
      document.documentElement.classList.remove("loading-site");
    })();
  }, [scripts]);
  return null;
}
