const BOT = /(WhatsApp|facebookexternalhit|Facebot|Twitterbot|TelegramBot|LinkedInBot|Slackbot|Discordbot|Pinterest|vkShare|redditbot)/i;
export default function middleware(request) {
  const ua = request.headers.get('user-agent') || '';
  if (!BOT.test(ua)) return;
  const url = new URL(request.url);
  let id = url.searchParams.get('article');
  const m = url.pathname.match(/^\/articles\/(\d+)\.html$/);
  if (m) id = m[1];
  if (!id || !/^\d+$/.test(id)) return;
  const dest = new URL('/api/share', url.origin);
  dest.searchParams.set('id', id);
  return new Response(null, { headers: { 'x-middleware-rewrite': dest.toString() } });
}
export const config = { matcher: ['/', '/articles/:path*'] };
