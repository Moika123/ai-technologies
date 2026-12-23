const allowedOrigins = ["https://moika123.github.io"];
const maxPromptLength = 1000;
const maxActiveTasks = 5;

function response(data, status, origin) {
  return new Response(JSON.stringify(data), { status, headers: {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin || "*", "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization", "Vary": "Origin"
  } });
}

async function ownerHash(request) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") || "";
  if (!/^[a-f0-9-]{36}$/i.test(token)) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function onRequest({ request, env }) {
  const pageOrigin = new URL(request.url).origin;
  const origin = request.headers.get("Origin") || "";
  const extraOrigins = (env.ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean);
  if (origin && origin !== pageOrigin && !allowedOrigins.includes(origin) && !extraOrigins.includes(origin)) return new Response("Origen no permitido", { status: 403 });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400", "Vary": "Origin"
  } });
  if (!env.REMINDERS_DB) return response({ error: "El servicio de tareas aún no está configurado." }, 503, origin);
  const owner = await ownerHash(request);
  if (!owner) return response({ error: "No se pudo validar este dispositivo. Recarga la página e inténtalo de nuevo." }, 401, origin);

  if (request.method === "GET") {
    const { results } = await env.REMINDERS_DB.prepare("SELECT id, title, prompt, run_at, status, result, created_at FROM scheduled_tasks WHERE owner_hash = ? AND source IN ('ai','manual') ORDER BY created_at DESC LIMIT 50").bind(owner).all();
    return response({ tasks: results || [] }, 200, origin);
  }
  if (request.method === "POST") {
    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > 8_000) return response({ error: "La solicitud es demasiado grande." }, 413, origin);
    let body;
    try { body = await request.json(); } catch { return response({ error: "La solicitud no tiene un formato válido." }, 400, origin); }
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const title = typeof body?.title === "string" ? body.title.trim().slice(0, 100) : "";
    const runAt = Number(body?.runAt);
    const source = body?.kind === "reminder" ? "manual" : "ai";
    const now = Date.now();
    if (!prompt || prompt.length > maxPromptLength) return response({ error: "Escribe una tarea de hasta 1000 caracteres." }, 400, origin);
    if (!title) return response({ error: "La IA debe asignar un nombre a la programación." }, 400, origin);
    if (!Number.isSafeInteger(runAt) || runAt < now + 5_000 || runAt > now + 365 * 24 * 60 * 60_000) return response({ error: "Elige una fecha que todavía esté en el futuro y dentro del próximo año." }, 400, origin);
    const active = await env.REMINDERS_DB.prepare("SELECT COUNT(*) AS count FROM scheduled_tasks WHERE owner_hash = ? AND source IN ('ai','manual') AND status IN ('scheduled','running')").bind(owner).first();
    if ((active?.count || 0) >= maxActiveTasks) return response({ error: `Puedes tener hasta ${maxActiveTasks} tareas activas en este dispositivo.` }, 429, origin);
    const id = crypto.randomUUID();
    await env.REMINDERS_DB.prepare("INSERT INTO scheduled_tasks (id, owner_hash, title, prompt, source, run_at, status, result, attempts, created_at) VALUES (?, ?, ?, ?, ?, ?, 'scheduled', NULL, 0, ?)").bind(id, owner, title, prompt, source, runAt, now).run();
    return response({ task: { id, title, prompt, run_at: runAt, status: "scheduled", created_at: now, source } }, 201, origin);
  }
  if (request.method === "DELETE") {
    const id = new URL(request.url).searchParams.get("id") || "";
    if (!/^[a-f0-9-]{36}$/i.test(id)) return response({ error: "No se encontró esa tarea." }, 400, origin);
    const result = await env.REMINDERS_DB.prepare("DELETE FROM scheduled_tasks WHERE id = ? AND owner_hash = ? AND status IN ('scheduled','complete','failed')").bind(id, owner).run();
    if (!result.meta?.changes) return response({ error: "La tarea ya empezó o no existe." }, 409, origin);
    return response({ ok: true }, 200, origin);
  }
  return response({ error: "Método no permitido." }, 405, origin);
}
