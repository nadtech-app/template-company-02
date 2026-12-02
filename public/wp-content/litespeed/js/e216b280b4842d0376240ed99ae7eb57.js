jQuery(document).ready(function(){jQuery(document).delegate(".NK-form .invalid .NK-form-error-mess","click",function(){jQuery(this).parents(".invalid").removeClass("invalid")})
NKInitDatepicker();NKChangeFormsTabs()})
function NKInitDatepicker(){var options=null,defaultDate=null;jQuery("[use-datepicker=true]").each(function(){options=jQuery(this).data("options")||{};console.log(options)
defaultDate=jQuery(this).val();jQuery(this).datepicker({changeYear:!0,changeMonth:!0,dateFormat:"dd-mm-yy",defaultDate:defaultDate,yearRange:`${(new Date()).getFullYear() - 100}:${new Date().getFullYear()}`,...options})})}
function NKChangeFormsTabs(){jQuery(".NK-forms-popup .popup-navigation > div").click(function(){var thisEl=jQuery(this),target=jQuery(this).attr("data-target"),direction=jQuery(this).attr("data-direction");jQuery(".NK-forms-popup .popup-item.is-active").removeClass("is-active");jQuery(".popup-item."+target).addClass("is-active")})}
;