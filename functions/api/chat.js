const model = "gemini-3.5-flash-lite";
const maxRequestsPerMinute = 12;
const requestWindowMs = 60_000;
const recentRequests = new Map();
const trustedSiteOrigins = ["https://moika123.github.io"];

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    }
  });
}

function rateLimited(ip) {
  const now = Date.now();
  const timestamps = (recentRequests.get(ip) || []).filter((stamp) => now - stamp < requestWindowMs);
  if (timestamps.length >= maxRequestsPerMinute) {
    recentRequests.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  recentRequests.set(ip, timestamps);
  if (recentRequests.size > 2_000) {
    for (const [address, stamps] of recentRequests) {
      if (!stamps.length || now - stamps.at(-1) >= requestWindowMs) recentRequests.delete(address);
    }
  }
  return false;
}

export async function onRequest({ request, env }) {
  const pageOrigin = new URL(request.url).origin;
  const requestedOrigin = request.headers.get("Origin");
  const extraOrigins = (env.ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean);
  const allowed = !requestedOrigin || requestedOrigin === pageOrigin || trustedSiteOrigins.includes(requestedOrigin) || extraOrigins.includes(requestedOrigin);
  if (!allowed) return new Response("Origen no permitido", { status: 403 });
  const responseOrigin = requestedOrigin || pageOrigin;

  if (request.method === "OPTIONS") return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": requestedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
  if (request.method === "GET") return json({ ready: Boolean(env.GEMINI_API_KEY) }, 200, responseOrigin);
  if (request.method !== "POST") return json({ error: { message: "Usa POST para enviar una pregunta." } }, 405, responseOrigin);
  if (!env.GEMINI_API_KEY) return json({ error: { message: "Falta configurar GEMINI_API_KEY en los secretos de Cloudflare Pages." } }, 503, responseOrigin);

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (rateLimited(ip)) return json({ error: { message: "Demasiadas preguntas desde esta conexión. Espera un minuto e inténtalo de nuevo." } }, 429, responseOrigin);

  let input;
  try {
    const body = await request.text();
    if (body.length > 16_000) return json({ error: { message: "La conversación es demasiado larga." } }, 413, responseOrigin);
    input = JSON.parse(body);
  } catch {
    return json({ error: { message: "El cuerpo de la solicitud no es JSON válido." } }, 400, responseOrigin);
  }

  const incoming = Array.isArray(input?.messages) ? input.messages.slice(-10) : [];
  // Ignore client-supplied system instructions; the trusted system prompt is added below.
  const messages = incoming
    .filter((message) => ["user", "assistant"].includes(message?.role) && typeof message.content === "string")
    .map((message) => ({ role: message.role, content: message.content.trim().slice(0, 2_000) }))
    .filter((message) => message.content);
  if (!messages.length || incoming.some((message) => !message || typeof message !== "object" || typeof message.content !== "string" || !["user", "assistant", "system"].includes(message.role)) || messages.at(-1).role !== "user") {
    return json({ error: { message: "La conversación enviada no tiene un formato válido." } }, 400, responseOrigin);
  }

  try {
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "Eres el asistente de AI technologies. Responde en español con claridad, amabilidad y brevedad. Nunca afirmes que eres una persona." }] },
        contents: messages.map((message) => ({ role: message.role === "assistant" ? "model" : "user", parts: [{ text: message.content }] })),
        generationConfig: { maxOutputTokens: 384 }
      })
    });

    const responseBody = await upstream.text();
    if (!upstream.ok) {
      let providerMessage = "";
      try { providerMessage = JSON.parse(responseBody)?.error?.message || ""; } catch { providerMessage = responseBody; }
      const detail = providerMessage.replace(/[\r\n\t]+/g, " ").slice(0, 240);
      return json({ error: { message: detail ? `Gemini (${upstream.status}): ${detail}` : `Gemini no pudo responder (estado ${upstream.status}). Revisa el modelo, la clave y la cuota.` } }, 502, responseOrigin);
    }
    const generated = JSON.parse(responseBody);
    const answer = (generated.candidates?.[0]?.content?.parts || []).map((part) => part.text || "").join("").trim();
    if (!answer) return json({ error: { message: "Gemini respondió sin texto. Prueba con otra pregunta." } }, 502, responseOrigin);
    return new Response(JSON.stringify({ choices: [{ message: { role: "assistant", content: answer } }] }), {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": responseOrigin,
        "Vary": "Origin"
      }
    });
  } catch {
    return json({ error: { message: "No se pudo contactar con Gemini. Inténtalo de nuevo en un momento." } }, 502, responseOrigin);
  }
}
