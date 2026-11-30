export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/yes") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    let body = {};
    try { body = await request.json(); } catch {}
    const sig = String(body.sig || "");
    const date = String(body.date || "").slice(0, 80);
    if (!sig.startsWith("data:image/png;base64,") || sig.length > 900000)
      return new Response("Bad request", { status: 400 });

    const token = String(env.TG_BOT_TOKEN || "").trim().replace(/^["']+|["']+$/g, "").replace(/^bot/i, "");
    const chat = String(env.TG_CHAT_ID || "").trim();
    if (!token) return new Response("TG_BOT_TOKEN belum terbaca di Worker", { status: 500 });
    if (!chat) return new Response("TG_CHAT_ID belum terbaca di Worker", { status: 500 });

    const time = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jakarta"
    }).format(new Date());
    const bytes = Uint8Array.from(atob(sig.split(",")[1]), (c) => c.charCodeAt(0));
    const form = new FormData();
    form.append("chat_id", chat);
    form.append("photo", new Blob([bytes], { type: "image/png" }), "signature.png");
    form.append("caption", `💌 DIA JAWAB YES! ♡\n\nDia tanda tangan kontraknya.\nFirst date pilihannya: ${date || "(belum pilih)"}\n${time} WIB`);

    const r = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, { method: "POST", body: form });
    return new Response(r.ok ? null : await r.text(), { status: r.ok ? 204 : 502 });
  }
};
