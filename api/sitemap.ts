export const config = { runtime: 'edge' };

type RuntimeEnv = { process?: { env?: Record<string, string | undefined> } };

export default async function sitemap(request: Request): Promise<Response> {
  const origin = new URL(request.url).origin;
  const routes = ['/', '/services', '/portfolio', '/pricing', '/about', '/contact', '/quote', '/blog'];
  const env = (globalThis as unknown as RuntimeEnv).process?.env || {};
  const supabaseUrl = env.VITE_SUPABASE_URL;
  const anonKey = env.VITE_SUPABASE_ANON_KEY;
  if (supabaseUrl && anonKey) {
    try {
      const query = new URLSearchParams({
        select: 'slug,service_categories!inner(is_active)',
        published: 'eq.true',
        is_active: 'eq.true',
        'service_categories.is_active': 'eq.true',
      });
      const baseUrl = supabaseUrl.replace(/\/$/, '');
      const response = await fetch(`${baseUrl}/rest/v1/services?${query}`, {
        headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      });
      if (response.ok) {
        const services = await response.json() as Array<{ slug: string }>;
        routes.push(...services.map((service) => `/services/${encodeURIComponent(service.slug)}`));
      }
    } catch {
      // Keep the static sitemap available if Supabase cannot be reached.
    }
  }
  const urls = [...new Set(routes)].map((path) => `<url><loc>${origin}${path}</loc></url>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
