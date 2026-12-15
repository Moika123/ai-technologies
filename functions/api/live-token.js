const trustedSiteOrigins = ["https://moika123.github.io"];
const requests = new Map();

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
      "Access-Control-Allow-Origin": responseOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
  if (request.method !== "POST") return json({ error: { message: "Usa POST para iniciar una sesión Live." } }, 405, responseOrigin);
  if (!env.GEMINI_API_KEY) return json({ error: { message: "La IA Live compartida no está configurada." } }, 503, responseOrigin);

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const now = Date.now();
  const stamps = (requests.get(ip) || []).filter((stamp) => now - stamp < 60_000);
  if (stamps.length >= 6) return json({ error: { message: "Se iniciaron muchas sesiones Live. Espera un minuto e inténtalo de nuevo." } }, 429, responseOrigin);
  stamps.push(now);
  requests.set(ip, stamps);

  let input;
  try {
    const body = await request.text();
    if (body.length > 2_000) return json({ error: { message: "La solicitud es demasiado grande." } }, 413, responseOrigin);
    input = JSON.parse(body);
  } catch { return json({ error: { message: "La solicitud no tiene un formato válido." } }, 400, responseOrigin); }

  const model = typeof input?.model === "string" ? input.model : "";
  const supportedLiveModel = /^gemini-[\w.-]*(?:live|native-audio)[\w.-]*$/i.test(model) && !/translate|transcribe|tts/i.test(model);
  if (!supportedLiveModel) return json({ error: { message: "El modelo seleccionado no es compatible con conversaciones Live." } }, 400, responseOrigin);
  const assistantName = typeof input?.assistantName === "string"
    ? input.assistantName.replace(/[^\p{L}\p{N} .'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 32) || "Asistente"
    : "Asistente";
  const userName = typeof input?.userName === "string"
    ? input.userName.replace(/[^\p{L}\p{N} .'-]/gu, " ").replace(/\s+/g, " ").trim().split(" ")[0].slice(0, 40)
    : "";
  const googleName = typeof input?.googleName === "string"
    ? input.googleName.replace(/[^\p{L}\p{N} .'-]/gu, " ").replace(/\s+/g, " ").trim().split(" ")[0].slice(0, 40)
    : "";
  const preferences = input?.responsePreferences && typeof input.responsePreferences === "object" ? input.responsePreferences : {};
  const responseLength = ["short", "balanced", "detailed"].includes(preferences.length) ? preferences.length : "balanced";
  const responseTone = ["natural", "friendly", "formal"].includes(preferences.tone) ? preferences.tone : "natural";
  const emojiFrequency = ["none", "few", "moderate", "many"].includes(preferences.emojis) ? preferences.emojis : "moderate";
  const responseStyle = [
    { short: "Prefiere respuestas breves, con lo esencial primero.", balanced: "Usa una extensión equilibrada.", detailed: "Explica con detalle cuando sea útil, sin repetir ideas." }[responseLength],
    { natural: "Usa un tono natural y claro.", friendly: "Usa un tono cercano y amable.", formal: "Usa un tono respetuoso y formal." }[responseTone],
    { none: "No uses emojis.", few: "Usa pocos emojis.", moderate: "Usa emojis con moderación.", many: "Usa emojis con frecuencia cuando encajen." }[emojiFrequency]
  ].join(" ");
  const identityPrompt = `Te llamas ${assistantName}. Habla en español con claridad. ${responseStyle} Eres una IA de AI technologies y conversas en tiempo real.${userName ? ` La persona usuaria prefiere que la llames ${userName}; usa el nombre con naturalidad.` : ""}${googleName ? ` El perfil básico de Google conectado muestra el nombre ${googleName}.` : ""} No supongas otros datos personales.`;
  try {
    const expiresAt = new Date(Date.now() + 30 * 60_000).toISOString();
    const startExpiresAt = new Date(Date.now() + 60_000).toISOString();
    // Ephemeral tokens and constrained Live WebSockets use Gemini API v1beta.
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        uses: 1,
        expireTime: expiresAt,
        newSessionExpireTime: startExpiresAt,
        bidiGenerateContentSetup: {
          model: `models/${model}`,
          generationConfig: {
            responseModalities: ["AUDIO"]
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: identityPrompt }]
          }
        }
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || typeof data.name !== "string") {
      const detail = String(data?.error?.message || "Gemini no pudo preparar la sesión Live.").replace(/[\r\n\t]+/g, " ").slice(0, 220);
      return json({ error: { message: detail } }, 502, responseOrigin);
    }
    return json({ token: data.name, model, expiresAt: data.expireTime || expiresAt }, 200, responseOrigin);
  } catch {
    return json({ error: { message: "No se pudo preparar la conexión Live. Inténtalo de nuevo." } }, 502, responseOrigin);
  }
}
