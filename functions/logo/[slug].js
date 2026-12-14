import routes from "../../public/_routes.json";

// Pages can serve a removed asset with a 200 and X-Robots-Tag: noindex
// from an older deployment. Only the retired paths go through this handler.
export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (!routes.include.includes(url.pathname)) return next();

  const page = await env.ASSETS.fetch(new URL("/404", url));
  return new Response(request.method === "HEAD" ? null : page.body, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
