const BOT=/(WhatsApp|facebookexternalhit|Facebot|Twitterbot|TelegramBot|LinkedInBot|Slackbot|Discordbot|bot|crawler|spider)/i;
export default async function middleware(request){
const url=new URL(request.url);
if(url.pathname==='/admin.html'||url.pathname==='/admin'){
const user=process.env.ADMIN_USER;
const pass=process.env.ADMIN_PASSWORD;
if(!user||!pass){return new Response('Admin locked: set ADMIN_USER and ADMIN_PASSWORD in Vercel Environment Variables, then redeploy.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});}
const auth=request.headers.get('authorization')||'';
if(auth!=='Basic '+btoa(user+':'+pass)){return new Response('Authentication required',{status:401,headers:{'WWW-Authenticate':'Basic realm="admin"'}});}
return;
}
const ua=request.headers.get('user-agent')||'';
if(!BOT.test(ua)){
if((url.pathname==='/'||url.pathname==='/index.html')&&!request.headers.get('x-fix')){
const res=await fetch(new URL('/index.html',url.origin),{headers:{'x-fix':'1'}});
let html=await res.text();
html=html.replace('</body>','<script src="/fixes.js?v=2"></script></body>');
return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'}});
}
return;
}
if(url.pathname.startsWith('/api/'))return;
let id=url.searchParams.get('article');
const m=url.pathname.match(/^\/articles\/(\d+)\.html$/);
if(m)id=m[1];
if(!id||!/^\d+$/.test(id))return;
const dest=new URL('/api/share',url.origin);
dest.searchParams.set('id',id);
return fetch(dest.toString(),{headers:{'user-agent':ua}});
}
