/* Google Analytics 4 for jewellerstudio.com. Loaded after the gtag.js library. */
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
gtag("js",new Date());
gtag("config","G-GEKJ6BNY99");
/* count clicks on WhatsApp, phone and email links as events (useful for seeing which pages bring enquiries) */
document.addEventListener("click",function(e){
 var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
 var h=a.getAttribute("href")||"",n=null;
 if(h.indexOf("wa.me")>-1||h.indexOf("whatsapp.com")>-1)n="whatsapp_click";
 else if(h.indexOf("tel:")===0)n="phone_click";
 else if(h.indexOf("mailto:")===0)n="email_click";
 if(n)gtag("event",n,{link_text:(a.textContent||"").trim().slice(0,60),page_path:location.pathname,transport_type:"beacon"});
},true);
