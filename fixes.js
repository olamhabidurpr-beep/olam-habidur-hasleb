(function(){
var st=document.createElement('style');
st.textContent='section[aria-label="תגובות לכתבה"] iframe:nth-of-type(n+2){display:none!important}';
document.head.appendChild(st);
function trimComments(){
var secs=document.querySelectorAll('section[aria-label="תגובות לכתבה"]');
secs.forEach(function(s){var f=s.querySelectorAll('iframe');for(var i=1;i<f.length;i++)f[i].remove();});
}
function footerLinks(){
var links=document.querySelectorAll('a');
var last=null;
links.forEach(function(a){if((a.textContent||'').trim()==='טיקטוק')last=a;});
if(!last||document.querySelector('a[href*="whatsapp.com/channel"]'))return;
function add(href,text,after){
var a=document.createElement('a');a.href=href;a.textContent=text;a.target='_blank';a.rel='noopener';a.className=after.className;
after.parentNode.insertBefore(a,after.nextSibling);return a;
}
var w=add('https://whatsapp.com/channel/0029VbA2UCo1XquSwawSai1w','ערוץ הוואטסאפ',last);
add('https://www.youtube.com/results?search_query='+encodeURIComponent('עולם הבידור של הסלב'),'יוטיוב',w);
}
function cleanSearch(){
document.querySelectorAll('a,button').forEach(function(el){
if(el.children.length===0){var t=(el.textContent||'').trim();if(/^1\.\s+/.test(t))el.textContent=t.replace(/^1\.\s+/,'');}
var al=el.getAttribute&&el.getAttribute('aria-label');
if(al&&/^1\.\s+/.test(al))el.setAttribute('aria-label',al.replace(/^1\.\s+/,''));
});
}
function loadScript(src){
return new Promise(function(res,rej){
var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);
});
}
function dataToBlob(data){
var comma=data.indexOf(',');
var head=data.slice(0,comma);
var mime=(head.match(/data:([^;]+)/)||[])[1]||'video/mp4';
var b64=data.slice(comma+1).replace(/\s/g,'');
var bin=atob(b64);
var len=bin.length;
var bytes=new Uint8Array(len);
for(var i=0;i<len;i++)bytes[i]=bin.charCodeAt(i);
return new Blob([bytes],{type:mime});
}
function loadVid(v,btn){
var file=v.getAttribute('data-vidfile');
var varName=v.getAttribute('data-vidvar');
if(!file)return;
btn.textContent='⏳';
var parts=file.split(',');
var chain=Promise.resolve();
parts.forEach(function(p){chain=chain.then(function(){return loadScript('/'+p.trim());});});
chain.then(function(){
var data=window[varName]||window['__'+varName];
if(!data){btn.textContent='▶';return;}
try{
var blob=dataToBlob(data);
var url=URL.createObjectURL(blob);
v.querySelectorAll('source').forEach(function(s){s.remove();});
v.removeAttribute('poster');
v.preload='auto';
v.src=url;
v.load();
var pr=v.play();
if(pr)pr.catch(function(){v.muted=true;v.play();});
btn.remove();
}catch(e){
v.src=data;v.load();v.play();btn.remove();
}
}).catch(function(){btn.textContent='▶';});
}
function playButtons(){
document.querySelectorAll('video[data-vidfile]').forEach(function(v){
if(v.dataset.fixbtn)return;
v.dataset.fixbtn='1';
v.removeAttribute('poster');
v.style.background='#000';
var wrap=v.parentElement;
if(!wrap)return;
if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';
var btn=document.createElement('button');
btn.type='button';btn.textContent='▶';btn.setAttribute('aria-label','נגן סרטון');
btn.style.cssText='position:absolute;inset:0;margin:auto;width:84px;height:84px;border-radius:50%;border:0;background:rgba(233,30,99,.92);color:#fff;font-size:38px;cursor:pointer;z-index:5';
btn.onclick=function(ev){ev.preventDefault();ev.stopPropagation();loadVid(v,btn);};
wrap.appendChild(btn);
v.addEventListener('playing',function(){if(btn.parentNode)btn.remove();});
});
}
function run(){trimComments();footerLinks();cleanSearch();playButtons();}
run();
setInterval(run,1500);
})();
