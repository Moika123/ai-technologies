const allowedOrigins = new Set([
  "https://moika123.github.io",
  "https://ai-technologies.pages.dev"
]);

function respond(data, status, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin"
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Accept";
  }
  return new Response(JSON.stringify(data), { status, headers });
}

export async function onRequest({ request, env }) {
  const requestOrigin = request.headers.get("Origin");
  const origin = requestOrigin && allowedOrigins.has(requestOrigin) ? requestOrigin : null;

  if (requestOrigin && !origin) return respond({ error: "Origen no permitido." }, 403, null);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    ...(origin ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Accept" } : {}),
    "Cache-Control": "no-store",
    "Vary": "Origin"
  } });
  if (request.method !== "GET") return respond({ error: "Método no permitido." }, 405, origin);

  const clientId = typeof env.GOOGLE_OAUTH_CLIENT_ID === "string" ? env.GOOGLE_OAUTH_CLIENT_ID.trim() : "";
  if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(clientId)) {
    return respond({ error: "La conexión de Google aún no está configurada." }, 503, origin);
  }

  return respond({ clientId }, 200, origin);
}
