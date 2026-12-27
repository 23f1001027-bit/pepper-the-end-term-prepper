import { ARCHIVE_AT, ET_OVER } from "./dates";

// Small scripts that run before React does. Kept out of "use client" files so the layout can read them as plain text.

/** Sets light or dark before the first paint, so the page never flashes. */
export const themeScript = `(function(){try{var t=localStorage.getItem('pepper-theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`;

/** Marks the page before the first paint when the exam is over or Pepper is archived. */
export const dateScript = `(function(){var c=document.documentElement.classList,n=Date.now();if(n>=${ET_OVER})c.add('exam-over');if(n>=${ARCHIVE_AT})c.add('archived')})()`;

/** Fired just before Pepper reloads itself, so anything only kept in memory can be tucked away first. */
export const HEAL_EVENT = "pepper:heal";

/**
 * Runs before anything else on the page, so it still works if the rest of Pepper fails to start.
 * pepperHeal() reloads the page after a short wait: at most 3 times in 5 minutes, so a page that can't be fixed by
 * reloading never loops. It's called when a piece of the site doesn't load (often because a new version just went
 * live) and by the crash screens below. It returns the wait in ms, or -1 when it has given up.
 */
export const healScript = `(function(){
var KEY="pepper-heal",WAIT=[400,4000,15000],going=0;
window.pepperHeal=function(){
  if(going)return going;
  var h={n:0,t:0};
  try{h=JSON.parse(sessionStorage.getItem(KEY))||h}catch(e){}
  if(Date.now()-h.t>300000)h.n=0;
  if(h.n>=WAIT.length)return -1;
  going=WAIT[h.n];
  var go=function(){
    try{sessionStorage.setItem(KEY,JSON.stringify({n:h.n+1,t:Date.now()}))}catch(e){return}
    try{window.dispatchEvent(new Event("${HEAL_EVENT}"))}catch(e){}
    location.reload()
  };
  setTimeout(function(){navigator.onLine===false?window.addEventListener("online",go,{once:true}):go()},going);
  return going
};
var chunk=/ChunkLoadError|Loading (CSS )?chunk|Failed to load chunk|dynamically imported module|Importing a module script failed/i;
window.addEventListener("error",function(e){
  var el=e.target,src=el&&(el.src||el.href);
  if((typeof src==="string"&&src.indexOf("/_next/static/")>0&&(el.tagName==="SCRIPT"||el.rel==="stylesheet"))||chunk.test(e.message||""))window.pepperHeal()
},true);
window.addEventListener("unhandledrejection",function(e){var r=e.reason;if(r&&chunk.test(r.name+" "+r.message))window.pepperHeal()});
})()`;
