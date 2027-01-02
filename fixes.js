(function(){
var st=document.createElement('style');
st.textContent='section[aria-label="תגובות לכתבה"] iframe:nth-of-type(n+2){display:none!important}';
document.head.appendChild(st);
function trimComments(){document.querySelectorAll('section[aria-label="תגובות לכתבה"]').forEach(function(s){s.querySelectorAll('iframe').forEach(function(f,i){if(i>0)f.remove();});});}
function footerLinks(){var last=null;document.querySelectorAll('a').forEach(function(a){if((a.textContent||'').trim()==='צור קשר')last=a;});if(last&&!document.getElementById('privacy-footer-link')){var p=document.createElement('a');p.id='privacy-footer-link';p.href='/?privacy=1';p.textContent='מדיניות פרטיות';p.style.cssText='display:block;text-align:center;padding:8px;color:#fff;opacity:.85;font-size:14px';last.parentNode.appendChild(p);}}
function cleanSearch(){document.querySelectorAll('a,button').forEach(function(el){if(el.children.length===0&&(el.textContent||'').trim()==='חיפוש')el.style.display='none';});}
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function dataToBlob(data){var comma=data.indexOf(',');var b64=data.slice(comma+1).replace(/data:video[^,]*,/g,'');var bin=atob(b64);var arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return new Blob([arr],{type:'video/mp4'});}
var DIRECT={'shalom140':'/shalom140-light.mp4','yael138':'/yael138-light.mp4'};
function directFor(v){var file=v.getAttribute('data-vidfile')||'';var direct=null;Object.keys(DIRECT).forEach(function(k){if(file.indexOf(k)>=0)direct=DIRECT[k];});return direct;}
function prepare(v){var direct=directFor(v);if(!direct)return null;v.querySelectorAll('source').forEach(function(s){s.remove();});v.removeAttribute('poster');v.preload='auto';v.setAttribute('preload','auto');v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.controls=true;if(!v.src||v.src.indexOf(direct)<0){v.src=direct;v.load();}return direct;}
function tryPlay(v,btn){var p=v.play();if(p&&p.catch)p.catch(function(){var onReady=function(){v.removeEventListener('canplay',onReady);var p2=v.play();if(p2&&p2.catch)p2.catch(function(){});};v.addEventListener('canplay',onReady);});v.addEventListener('playing',function(){if(btn)btn.remove();},{once:true});}
function loadVid(v,btn){
var file=v.getAttribute('data-vidfile');if(!file)return;
btn.textContent='⏳';
var direct=prepare(v);
if(direct){tryPlay(v,btn);return;}
var varName=v.getAttribute('data-vidvar');
if(varName){window[varName]='';window['__'+varName]='';}
var chain=Promise.resolve();
file.split(',').forEach(function(p){chain=chain.then(function(){return loadScript('/'+p.trim()+'?r='+Date.now());});});
chain.then(function(){var data=window[varName]||window['__'+varName];if(!data||data.length<100){btn.textContent='▶';return;}try{var blob=dataToBlob(data);var u=URL.createObjectURL(blob);v.querySelectorAll('source').forEach(function(s){s.remove();});v.removeAttribute('poster');v.playsInline=true;v.controls=true;v.src=u;tryPlay(v,btn);}catch(e){btn.textContent='▶';}}).catch(function(){btn.textContent='▶';});
}
function playButtons(){document.querySelectorAll('video[data-vidfile]').forEach(function(v){prepare(v);if(v.dataset.playBtn)return;v.dataset.playBtn='1';v.removeAttribute('poster');v.controls=true;var wrap=v.parentElement;if(!wrap)return;if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';var btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','נגן סרטון');btn.textContent='▶';btn.style.cssText='position:absolute;inset:0;margin:auto;width:72px;height:72px;border-radius:50%;border:none;background:rgba(236,72,153,.95);color:#fff;font-size:30px;cursor:pointer;z-index:5;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(0,0,0,.4);touch-action:manipulation;-webkit-tap-highlight-color:transparent';btn.onclick=function(e){e.preventDefault();e.stopPropagation();loadVid(v,btn);};wrap.appendChild(btn);v.addEventListener('playing',function(){btn.remove();});});}
function separate138(){var items=[['yael138vid1','yael138-vid1','סרטון 1 מתוך 2 — טקס החופה: יעל ענבר וזיו בן אפרים מתחת לחופה','נגן סרטון 1 מתוך 2 — טקס החופה'],['yael138vid2','yael138-vid2','סרטון 2 מתוך 2 — הצעידה לחופה: יעל ענבר וזיו בן אפרים צועדים יחד אל החופה','נגן סרטון 2 מתוך 2 — הצעידה לחופה']];items.forEach(function(it){var v=document.getElementById(it[0])||document.querySelector('video[data-vidfile*="'+it[1]+'"]');if(!v)return;v.removeAttribute('poster');v.setAttribute('aria-label',it[3]);var f=v.closest?v.closest('figure'):null;if(!f)return;f.style.margin='36px auto';f.style.paddingTop='28px';f.style.borderTop='2px solid rgba(246,196,83,.45)';var c=f.querySelector('figcaption');if(c&&c.textContent.trim()!==it[2])c.textContent=it[2];});} function run(){trimComments();footerLinks();cleanSearch();playButtons();separate138();}
run();setInterval(run,1500);
})();
