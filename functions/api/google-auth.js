const APP_ORIGIN = "https://ai-technologies.pages.dev";
const GOOGLE_CLIENT_ID = "953550236307-4vn6h7urn50cd9ft18s1v7sltum2rjkp.apps.googleusercontent.com";
const COOKIE_NAME = "__Host-ait_google_session";
const SESSION_SECONDS = 30 * 24 * 60 * 60;
const PENDING_SECONDS = 10 * 60;
const GOOGLE_SCOPES = new Set([
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/contacts.readonly",
  "https://www.googleapis.com/auth/tasks",
  "https://www.googleapis.com/auth/documents.readonly",
  "https://www.googleapis.com/auth/spreadsheets.readonly",
  "https://www.googleapis.com/auth/presentations.readonly",
  "https://www.googleapis.com/auth/youtube.readonly",
  "openid",
  "email"
]);
const ADDON_SCOPES = [...GOOGLE_SCOPES].filter((scope) => scope.startsWith("https://www.googleapis.com/auth/"));

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, private",
    "Pragma": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    ...extraHeaders
  } });
}

function cookieHeader(value, maxAge = SESSION_SECONDS) {
  return `${COOKIE_NAME}=${value}; Path=/; Max-Age=${maxAge}; Secure; HttpOnly; SameSite=Lax`;
}

function readCookie(request) {
  const raw = request.headers.get("Cookie") || "";
  const value = raw.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1) || "";
  return /^[A-Za-z0-9_-]{40,60}$/.test(value) ? value : "";
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function base64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function encryptionKey(env) {
  let raw;
  try { raw = base64ToBytes(String(env.GOOGLE_TOKEN_ENCRYPTION_KEY || "")); } catch { raw = new Uint8Array(); }
  if (raw.length !== 32) throw new Error("Falta una clave AES-256 válida para proteger la conexión de Google.");
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

async function encryptSecret(env, value) {
  const key = await encryptionKey(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(value));
  return { cipher: bytesToBase64(new Uint8Array(cipher)), iv: bytesToBase64(iv) };
}

async function decryptSecret(env, cipher, iv) {
  const key = await encryptionKey(env);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(iv) }, key, base64ToBytes(cipher));
  return new TextDecoder().decode(plain);
}

function randomValue(size = 32) {
  return base64Url(crypto.getRandomValues(new Uint8Array(size)));
}

async function sessionFor(request, db, now = Date.now()) {
  const sid = readCookie(request);
  if (!sid) return null;
  const hash = await sha256(sid);
  const session = await db.prepare("SELECT owner_hash, expires_at FROM google_oauth_sessions WHERE session_hash = ?").bind(hash).first();
  if (!session) return null;
  if (Number(session.expires_at) <= now) {
    await db.prepare("DELETE FROM google_oauth_sessions WHERE session_hash = ?").bind(hash).run();
    return null;
  }
  const account = await db.prepare("SELECT token_cipher, token_iv, scopes_json, updated_at FROM google_oauth_accounts WHERE owner_hash = ?").bind(session.owner_hash).first();
  return account ? { ownerHash: session.owner_hash, account, sessionHash: hash } : null;
}

async function googleTokenRequest(fields) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    if (data.error === "invalid_grant") throw new Error("La autorización de Google venció o fue revocada. Vuelve a conectar la cuenta.");
    throw new Error("Google no pudo completar la autorización. Vuelve a intentarlo.");
  }
  return data;
}

async function inspectGoogleIdToken(idToken, expectedNonce) {
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, { headers: { Accept: "application/json" } });
  const data = await response.json().catch(() => ({}));
  const issuerValid = data.iss === "https://accounts.google.com" || data.iss === "accounts.google.com";
  if (!response.ok || data.aud !== GOOGLE_CLIENT_ID || !data.sub || !issuerValid || Number(data.exp) * 1000 <= Date.now() || data.nonce !== expectedNonce) {
    throw new Error("Google no pudo confirmar de forma segura la cuenta autorizada.");
  }
  return data;
}

async function revokeToken(token) {
  if (!token) return;
  try {
    await fetch("https://oauth2.googleapis.com/revoke", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token })
    });
  } catch { /* Local credentials are removed even if Google cannot be reached. */ }
}

function assistantRedirect(code) {
  const target = new URL("/asistente.html", APP_ORIGIN);
  if (code) target.searchParams.set("google", code);
  return Response.redirect(target.toString(), 303);
}

