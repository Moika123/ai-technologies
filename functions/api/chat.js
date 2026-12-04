const defaultModel = "gemini-flash-lite-latest";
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
  if (request.method === "GET") {
    if (!env.GEMINI_API_KEY) return json({ ready: false, models: [] }, 200, responseOrigin);
    if (new URL(request.url).searchParams.has("models")) {
      try {
        const result = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100", { headers: { "x-goog-api-key": env.GEMINI_API_KEY } });
        const data = await result.json();
        if (!result.ok) return json({ ready: true, error: { message: "No se pudo cargar la lista de modelos de Gemini." }, models: [] }, 502, responseOrigin);
        const models = (data.models || []).map((item) => {
          const id = item.name.replace(/^models\//, "");
          const methods = Array.isArray(item.supportedGenerationMethods) ? item.supportedGenerationMethods : [];
          const audioSpecialist = /tts|transcri|translate|audio|lyria/i.test(id);
          const live = !/transcri|translate|tts|lyria/i.test(id) && /^gemini-.*(?:live|native-audio)/i.test(id);
          const category = /deep.?research/i.test(id) ? "Investigación profunda" : live ? "Live" : audioSpecialist ? "Audio y música" : /image|nano.?banana/i.test(id) ? "Imágenes" : /agent|computer.?use|robot|antigravity/i.test(id) ? "Agentes" : /veo|video|omni/i.test(id) ? "Video" : "General";
          return { id, name: item.displayName || id, category, methods };
        }).filter((model) => model.methods.includes("generateContent") || model.category === "Live")
          .sort((a, b) => a.id === "gemini-flash-lite-latest" ? -1 : b.id === "gemini-flash-lite-latest" ? 1 : a.name.localeCompare(b.name));
        return json({ ready: true, models }, 200, responseOrigin);
      } catch { return json({ ready: true, error: { message: "No se pudo cargar la lista de modelos." }, models: [] }, 502, responseOrigin); }
    }
    return json({ ready: true }, 200, responseOrigin);
  }
  if (request.method !== "POST") return json({ error: { message: "Usa POST para enviar una pregunta." } }, 405, responseOrigin);
  if (!env.GEMINI_API_KEY) return json({ error: { message: "Falta configurar GEMINI_API_KEY en los secretos de Cloudflare Pages." } }, 503, responseOrigin);

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (rateLimited(ip)) return json({ error: { message: "Demasiadas preguntas desde esta conexión. Espera un minuto e inténtalo de nuevo." } }, 429, responseOrigin);

  let input;
  try {
    const body = await request.text();
    if (body.length > 36_000_000) return json({ error: { message: "La solicitud supera el máximo de 25 MB por archivo." } }, 413, responseOrigin);
    input = JSON.parse(body);
  } catch {
    return json({ error: { message: "El cuerpo de la solicitud no es JSON válido." } }, 400, responseOrigin);
  }

  const model = typeof input?.model === "string" && /^[\w.-]{1,100}$/.test(input.model) ? input.model : defaultModel;
  const imageMode = input?.task === "image";
  const assistantName = typeof input?.assistantName === "string"
    ? input.assistantName.replace(/[^\p{L}\p{N} .'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 32) || "Asistente"
    : "Asistente";
  const incoming = Array.isArray(input?.messages) ? input.messages.slice(-10) : [];
  // Ignore client-supplied system instructions; the trusted system prompt is added below.
  const messages = incoming
    .filter((message) => ["user", "assistant"].includes(message?.role) && (typeof message.content === "string" || Array.isArray(message.parts)))
    .map((message) => ({ role: message.role, parts: Array.isArray(message.parts) ? message.parts.slice(0, 6).map((part) => part?.inlineData && typeof part.inlineData.data === "string" ? { inline_data: { mime_type: String(part.inlineData.mimeType || "").slice(0, 100), data: part.inlineData.data } } : { text: String(part?.text || "").slice(0, /Archivo .*\.(?:txt|zip):/i.test(String(part?.text || "")) ? 25 * 1024 * 1024 : 2_000) }) : [{ text: message.content.trim().slice(0, 2_000) }] }))
    // Inline image data is normalized to Gemini's REST snake_case field above.
    // Keep it when checking that a message has usable content, or valid image
    // attachments are silently dropped and the conversation is rejected.
    .filter((message) => message.parts.some((part) => part.text || part.inlineData || part.inline_data));
  if (!messages.length || incoming.some((message) => !message || typeof message !== "object" || !(typeof message.content === "string" || Array.isArray(message.parts)) || !["user", "assistant", "system"].includes(message.role)) || messages.at(-1).role !== "user") {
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
        systemInstruction: { parts: [{ text: `Te llamas ${assistantName}. Eres una IA de AI technologies. Responde en español con claridad, amabilidad y brevedad. Nunca afirmes que eres una persona.` }] },
        contents: messages.map((message) => ({ role: message.role === "assistant" ? "model" : "user", parts: message.parts })),
        generationConfig: imageMode
          ? { maxOutputTokens: 384, responseModalities: ["TEXT", "IMAGE"] }
          : { maxOutputTokens: 384 }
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
    const parts = generated.candidates?.[0]?.content?.parts || [];
    const answer = parts.map((part) => part.text || "").join("").trim();
    const images = parts.flatMap((part) => {
      const image = part.inlineData || part.inline_data;
      if (!image || typeof image.data !== "string" || !/^image\/[\w.+-]+$/i.test(image.mimeType || image.mime_type || "")) return [];
      return [{ mimeType: image.mimeType || image.mime_type, data: image.data }];
    });
    if (!answer && !images.length) return json({ error: { message: "Gemini respondió sin texto ni imagen. Prueba con otro modelo." } }, 502, responseOrigin);
    return new Response(JSON.stringify({ choices: [{ message: { role: "assistant", content: answer || "Aquí tienes la imagen generada." } }], images }), {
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
