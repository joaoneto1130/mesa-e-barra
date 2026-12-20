// Servidor intermediário do Mesa e Barra para a API do Gemini (Cloudflare Workers).
// Guarda a chave do Gemini no servidor, para ela nunca ficar dentro do app.
//
// Variáveis no painel do Cloudflare (Settings > Variables and Secrets):
//   GEMINI_API_KEY  (secret)  a chave criada no Google AI Studio
//   APP_TOKEN       (secret)  uma senha qualquer; o app manda no cabeçalho X-App-Token
//   ALLOWED_ORIGIN  (texto)   endereços que podem chamar, separados por vírgula
//                             ex.: http://localhost:3000,https://mesaebarra.pages.dev

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
const MAX_BODY = 200_000; // bytes; um pedido normal do app tem uns 30 KB

function corsHeaders(req, env) {
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
  const origin = req.headers.get("Origin") || "";
  const allow = allowed.length === 0 ? "*" : allowed.includes(origin) ? origin : allowed[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-App-Token",
    "Vary": "Origin",
  };
}

function fail(status, code, message, cors) {
  return new Response(JSON.stringify({ error: { status: code, message } }), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

export default {
  async fetch(req, env) {
    const cors = corsHeaders(req, env);
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return fail(405, "METHOD_NOT_ALLOWED", "Use POST.", cors);
    if (!env.GEMINI_API_KEY) return fail(500, "NOT_CONFIGURED", "Falta a variável GEMINI_API_KEY no Worker.", cors);
    if (env.APP_TOKEN && req.headers.get("X-App-Token") !== env.APP_TOKEN) {
      return fail(401, "UNAUTHENTICATED", "Senha do app inválida.", cors);
    }

    const raw = await req.text();
    if (raw.length > MAX_BODY) return fail(413, "TOO_LARGE", "Pedido grande demais.", cors);
    let body;
    try { body = JSON.parse(raw); } catch { return fail(400, "INVALID_ARGUMENT", "JSON inválido.", cors); }

    const model = MODELS.includes(body.model) ? body.model : "gemini-3.5-flash-lite";
    delete body.model;

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify(body),
      }
    );
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};
