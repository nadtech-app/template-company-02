jQuery(document).ready(function(){showMoreJS();changeCountry();NKcustomSelect();toggleTermChild();changeTabs();jQuery(document).on("click",".has-off-canvas-left header#header",function(e){if(jQuery(".mfp-ready .mfp-close").length){e.preventDefault();jQuery(".mfp-ready .mfp-close").trigger("click")}})
clickScroll();NKSwiper();jQuery(".show-filter-btn").click(function(){jQuery(this).closest(".category_news").toggleClass("show")})
jQuery(".close-filter").click(function(){jQuery(this).closest(".category_news").removeClass("show")})})
function clickScroll(){jQuery(".click-scroll").click(function(e){e.preventDefault();var target=jQuery(this).attr('href');jQuery('html, body').stop().animate({scrollTop:jQuery(target).offset().top-150},1000);return!1})}
function showMoreJS(){if(jQuery(".load-more-items-js").length){jQuery(".load-more-items-js").each(function(){var thisEl=jQuery(this),showNumber=thisEl.attr("data-show"),showMoreNumber=thisEl.attr("data-show-more");thisEl.find(".load-more-items-append > div").hide();thisEl.find(".load-more-items-append > div").slice(0,showNumber).show();thisEl.find(".load-more-js").on("click",function(e){var thisBtn=jQuery(this);e.preventDefault();thisEl.find(".load-more-items-append > div:hidden").slice(0,showMoreNumber).slideDown();if(thisEl.find(".load-more-items-append > div:hidden").length==0){thisBtn.remove()}})})}}
function NKcustomSelect(){jQuery('select.custom-sl').each(function(){if(jQuery(this).hasClass("select-hidden")){return}
var $this=jQuery(this),numberOfOptions=jQuery(this).children('option').length
$this.addClass('select-hidden')
var val=jQuery(this).val();$this.wrap('<div class="select"></div>')
$this.after('<div class="select-styled"></div>')
jQuery(this).hide();var $styledSelect=$this.next('div.select-styled')
var $list=jQuery('<ul />',{'class':'select-options'}).insertAfter($styledSelect)
for(var i=0;i<numberOfOptions;i++){var active=(val==$this.children('option').eq(i).val())?'active':'';$styledSelect.text($this.children('option:selected').text());jQuery('<li />',{text:$this.children('option').eq(i).text(),rel:$this.children('option').eq(i).val(),crclass:$this.children('option').eq(i).attr('class'),'data-class-section':$this.children('option').eq(i).attr('data-class-section'),class:active,}).appendTo($list)}
var $listItems=$list.children('li')
$styledSelect.click(function(e){e.stopPropagation()
jQuery('div.select-styled.active').not(this).each(function(){jQuery(this).removeClass('active').next('ul.select-options').slideUp()})
jQuery(this).toggleClass('active').next('ul.select-options').slideToggle()})
$listItems.click(function(e){$listItems.removeClass("active")
jQuery(this).addClass("active")
e.stopPropagation();$styledSelect.text(jQuery(this).text()).removeClass('active');$this.val(jQuery(this).attr('rel'));$this.trigger('change');$list.slideUp()})
jQuery(document).click(function(){$styledSelect.removeClass('active')
$list.slideUp()})
jQuery("ul.select-options").slideUp()})}
function toggleTermChild(){jQuery(document).on("click",".category_menu .category_list span.toggle-term-child",function(e){e.preventDefault();jQuery(this).parent().next().slideToggle();jQuery(this).closest("li").toggleClass("active")})}
function changeTabs(){jQuery(document).on("click",".tabs-container .tab-title",function(e){e.preventDefault();if(jQuery(this).hasClass("active")){return}
var thisEl=jQuery(this),parentEl=thisEl.closest(".tabs-container"),id=thisEl.attr("data-id");parentEl.find(".active").removeClass("active");parentEl.find(".tab-content."+id).addClass("active");thisEl.addClass("active")})}
function changeCountry(){if(countriesData&&countriesData.length&&jQuery(".fake-select-country").length){jQuery.each(countriesData,function(index,item){jQuery(".fake-select-country").append(`<option value="${item.name}">${item.name}</option>`)})
jQuery(document).on("change",".fake-select-country",function(){var value=jQuery(this).val(),defaultValue=jQuery(".fake-select-branch").data("default-value"),options=`<option value="" selected>${defaultValue}</option>`;jQuery.each(countriesData,function(index,item){if(item.name==value){jQuery.each(item.branches,function(index_branch,item_branch){options+=`<option value="${item_branch}">${item_branch}</option>`})}})
jQuery(".fake-select-branch").html(options);jQuery("input.hidden-input[name='country']").attr("value",value);jQuery("input.hidden-input[name='branch']").attr("value","")})
jQuery(document).on("change",".fake-select-branch",function(){var value=jQuery(this).val();jQuery("input.hidden-input[name='branch']").attr("value",value)})}}
function NKSwiper(){var landingSwiperThumb=new Swiper(".landing-swiper-thumb",{speed:800,slidesPerView:6,breakpoints:{992:{slidesPerView:6,},768:{slidesPerView:4,},300:{slidesPerView:3,}}})
var landingSwiper=new Swiper(".landing-swiper",{speed:800,thumbs:{swiper:landingSwiperThumb},effect:'fade',autoplay:{delay:5000,disableOnInteraction:!1,}})
var landingSwiperVertical=new Swiper(".landing-swiper-vertical",{direction:'vertical',slidesPerView:3,speed:800,centeredSlides:!0,loop:!0,grabCursor:!0,slideToClickedSlide:!0,on:{slideChange:function(){var currentIndex=this.realIndex;jQuery(".landing-vertical-swiper-wrap .gallery-wrap").removeClass("active");jQuery(".landing-vertical-swiper-wrap .gallery-wrap.landing-gallery-"+currentIndex).addClass("active")}},breakpoints:{768:{slidesPerView:3,centeredSlides:!0,},300:{slidesPerView:2,centeredSlides:!1,}}})
jQuery(".landing-gallery-swiper").each(function(){var id=jQuery(this).attr("data-id");var gallerySwiper=new Swiper(`.landing-gallery-${id} .swiper`,{speed:800,navigation:{nextEl:`.landing-gallery-${id} .next`,prevEl:`.landing-gallery-${id} .prev`,}})})}
;