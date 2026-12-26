/**
 * The one inline script in <head>. It runs before the body is parsed,
 * so it can set state on <html> that the first paint already honours.
 * Kept out of client modules so the layout can inline it as a string.
 *
 * 1. Motion preference. Restores "pause motion" from localStorage, so a
 *    visitor who paused motion never sees a frame of it.
 *
 * 2. Deep links. A URL with a hash renders every section at full size
 *    (see "render-all" in globals.css), so the first jump lands exactly.
 *
 * 3. Hero loader. On a full page load of "/", sets <html data-intro="loading">:
 *    a paper screen with "Loading" and a 1-100 counter, and the real hero
 *    star spinning in the centre. At 100 the state becomes "reveal": the
 *    screen dissolves, the star slows to upright and springs into its slot
 *    beside the wordmark as the letters rise in. Then the attribute is
 *    removed and the hero is exactly the resting hero.
 *    - The counter follows elapsed time, so a busy main thread catches up
 *      instead of stalling, and it can't pass 99 until fonts and the page
 *      have loaded.
 *    - Any click, key, wheel or touch skips straight to the reveal.
 *    - Skipped for reduced motion, paused motion, deep links (#contact),
 *      other pages, and a return from /creative ("Back to daylight" leaves a
 *      re:return note). Client-side navigation never runs this script.

 *    - Failsafes: a timer reveals after INTRO.maxMs whatever happens, and
 *      globals.css fades the screen on its own after 6.5s even if this
 *      script dies.
 *    - The page underneath renders normally; nothing waits for the loader.
 *    - The counter and the star's position are custom properties on the two
 *      elements that read them, never on <html>. Custom properties inherit,
 *      so writing one on <html> restyles the whole page, and the counter
 *      changes about a hundred times while the page is trying to start.
 */
export const MOTION_STORAGE_KEY = "motion";

/** Loader timing. Tune here. */
export const INTRO = {
  /** The counter takes at least this long to reach 100. */
  minMs: 2000,
  /** Reveal no later than this, loaded or not. */
  maxMs: 5000,
  /** How long "100" stays on screen before the reveal. */
  holdMs: 220,
  /** One full turn of the spinning star. Keep in sync with --intro-spin in globals.css. */
  spinMs: 1300,
  /** The counter waits here until the page has loaded. */
  ceiling: 99,
  /** Star size on the loading screen, in px (scaled to the viewport). */
  starMin: 72,
  starMax: 132,
} as const;

export const bootScript = `(function(){
var d=document.documentElement;
try{
var back=false;try{back=sessionStorage.getItem("re:return")==="1";if(back)sessionStorage.removeItem("re:return")}catch(_){}
if(location.hash)d.classList.add("render-all");
var paused=localStorage.getItem("${MOTION_STORAGE_KEY}")==="paused";
if(paused)d.dataset.motion="paused";
if(paused||back||location.pathname!=="/"||location.hash||!window.matchMedia||!matchMedia("(prefers-reduced-motion: no-preference)").matches)return;
var MIN=${INTRO.minMs},MAX=${INTRO.maxMs},HOLD=${INTRO.holdMs},SPIN=${INTRO.spinMs},CEIL=${INTRO.ceiling};
d.setAttribute("data-intro","loading");
if(window.performance&&performance.mark)performance.mark("hero-intro");
var t0=performance.now(),ready=false,revealed=false,done=false,shown=1,at100=0,star=null,num=null,vpKey="";
var count=function(n){if(!num)num=document.querySelector(".intro-count");if(num)num.style.setProperty("--intro-count",n)};
var input=["pointerdown","keydown","wheel","touchstart"];
var skip=function(){reveal()};
var measure=function(){
if(done)return;
var word=document.getElementById("hero-name");star=document.querySelector("[data-intro-star]");
if(!word||!star){star=null;return}
var r=star.offsetParent.getBoundingClientRect();
var size=Math.min(Math.max(Math.min(d.clientWidth,innerHeight)*0.17,${INTRO.starMin}),${INTRO.starMax});
var dx=Math.round(d.clientWidth/2-(r.left+star.offsetLeft+star.offsetWidth/2))+"px";
var dy=Math.round(innerHeight/2-(r.top+star.offsetTop+star.offsetHeight/2))+"px";
var scale=(size/star.offsetWidth).toFixed(3);
star.style.setProperty("--intro-dx",dx);
star.style.setProperty("--intro-dy",dy);
star.style.setProperty("--intro-scale",scale);
};
var clear=function(){
if(done)return;done=true;
d.removeAttribute("data-intro");
if(star)["--intro-dx","--intro-dy","--intro-scale"].forEach(function(p){star.style.removeProperty(p)});
if(num)num.style.removeProperty("--intro-count");
input.forEach(function(e){removeEventListener(e,skip,true)});
removeEventListener("resize",measure);
};
var settle=function(){
var list=document.getAnimations?document.getAnimations().filter(function(a){return /^(intro-|sticker-in)/.test(a.animationName||"")&&a.playState!=="finished"}):[];
if(!list.length)return clear();
Promise.all(list.map(function(a){return a.finished})).then(clear,clear);
};
var reveal=function(){
if(revealed||done)return;revealed=true;
try{
shown=100;count("100");
if(!star)measure();
var svg=star&&star.querySelector("svg");
var spin=svg&&svg.getAnimations?svg.getAnimations().filter(function(a){return a.animationName==="star-spin"})[0]:null;
var angle=spin&&spin.currentTime!=null?(spin.currentTime%SPIN)/SPIN*360:0;
d.setAttribute("data-intro","reveal");
if(svg&&svg.animate)svg.animate([{rotate:angle+"deg"},{rotate:(Math.ceil((angle+45)/360)*360)+"deg"}],{duration:900,easing:"cubic-bezier(0.22, 1, 0.36, 1)"});
}catch(e){d.setAttribute("data-intro","reveal")}
setTimeout(settle,1700);
setTimeout(clear,4500);
};
// Mostly steady, easing a little near the end, so every number is readable.
var easeOut=function(x){return 0.55*x+0.45*(1-(1-x)*(1-x))};
var frame=function(now){
if(revealed||done)return;
try{
var vp=d.clientWidth+"x"+innerHeight;
if(!star||vp!==vpKey){vpKey=vp;measure()}
var el=now-t0,f=Math.min(el/MIN,1),target;
if(ready)target=f>=1?100:100*easeOut(f);
else target=Math.min(92*easeOut(f)+(f>=1?(CEIL-92)*(1-Math.exp((MIN-el)/900)):0),CEIL);
shown=Math.max(shown,Math.min(100,Math.floor(target)));
count(String(shown));
if(shown>=100){if(!at100)at100=now;if(now-at100>=HOLD)return reveal()}
requestAnimationFrame(frame);
}catch(e){reveal()}
};
input.forEach(function(e){addEventListener(e,skip,{capture:true,passive:true})});
addEventListener("resize",measure);
setTimeout(reveal,MAX);
setTimeout(clear,MAX+4500);
Promise.all([document.fonts&&document.fonts.ready,new Promise(function(res){if(document.readyState==="complete")res();else addEventListener("load",function(){res()})})]).then(function(){ready=true;measure()},function(){ready=true});
requestAnimationFrame(frame);
}catch(e){d.removeAttribute("data-intro")}
})();`;
