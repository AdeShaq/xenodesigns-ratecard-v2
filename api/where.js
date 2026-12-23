// Tells the page which country the visitor is connecting from, as seen by Vercel's network.
// Only the two-letter country code is returned, and nothing is stored.
export const config = { runtime: 'edge' };

export default req => new Response(JSON.stringify({ country: req.headers.get('x-vercel-ip-country') }), {
  headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' },
});
