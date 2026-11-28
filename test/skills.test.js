import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = path.join(root, "skills", "datos-guatemala", "scripts", "chapin.mjs");
const run = (...args) => {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
  return { ...r, json: r.stdout.trim().startsWith("{") || r.stdout.trim().startsWith("[") ? JSON.parse(r.stdout) : null };
};

test("cada carpeta de skills/ tiene SKILL.md", () => {
  const dirs = readdirSync(path.join(root, "skills"), { withFileTypes: true }).filter((d) => d.isDirectory());
  assert.ok(dirs.length >= 4);
  for (const d of dirs) assert.ok(existsSync(path.join(root, "skills", d.name, "SKILL.md")), d.name);
});

test("chapin.mjs: NIT y CUI", () => {
  assert.equal(run("nit", "576937-K").json.valido, true);
  const varios = run("nit", "576937-K, 576937-1").json;
  assert.deepEqual(varios.map((r) => r.valido), [true, false]);
  assert.equal(run("cui", "1234 56789 0101").json.departamento.nombre, "Guatemala");
  assert.equal(run("cui", "1234567880101").json.valido, false);
});

test("chapin.mjs: IVA, letras y quetzales", () => {
  assert.deepEqual(run("iva", "Q112.00").json, { base: 100, iva: 12, total: 112, tasa: 0.12 });
  assert.equal(run("iva", "100", "--sin-iva").json.total, 112);
  assert.equal(run("letras", "1250.50").json.letras, "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100");
  assert.equal(run("letras", "21").json.letras, "VEINTIÚN QUETZALES CON 00/100");
  assert.equal(run("quetzales", "1234.5").json.formato, "Q1,234.50");
  assert.equal(run("letras", "abc").status, 1);
});

test("chapin.mjs: teléfono, departamentos, errores", () => {
  const t = run("telefono", "+502 5555-1234", "Hola,", "quiero", "info").json;
  assert.equal(t.whatsapp, "https://wa.me/50255551234?text=Hola%2C%20quiero%20info");
  assert.equal(run("telefono", "123").json.valido, false);
  assert.equal(run("departamento").json.length, 22);
  assert.equal(run("departamento", "Petén").json.codigo, "17");
  assert.equal(run("desconocido").status, 2);
  assert.equal(run().status, 1);
  assert.equal(run("--help").status, 0);
});

test("chapin.mjs: argumentos faltantes o vacíos fallan con exit 1 y mensaje en stderr", () => {
  for (const args of [["nit"], ["nit", ""], ["nit", " , "], ["cui"], ["letras"], ["letras", ""], ["letras", "Q"], ["iva"], ["telefono"]]) {
    const r = run(...args);
    assert.equal(r.status, 1, args.join(" "));
    assert.notEqual(r.stderr.trim(), "", args.join(" "));
  }
});

test("chapin.mjs: --sin-iva funciona en cualquier posición y montos inválidos fallan", () => {
  assert.equal(run("iva", "--sin-iva", "100").json.total, 112);
  assert.equal(run("iva", "abc").status, 1);
  assert.equal(run("letras", "-5").status, 1);
});

test("chapin.mjs: departamento desconocido es un error (exit 1)", () => {
  const r = run("departamento", "Narnia");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Narnia/);
});

test("chapin.mjs: redondeo de centavos sin error de coma flotante", () => {
  assert.equal(run("letras", "1.005").json.letras, "UN QUETZAL CON 01/100");
  assert.equal(run("letras", "0").json.letras, "CERO QUETZALES CON 00/100");
  assert.equal(run("letras", "1000000").json.letras, "UN MILLÓN DE QUETZALES CON 00/100");
});

test("chapin.mjs: --version coincide con package.json; --help documenta los códigos de salida", () => {
  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  const v = spawnSync(process.execPath, [script, "--version"], { encoding: "utf8" });
  assert.equal(v.status, 0);
  assert.equal(v.stdout.trim(), pkg.version);
  assert.match(run("--help").stdout, /Códigos de salida/);
});

test("la plantilla de landing está completa", () => {
  const html = readFileSync(path.join(root, "skills", "landing-negocio-local", "assets", "plantilla.html"), "utf8");
  assert.match(html, /<html lang="es-GT">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /"@type": "LocalBusiness"/);
  const links = html.match(/https:\/\/wa\.me\/[^"]+/g);
  assert.ok(links.length >= 4);
  for (const l of links) assert.match(l, /^https:\/\/wa\.me\/502\{\{WHATSAPP\}\}\?text=/);
  // el JSON-LD es JSON válido una vez reemplazados los placeholders
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  assert.doesNotThrow(() => JSON.parse(ld));
});
