const CLIENT_ID = "953550236307-4vn6h7urn50cd9ft18s1v7sltum2rjkp.apps.googleusercontent.com";
const COOKIE = "ait_google_profile_session";
const SESSION_SECONDS = 30 * 24 * 60 * 60;
const ALLOWED_ORIGINS = new Set(["https://moika123.github.io", "https://ai-technologies.pages.dev"]);
let tablesReady;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Vary": "Origin", ...headers } });
}
function cookie(value, age = SESSION_SECONDS) {
  return `${COOKIE}=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Lax`;
}
function readCookie(request) {
  const raw = request.headers.get("Cookie") || "";
  const value = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) || "";
  // randomId() produces 32 bytes as 64 hexadecimal characters.
  return /^[A-Za-z0-9_-]{40,64}$/.test(value) ? value : "";
}
function randomId() { return [...crypto.getRandomValues(new Uint8Array(32))].map((byte) => byte.toString(16).padStart(2, "0")).join(""); }
async function hash(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function ensureTable(db) {
  if (!tablesReady) {
    tablesReady = Promise.all([
      db.prepare("CREATE TABLE IF NOT EXISTS google_profile_sessions (session_hash TEXT PRIMARY KEY, google_sub TEXT NOT NULL, email TEXT NOT NULL, display_name TEXT NOT NULL, picture_url TEXT NOT NULL DEFAULT '', expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL)").run(),
      db.prepare("CREATE TABLE IF NOT EXISTS google_profile_memory (google_sub_hash TEXT PRIMARY KEY, preferred_name TEXT NOT NULL DEFAULT '', assistant_name TEXT NOT NULL DEFAULT '', personal_memory TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL)").run()
    ]).catch((error) => {
      tablesReady = undefined;
      throw error;
    });
  }
  await tablesReady;
}
function cors(origin) {
  return origin && ALLOWED_ORIGINS.has(origin) ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-Requested-With" } : {};
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin") || "";
  if (url.origin !== "https://ai-technologies.pages.dev" || origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: "Origen no permitido." }, 403);
  const headers = cors(origin);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...headers, "Access-Control-Max-Age": "86400", "Vary": "Origin" } });
  const db = env.REMINDERS_DB;
  if (!db) return json({ error: "Falta conectar la base D1 de Cloudflare." }, 503, headers);
  try {
    await ensureTable(db);
    const action = url.searchParams.get("action") || "session";
    if (action === "memory") {
      if (origin && origin !== "https://ai-technologies.pages.dev") return json({ error: "La copia en la nube solo está disponible desde la versión segura del sitio." }, 403, headers);
      const sid = readCookie(request);
      if (!sid) return json({ error: "Inicia sesión con Google para acceder a tu perfil en la nube." }, 401, headers);
      const session = await db.prepare("SELECT google_sub, expires_at FROM google_profile_sessions WHERE session_hash = ?").bind(await hash(sid)).first();
      if (!session || Number(session.expires_at) <= Date.now()) return json({ error: "La sesión venció. Vuelve a iniciar sesión con Google." }, 401, headers);
      const owner = await hash(session.google_sub);
      if (request.method === "GET") {
        const saved = await db.prepare("SELECT preferred_name, assistant_name, personal_memory, updated_at FROM google_profile_memory WHERE google_sub_hash = ?").bind(owner).first();
        return json({ saved: Boolean(saved), profile: saved ? { preferredName: saved.preferred_name, assistantName: saved.assistant_name, personalMemory: saved.personal_memory, updatedAt: Number(saved.updated_at) } : null }, 200, headers);
      }
      if (!["POST", "DELETE"].includes(request.method) || request.headers.get("X-Requested-With")?.toLowerCase() !== "xmlhttprequest") return json({ error: "Solicitud de perfil no válida." }, 403, headers);
      if (request.method === "POST" && !request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) return json({ error: "El perfil debe enviarse como JSON." }, 415, headers);
      if (request.method === "DELETE") {
        await db.prepare("DELETE FROM google_profile_memory WHERE google_sub_hash = ?").bind(owner).run();
        return json({ deleted: true }, 200, headers);
      }
      const bodyText = await request.text();
      if (bodyText.length > 8_000) return json({ error: "El perfil supera el tamaño permitido." }, 413, headers);
      let body;
      try { body = JSON.parse(bodyText); } catch { return json({ error: "El perfil no tiene un formato válido." }, 400, headers); }
      const clean = (value, limit) => typeof value === "string" ? value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit) : "";
      const preferredName = clean(body.preferredName, 40);
      const assistantName = clean(body.assistantName, 32);
      const personalMemory = clean(body.personalMemory, 1_600);
      const updatedAt = Date.now();
      await db.prepare("INSERT INTO google_profile_memory (google_sub_hash, preferred_name, assistant_name, personal_memory, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(google_sub_hash) DO UPDATE SET preferred_name = excluded.preferred_name, assistant_name = excluded.assistant_name, personal_memory = excluded.personal_memory, updated_at = excluded.updated_at")
        .bind(owner, preferredName, assistantName, personalMemory, updatedAt).run();
      return json({ saved: true, updatedAt }, 200, headers);
    }
    if (request.method === "POST" && action === "login") {
      if (request.headers.get("X-Requested-With")?.toLowerCase() !== "xmlhttprequest") return json({ error: "Solicitud de inicio no válida." }, 403, headers);
      const body = await request.json().catch(() => ({}));
      const credential = typeof body.credential === "string" && body.credential.length < 8192 ? body.credential : "";
      if (!credential) return json({ error: "Google no devolvió una credencial válida." }, 400, headers);
      const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, { headers: { Accept: "application/json" } });
      const identity = await response.json().catch(() => ({}));
      const validIssuer = identity.iss === "https://accounts.google.com" || identity.iss === "accounts.google.com";
      if (!response.ok || identity.aud !== CLIENT_ID || !identity.sub || !validIssuer || Number(identity.exp) * 1000 <= Date.now() || !(identity.email_verified === true || identity.email_verified === "true")) return json({ error: "No se pudo verificar el inicio de sesión con Google." }, 401, headers);
      const now = Date.now();
      await db.prepare("DELETE FROM google_profile_sessions WHERE expires_at <= ?").bind(now).run();
      const oldSid = readCookie(request);
      const oldHash = oldSid ? await hash(oldSid) : "";
      const current = oldHash
        ? await db.prepare("SELECT google_sub FROM google_profile_sessions WHERE session_hash = ?").bind(oldHash).first()
        : null;
      const sid = current?.google_sub === identity.sub ? oldSid : randomId();
      const sidHash = current?.google_sub === identity.sub ? oldHash : await hash(sid);
      if (current?.google_sub === identity.sub) {
        await db.prepare("UPDATE google_profile_sessions SET email = ?, display_name = ?, picture_url = ?, expires_at = ? WHERE session_hash = ?")
          .bind(String(identity.email || "").slice(0, 320), String(identity.name || "").slice(0, 160), String(identity.picture || "").slice(0, 2048), now + SESSION_SECONDS * 1000, sidHash).run();
      } else {
        await db.prepare("INSERT INTO google_profile_sessions (session_hash, google_sub, email, display_name, picture_url, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .bind(sidHash, identity.sub, String(identity.email || "").slice(0, 320), String(identity.name || "").slice(0, 160), String(identity.picture || "").slice(0, 2048), now + SESSION_SECONDS * 1000, now).run();
      }
      return json({ signedIn: true, profile: { name: String(identity.name || "").slice(0, 160), email: String(identity.email || "").slice(0, 320), picture: String(identity.picture || "").slice(0, 2048) } }, 200, { ...headers, "Set-Cookie": cookie(sid) });
    }
    if (request.method === "GET" && action === "session") {
      const sid = readCookie(request);
      if (!sid) return json({ signedIn: false }, 200, { ...headers, "Set-Cookie": cookie("", 0) });
      const session = await db.prepare("SELECT email, display_name, picture_url, expires_at FROM google_profile_sessions WHERE session_hash = ?").bind(await hash(sid)).first();
      if (!session || Number(session.expires_at) <= Date.now()) {
        await db.prepare("DELETE FROM google_profile_sessions WHERE session_hash = ?").bind(await hash(sid)).run();
        return json({ signedIn: false }, 200, { ...headers, "Set-Cookie": cookie("", 0) });
      }
      return json({ signedIn: true, profile: { name: session.display_name, email: session.email, picture: session.picture_url } }, 200, headers);
    }
    if (request.method === "DELETE" && action === "logout") {
      if (request.headers.get("X-Requested-With")?.toLowerCase() !== "xmlhttprequest") return json({ error: "Solicitud de cierre no válida." }, 403, headers);
      const sid = readCookie(request);
      if (sid) await db.prepare("DELETE FROM google_profile_sessions WHERE session_hash = ?").bind(await hash(sid)).run();
      return json({ signedIn: false }, 200, { ...headers, "Set-Cookie": cookie("", 0) });
    }
    return json({ error: "Acción no disponible." }, 405, headers);
  } catch {
    return json({ error: "No se pudo guardar la sesión segura en Cloudflare." }, 500, headers);
  }
}
