const DEFAULT_MODEL = "gemini-flash-lite-latest";
const MAX_PER_RUN = 5;

function utcDay(timestamp) { return new Date(timestamp).toISOString().slice(0, 10); }
function nextUtcDay(timestamp) { const date = new Date(timestamp); date.setUTCHours(24, 0, 0, 0); return date.getTime(); }

async function runTask(task, env, now) {
  const day = utcDay(now);
  const limit = Math.max(1, Math.min(100, Number(env.MAX_AI_RUNS_PER_DAY) || 20));
  const usageReservation = await env.REMINDERS_DB.prepare("INSERT INTO scheduled_usage (day, count) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET count = count + 1 WHERE count < ? RETURNING count").bind(day, limit).first();
  if (!usageReservation) {
    await env.REMINDERS_DB.prepare("UPDATE scheduled_tasks SET status = 'scheduled', run_at = ?, claimed_at = NULL WHERE id = ? AND status = 'running'").bind(nextUtcDay(now), task.id).run();
    return;
  }

  try {
    const model = typeof env.GEMINI_MODEL === "string" && /^[a-zA-Z0-9._-]{1,100}$/.test(env.GEMINI_MODEL) ? env.GEMINI_MODEL : DEFAULT_MODEL;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "Eres el asistente programado de AI technologies. Ejecuta ahora la tarea solicitada, responde en español de forma útil y breve. Si es un recordatorio, confirma con claridad qué debe recordar la persona. No afirmes haber hecho acciones externas ni enviar notificaciones." }] },
        contents: [{ role: "user", parts: [{ text: task.prompt }] }],
        generationConfig: { temperature: 0.5, maxOutputTokens: 800 }
      }),
      signal: AbortSignal.timeout(45_000)
    });
    const data = await response.json().catch(() => ({}));
    const result = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
    if (!response.ok || !result) throw new Error(response.status === 429 ? "Cuota o límite temporal de Gemini." : "No se recibió una respuesta de Gemini.");
    await env.REMINDERS_DB.prepare("UPDATE scheduled_tasks SET status = 'complete', result = ?, finished_at = ?, claimed_at = NULL WHERE id = ? AND status = 'running'").bind(result.slice(0, 8000), Date.now(), task.id).run();
  } catch (error) {
    const attempts = (task.attempts || 0) + 1;
    if (attempts < 3) {
      await env.REMINDERS_DB.prepare("UPDATE scheduled_tasks SET status = 'scheduled', run_at = ?, attempts = ?, claimed_at = NULL WHERE id = ? AND status = 'running'").bind(Date.now() + 5 * 60_000, attempts, task.id).run();
    } else {
      const message = String(error?.message || "Error al ejecutar la tarea.").includes("Cuota")
        ? "Gemini alcanzó su cuota o límite temporal. La tarea se intentó tres veces y no pudo completarse."
        : "No se pudo completar la tarea después de tres intentos. Puedes programarla de nuevo.";
      await env.REMINDERS_DB.prepare("UPDATE scheduled_tasks SET status = 'failed', result = ?, finished_at = ?, attempts = ?, claimed_at = NULL WHERE id = ? AND status = 'running'").bind(message, Date.now(), attempts, task.id).run();
    }
  }
}

export default {
  async scheduled(_controller, env) {
    if (!env.REMINDERS_DB || !env.GEMINI_API_KEY) return;
    const now = Date.now();
    await env.REMINDERS_DB.prepare("DELETE FROM scheduled_tasks WHERE created_at < ? AND status IN ('complete','failed')").bind(now - 30 * 24 * 60 * 60_000).run();
    await env.REMINDERS_DB.prepare("DELETE FROM scheduled_tasks WHERE status = 'scheduled' AND run_at < ?").bind(now - 7 * 24 * 60 * 60_000).run();
    await env.REMINDERS_DB.prepare("DELETE FROM scheduled_usage WHERE day < ?").bind(utcDay(now - 7 * 24 * 60 * 60_000)).run();
    await env.REMINDERS_DB.prepare("UPDATE scheduled_tasks SET status = CASE WHEN attempts >= 2 THEN 'failed' ELSE 'scheduled' END, attempts = attempts + 1, result = CASE WHEN attempts >= 2 THEN 'No se pudo completar la tarea después de varios intentos. Puedes programarla de nuevo.' ELSE result END, finished_at = CASE WHEN attempts >= 2 THEN ? ELSE finished_at END, run_at = CASE WHEN attempts >= 2 THEN run_at ELSE ? END, claimed_at = NULL WHERE status = 'running' AND claimed_at < ?").bind(now, now + 60_000, now - 120_000).run();
    const { results } = await env.REMINDERS_DB.prepare("SELECT id, prompt, attempts FROM scheduled_tasks WHERE status = 'scheduled' AND run_at <= ? ORDER BY run_at LIMIT ?").bind(now, MAX_PER_RUN).all();
    for (const task of results || []) {
      const claim = await env.REMINDERS_DB.prepare("UPDATE scheduled_tasks SET status = 'running', claimed_at = ? WHERE id = ? AND status = 'scheduled'").bind(now, task.id).run();
      if (claim.meta?.changes) await runTask(task, env, now);
    }
  }
};
