const BOT=/(WhatsApp|facebookexternalhit|Facebot|Twitterbot|TelegramBot|LinkedInBot|Slackbot|Discordbot|bot|crawler|spider)/i;
export default async function middleware(request){
const url=new URL(request.url);
if(url.pathname==='/admin.html'||url.pathname==='/admin'){
const user=process.env.ADMIN_USER;
const pass=process.env.ADMIN_PASSWORD;
if(!user||!pass){return new Response('Admin locked: set ADMIN_USER and ADMIN_PASSWORD in Vercel Environment Variables, then redeploy.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});}
if(request.method==='POST'){const fd=await request.formData();if(fd.get('username')===user&&fd.get('password')===pass){return new Response(null,{status:302,headers:{Location:'/admin.html','Set-Cookie':'admin_auth='+btoa(user+':'+pass)+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400'}})}return new Response(null,{status:302,headers:{Location:'/admin.html?error=1'}})}const cookie=request.headers.get('cookie')||'';
const cookie=request.headers.get('cookie')||'';const token=btoa(user+':'+pass);
if(cookie.indexOf('admin_auth='+token)>=0)return;
const err=url.searchParams.get('error')?'<p style="color:red">שם משתמש או סיסמה שגויים</p>':'';
const html='<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>כניסת ניהול</title></head><body style="font-family:Arial;background:#111;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0"><form method="POST" action="/admin.html" style="background:#222;padding:32px;border-radius:16px;width:min(360px,90vw)"><h1>כניסת ניהול</h1>'+err+'<label>שם משתמש<br><input name="username" autocomplete="username" required style="width:100%;padding:12px;margin:8px 0 16px"></label><label>סיסמה<br><input name="password" type="password" autocomplete="current-password" required style="width:100%;padding:12px;margin:8px 0 16px"></label><button type="submit" style="width:100%;padding:14px;background:#e91e63;color:#fff;border:0;border-radius:10px;font-size:18px">כניסה</button></form></body></html>';
return new Response(html,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});
}
const ua=request.headers.get('user-agent')||'';
if(!BOT.test(ua)){
if((url.pathname==='/'||url.pathname==='/index.html')&&!request.headers.get('x-fix')){
const res=await fetch(new URL('/index.html',url.origin),{headers:{'x-fix':'1'}});
let html=await res.text();
html=html.replace('</body>','<script src="/fixes.js?v=3"></script></body>');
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

