function redirectWithCookie(url, cookie) {
  return new Response(null, { status: 303, headers: { Location: url, "Cache-Control": "no-store", "Set-Cookie": cookie, "Referrer-Policy": "no-referrer" } });
}

async function startAuthorization(request, env, db) {
  if (!env.GOOGLE_OAUTH_CLIENT_SECRET || !env.GOOGLE_TOKEN_ENCRYPTION_KEY) return assistantRedirect("setup");
  await encryptionKey(env);

  const state = randomValue();
  const nonce = randomValue();
  const verifier = randomValue(48);
  const challenge = base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
  const encryptedVerifier = await encryptSecret(env, verifier);
  const now = Date.now();
  await db.prepare("DELETE FROM google_oauth_pending WHERE expires_at <= ?").bind(now).run();
  await db.prepare("INSERT INTO google_oauth_pending (state_hash, verifier_cipher, verifier_iv, nonce, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(await sha256(state), encryptedVerifier.cipher, encryptedVerifier.iv, nonce, now + PENDING_SECONDS * 1000, now).run();

  const redirectUri = `${APP_ORIGIN}/api/google-auth/callback`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: [...GOOGLE_SCOPES].join(" "),
    access_type: "offline",
    include_granted_scopes: "true",
    prompt: readCookie(request) ? "select_account" : "consent select_account",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256"
  }).toString();
  return Response.redirect(url.toString(), 302);
}

