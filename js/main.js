// ===== EDIT THIS: WhatsApp number with country code, digits only (e.g. 919876543210) =====
var WA_NUMBER = "918653535638";
// Reception phone number used by the Call buttons (country code + number, digits only)
var CALL_NUMBER = "918653535638";
// ======================================================================================
var $ = function(id){return document.getElementById(id)};
var inEl=$("in"), outEl=$("out");
function iso(d){var m=d.getMonth()+1,day=d.getDate();return d.getFullYear()+"-"+(m<10?"0":"")+m+"-"+(day<10?"0":"")+day}
function pretty(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
function nightsBetween(a,b){return Math.round((new Date(b)-new Date(a))/86400000)}
var today=new Date(); inEl.min=iso(today); outEl.min=iso(new Date(today.getTime()+86400000));
$("yr").textContent=today.getFullYear();

function update(){
  if(inEl.value){
    var next=new Date(new Date(inEl.value).getTime()+86400000); outEl.min=iso(next);
    if(outEl.value && outEl.value<=inEl.value) outEl.value="";
  }
  var n=$("nights");
  if(inEl.value && outEl.value){var k=nightsBetween(inEl.value,outEl.value); n.textContent=k+(k===1?" night":" nights")+" selected"}
  else n.textContent="";
}
inEl.addEventListener("change",update); outEl.addEventListener("change",update);

function waLink(text){return "https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(text)}
$("wa-link").href=waLink("Hello Nine Ten Hotel, I have a question.");
$("wa-float").href=waLink("Hello Nine Ten Hotel, I have a question.");

$("send").addEventListener("click",function(){
  var err=$("err"); err.textContent="";
  if(!inEl.value||!outEl.value){err.textContent="Please choose check-in and check-out dates.";return}
  var k=nightsBetween(inEl.value,outEl.value);
  var name=$("name").value.trim();
  var msg="Hello Nine Ten Hotel, I’d like to check availability.\n\n"+
    (name?"Name: "+name+"\n":"")+
    "Check-in: "+pretty(inEl.value)+"\n"+
    "Check-out: "+pretty(outEl.value)+" ("+k+(k===1?" night":" nights")+")\n"+
    "Guests: "+$("guests").value+"\n"+
    "Rooms: "+$("rooms").value+"\n"+
    "Room type: "+$("type").value;
  window.open(waLink(msg),"_blank","noopener");
});


// ===== Hero photo gallery: auto-plays, swipe or drag to change, dots to jump =====
(function(){
  var box=$("slides"), dots=$("dots"); if(!box||!dots) return;
  var slides=box.querySelectorAll(".slide"), cur=0, timer=null, startX=null;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SECONDS=5; // time each photo stays on screen
  slides.forEach(function(_,i){
    var b=document.createElement("button"); b.type="button"; b.setAttribute("aria-label","Show photo "+(i+1));
    b.addEventListener("click",function(){go(i);restart()}); dots.appendChild(b);
  });
  function go(i){
    cur=(i+slides.length)%slides.length;
    slides.forEach(function(el,k){el.classList.toggle("on",k===cur)});
    for(var k=0;k<dots.children.length;k++) dots.children[k].classList.toggle("on",k===cur);
  }
  function start(){ if(!reduce && !timer) timer=setInterval(function(){go(cur+1)},SECONDS*1000) }
  function stop(){ clearInterval(timer); timer=null }
  function restart(){ stop(); start() }
  box.addEventListener("pointerdown",function(e){startX=e.clientX;stop()});
  box.addEventListener("pointerup",function(e){
    if(startX!==null){var d=e.clientX-startX; if(Math.abs(d)>40) go(cur+(d<0?1:-1));}
    startX=null; start();
  });
  box.addEventListener("pointercancel",function(){startX=null;start()});
  document.addEventListener("visibilitychange",function(){document.hidden?stop():start()});
  go(0); start();
})();


// ===== Map: load the live Google map; show an illustrated map if it is blocked or offline =====
(function(){
  var fr=$("mapframe"), fb=$("mapfb"); if(!fr||!fb) return;
  function fallback(){ fr.style.display="none"; fb.hidden=false; }
  document.addEventListener("securitypolicyviolation",function(e){
    if(/google/.test(e.blockedURI||"")) fallback();
  });
  if(!navigator.onLine){ fallback(); return; }
  fr.src=fr.getAttribute("data-src");
})();


// ===== Call buttons =====
(function(){
  var n=String(CALL_NUMBER).replace(/\D/g,"");
  var pretty=n.length===12?"+"+n.slice(0,2)+" "+n.slice(2,7)+" "+n.slice(7):"+"+n;
  ["call-float","call-link"].forEach(function(id){var a=$(id); if(a) a.href="tel:+"+n});
  var t=$("call-link"); if(t) t.textContent=pretty;
})();


// ===== Room photo sliders: auto-change, swipe or drag, dots =====
(function(){
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SECONDS=6; // time each room photo stays on screen
  document.querySelectorAll(".rs").forEach(function(box,bi){
    var slides=box.querySelectorAll(".rslide"); if(slides.length<2) return;
    var dots=document.createElement("div"); dots.className="rdots"; box.appendChild(dots);
    var cur=0,timer=null,startX=null;
    slides.forEach(function(_,i){
      var b=document.createElement("button"); b.type="button"; b.setAttribute("aria-label","Show photo "+(i+1));
      b.addEventListener("click",function(){go(i)}); dots.appendChild(b);
    });
    function go(i){
      cur=(i+slides.length)%slides.length;
      slides.forEach(function(el,k){el.classList.toggle("on",k===cur)});
      for(var k=0;k<dots.children.length;k++) dots.children[k].classList.toggle("on",k===cur);
    }
    function start(){ if(!reduce&&!timer) timer=setInterval(function(){go(cur+1)},SECONDS*1000) }
    function stop(){ clearInterval(timer); timer=null }
    box.addEventListener("pointerdown",function(e){startX=e.clientX;stop()});
    box.addEventListener("pointerup",function(e){
      if(startX!==null){var d=e.clientX-startX; if(Math.abs(d)>40) go(cur+(d<0?1:-1));}
      startX=null; start();
    });
    box.addEventListener("pointercancel",function(){startX=null;start()});
    go(0); setTimeout(start,bi*1500); // staggered so all four do not change at once
  });
})();
