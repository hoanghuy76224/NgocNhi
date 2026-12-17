export async function onRequest(context) {
  const res = await context.next();
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return res;
  const url = new URL(context.request.url);
  const key = url.searchParams.has("to") ? "to" : (url.searchParams.has("guest") ? "guest" : null);
  if (!key) return res;
  const raw = url.searchParams.get(key);
  if (!raw) return res;
  const guest = raw.replace(/_/g, " ").trim().slice(0, 80)
    .replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  if (!guest) return res;
  const title = `Kính gửi ${guest} · Thiệp Đầy Tháng Bé Kem`;
  let html = await res.text();
  html = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${title}">`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  const ogUrl = `${url.origin}${url.pathname}?${key}=${encodeURIComponent(raw)}`;
  html = html.replace(/<meta property="og:url" content="[^"]*">/, () => `<meta property="og:url" content="${ogUrl}">`);
  return new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers });
}