async function finishAuthorization(request, env, db, url) {
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(state) || code.length > 4096 || !code) return assistantRedirect("error");
  const stateHash = await sha256(state);
  const pending = await db.prepare("SELECT verifier_cipher, verifier_iv, nonce, expires_at FROM google_oauth_pending WHERE state_hash = ?").bind(stateHash).first();
  await db.prepare("DELETE FROM google_oauth_pending WHERE state_hash = ?").bind(stateHash).run();
  if (!pending || Number(pending.expires_at) <= Date.now()) return assistantRedirect("expired");

  const verifier = await decryptSecret(env, pending.verifier_cipher, pending.verifier_iv);
  const redirectUri = `${APP_ORIGIN}/api/google-auth/callback`;
  const tokenData = await googleTokenRequest({
    client_id: GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_OAUTH_CLIENT_SECRET,
    code,
    code_verifier: verifier,
    grant_type: "authorization_code",
    redirect_uri: redirectUri
  });
  if (!tokenData.id_token) throw new Error("Google no devolvió la identidad de la cuenta.");
  const identity = await inspectGoogleIdToken(tokenData.id_token, pending.nonce);
  if (!(identity.email_verified === true || identity.email_verified === "true") || !tokenData.refresh_token) throw new Error("Google no entregó el permiso necesario para mantener la sesión. Vuelve a conectar la cuenta.");

  const tokenInfoResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(tokenData.access_token)}`, { headers: { Accept: "application/json" } });
  const tokenInfo = await tokenInfoResponse.json().catch(() => ({}));
  const scopes = [...new Set(String(tokenInfo.scope || tokenData.scope || "").split(/\s+/).filter((scope) => GOOGLE_SCOPES.has(scope)))];
  const addonScopes = scopes.filter((scope) => ADDON_SCOPES.includes(scope));
  if (!tokenInfoResponse.ok || tokenInfo.issued_to && tokenInfo.issued_to !== GOOGLE_CLIENT_ID || !addonScopes.length) throw new Error("No se concedieron permisos de complementos de Google.");

  const ownerHash = await sha256(`${identity.sub}:${env.GOOGLE_TOKEN_ENCRYPTION_KEY}`);
  const encryptedToken = await encryptSecret(env, tokenData.refresh_token);
  const oldSessionId = readCookie(request);
  const oldSessionHash = oldSessionId ? await sha256(oldSessionId) : "";
  const newSessionId = randomValue();
  const now = Date.now();
  await db.batch([
    db.prepare("INSERT INTO google_oauth_accounts (owner_hash, token_cipher, token_iv, scopes_json, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(owner_hash) DO UPDATE SET token_cipher = excluded.token_cipher, token_iv = excluded.token_iv, scopes_json = excluded.scopes_json, updated_at = excluded.updated_at").bind(ownerHash, encryptedToken.cipher, encryptedToken.iv, JSON.stringify(scopes), now),
    ...(oldSessionHash ? [db.prepare("DELETE FROM google_oauth_sessions WHERE session_hash = ?").bind(oldSessionHash)] : []),
    db.prepare("INSERT INTO google_oauth_sessions (session_hash, owner_hash, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(await sha256(newSessionId), ownerHash, now + SESSION_SECONDS * 1000, now)
  ]);
  return redirectWithCookie(`${new URL("/asistente.html?google=connected", APP_ORIGIN)}`, cookieHeader(newSessionId));
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin") || "";
  if (url.origin !== APP_ORIGIN || origin && origin !== APP_ORIGIN) return json({ error: "Abre AI technologies desde su dirección de Cloudflare para conectar Google de forma segura." }, 403);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": APP_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Requested-With",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  } });
  if (!env.REMINDERS_DB) return url.searchParams.get("action") === "start" ? assistantRedirect("setup") : json({ error: "Falta conectar la base de datos D1 del sitio." }, 503);

  const db = env.REMINDERS_DB;
  const action = url.searchParams.get("action") || "";
  try {
    if (request.method === "GET" && action === "start") return await startAuthorization(request, env, db);
    if (request.method === "GET" && action === "callback") {
      if (url.searchParams.has("error")) return assistantRedirect("denied");
      try { return await finishAuthorization(request, env, db, url); }
      catch { return assistantRedirect("error"); }
    }

    if (!env.GOOGLE_OAUTH_CLIENT_SECRET || !env.GOOGLE_TOKEN_ENCRYPTION_KEY) return json({ error: "La conexión segura de Google aún no está configurada en Cloudflare." }, 503);
    await encryptionKey(env);

    if (request.method === "GET" && action === "session") {
      const session = await sessionFor(request, db);
      return json(session ? { connected: true, scopes: JSON.parse(session.account.scopes_json || "[]"), connectedAt: Number(session.account.updated_at) || null } : { connected: false }, 200,
        session ? {} : { "Set-Cookie": cookieHeader("", 0) });
    }

    if (request.method === "GET" && action === "access") {
      const session = await sessionFor(request, db);
      if (!session) return json({ error: "La sesión de Google venció. Vuelve a conectar la cuenta." }, 401, { "Set-Cookie": cookieHeader("", 0) });
      const refreshToken = await decryptSecret(env, session.account.token_cipher, session.account.token_iv);
      let token;
      try {
        token = await googleTokenRequest({ client_id: GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_OAUTH_CLIENT_SECRET, grant_type: "refresh_token", refresh_token: refreshToken });
      } catch (error) {
        if (/venció|revocada/i.test(error.message)) {
          await db.batch([
            db.prepare("DELETE FROM google_oauth_sessions WHERE owner_hash = ?").bind(session.ownerHash),
            db.prepare("DELETE FROM google_oauth_accounts WHERE owner_hash = ?").bind(session.ownerHash)
          ]);
          return json({ error: "La autorización de Google venció. Vuelve a conectar la cuenta." }, 401, { "Set-Cookie": cookieHeader("", 0) });
        }
        throw error;
      }
      return json({ accessToken: token.access_token, expiresIn: Number(token.expires_in) || 3600, scopes: JSON.parse(session.account.scopes_json || "[]") });
    }

    if (request.method === "DELETE" && action === "disconnect") {
      if (request.headers.get("X-Requested-With")?.toLowerCase() !== "xmlhttprequest") return json({ error: "La solicitud no pasó la comprobación de seguridad." }, 403);
      const session = await sessionFor(request, db);
      if (session) {
        const account = await db.prepare("SELECT token_cipher, token_iv FROM google_oauth_accounts WHERE owner_hash = ?").bind(session.ownerHash).first();
        const refreshToken = account ? await decryptSecret(env, account.token_cipher, account.token_iv) : "";
        await db.batch([
          db.prepare("DELETE FROM google_oauth_sessions WHERE owner_hash = ?").bind(session.ownerHash),
          db.prepare("DELETE FROM google_oauth_accounts WHERE owner_hash = ?").bind(session.ownerHash)
        ]);
        await revokeToken(refreshToken);
      }
      return json({ disconnected: true }, 200, { "Set-Cookie": cookieHeader("", 0) });
    }

    return json({ error: "Acción de Google no disponible." }, 405);
  } catch (error) {
    return json({ error: error.message || "No se pudo completar la conexión segura de Google." }, 500);
  }
}
