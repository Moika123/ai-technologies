const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("assistant.js", "utf8");
const parser = source.slice(source.indexOf("function parseExplicitReminder("), source.indexOf("async function createScheduledTaskFromAi"));
const parse = vm.runInNewContext(`${parser}; parseExplicitReminder`, { Date });
const now = new Date(2026, 11, 23, 12, 0);
for (const [input, date, action] of [
  ["Recuérdame mañana a las 9 revisar notas", "2026-12-24T09:00", "revisar notas"],
  ["Recuérdame revisar notas mañana a las 3 de la tarde", "2026-12-24T15:00", "revisar notas"],
  ["Avísame pasado mañana a las 8:30 pm pagar", "2026-12-25T20:30", "pagar"],
  ["Ponme un recordatorio hoy a la 1 pm comer", "2026-12-23T13:00", "comer"]
]) {
  const result = parse(input, now);
  assert.equal(result.localDateTime, date, input);
  assert.equal(result.prompt, action, input);
  assert.equal(result.kind, "reminder");
}
assert.equal(parse("Recuérdame mañana a las 25 pagar", now), null);
assert.equal(parse("¿Qué recuerdas de mí?", now), null);
assert.match(source, /personalMemoryForRequest : undefined/);
assert.match(source, /Contexto personal elegido por el usuario/);
assert.match(source, /Contexto personal guardado por la persona/);
console.log("Recordatorios y contexto personal: OK");
