const BOT = /(WhatsApp|facebookexternalhit|Facebot|Twitterbot|TelegramBot|LinkedInBot|Slackbot|Discordbot|Pinterest|vkShare|redditbot)/i;
export default async function middleware(request) {
  const ua = request.headers.get('user-agent') || '';
  if (!BOT.test(ua)) return;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return;
  let id = url.searchParams.get('article');
  const m = url.pathname.match(/^\/articles\/(\d+)\.html$/);
  if (m) id = m[1];
  if (!id || !/^\d+$/.test(id)) return;
  const dest = new URL('/api/share', url.origin);
  dest.searchParams.set('id', id);
  return fetch(dest.toString(), { headers: { 'user-agent': ua } });
}
