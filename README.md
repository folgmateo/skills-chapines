# skills-chapines 🇬🇹🧠

[![CI](https://github.com/folgmateo/skills-chapines/actions/workflows/ci.yml/badge.svg)](https://github.com/folgmateo/skills-chapines/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)

**Agent Skills hechas en Guatemala para builders de Guatemala.** Le enseñan a tu agente (Cursor, Claude, Grok Bot, OpenClaw o cualquier cliente compatible con [Agent Skills](https://agentskills.io)) a trabajar con datos chapines, armar landings que venden por WhatsApp, escribir como guatemalteco y documentar proyectos en español e inglés.

> *English version below.*

## Quickstart

Requiere Node.js 18 o superior. No tiene dependencias que instalar.

```bash
git clone --depth 1 https://github.com/folgmateo/skills-chapines
cd skills-chapines
node skills/datos-guatemala/scripts/chapin.mjs nit 576937-K
```

Para usarlas con tu agente, copiá la carpeta de la skill (ver [Instalación](#instalación)).

## Skills incluidas

| Skill | Para qué sirve | Incluye |
|---|---|---|
| [`datos-guatemala`](skills/datos-guatemala/SKILL.md) | Validar NIT y DPI/CUI, IVA 12%, montos en letras, teléfonos +502 y enlaces de WhatsApp | Script Node sin dependencias, probado |
| [`landing-negocio-local`](skills/landing-negocio-local/SKILL.md) | Landings mobile-first para barberías, salones, tiendas… con reservas por WhatsApp y SEO local | Plantilla HTML + checklist |
| [`espanol-chapin`](skills/espanol-chapin/SKILL.md) | Textos de UI y marketing en español de Guatemala (voseo/usted, Q, fechas, zonas) | Glosario |
| [`readme-bilingue`](skills/readme-bilingue/SKILL.md) | READMEs open source con español primero y sección en inglés | Plantilla de README |

## Instalación

### Cursor

Copiá las skills que quieras a `.cursor/skills/` de tu proyecto (o a `~/.cursor/skills/` para usarlas en todos):

```bash
git clone --depth 1 https://github.com/folgmateo/skills-chapines /tmp/skills-chapines
mkdir -p .cursor/skills
cp -r /tmp/skills-chapines/skills/* .cursor/skills/
```

O una sola skill:

```bash
npx -y degit folgmateo/skills-chapines/skills/datos-guatemala .cursor/skills/datos-guatemala
```

### Otros agentes

Cada carpeta dentro de `skills/` es una skill estándar (`SKILL.md` + archivos de apoyo). Copiala a la carpeta de skills de tu agente (por ejemplo `.claude/skills/` en Claude Code o la carpeta `skills/` de tu workspace en OpenClaw).

## Ejemplos de uso

Con las skills instaladas, pedile al agente:

- *"Validá esta lista de NITs de clientes y decime cuáles están malos"* → `datos-guatemala`
- *"Haceme una landing para la Barbería Don Chepe en zona 1, cortes desde Q60, WhatsApp 5555-1234"* → `landing-negocio-local`
- *"Adaptá los textos de mi app al español de Guatemala con voseo"* → `espanol-chapin`
- *"Escribí el README de este repo"* → `readme-bilingue`

El script de `datos-guatemala` también funciona solo (salida JSON. Código de salida `1` si el uso es incorrecto o el dato no se puede procesar; un NIT o CUI inválido se reporta con `"valido": false` y sale con `0`):

**1. Validar varios NIT** (el segundo tiene un verificador incorrecto):

```bash
node skills/datos-guatemala/scripts/chapin.mjs nit "576937-K,576937-1"
```

```json
[
  {
    "normalizado": "576937K",
    "consumidorFinal": false,
    "formateado": "576937-K",
    "verificadorEsperado": "K",
    "valido": true
  },
  {
    "normalizado": "5769371",
    "consumidorFinal": false,
    "formateado": "576937-1",
    "verificadorEsperado": "K",
    "valido": false,
    "motivo": "Dígito verificador incorrecto: se esperaba K"
  }
]
```

**2. Monto en letras para una factura o cheque:**

```bash
node skills/datos-guatemala/scripts/chapin.mjs letras 1250.50
```

```json
{
  "monto": 1250.5,
  "letras": "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100"
}
```

**3. Teléfono de WhatsApp con mensaje precargado:**

```bash
node skills/datos-guatemala/scripts/chapin.mjs telefono "5555 1234" "Hola, quiero una cita"
```

```json
{
  "valido": true,
  "e164": "+50255551234",
  "nacional": "5555-1234",
  "tipo": "movil",
  "whatsapp": "https://wa.me/50255551234?text=Hola%2C%20quiero%20una%20cita"
}
```

Ver todos los comandos con `node skills/datos-guatemala/scripts/chapin.mjs --help`.

## Calidad

- Todas las skills se validan en CI con [agent-skills-lint](https://github.com/folgmateo/agent-skills-lint) en modo estricto.
- El script y la plantilla tienen tests (`npm test`, Node 18+).
- ¿Necesitás estas utilidades dentro de tu app o como servidor MCP? Mirá [chapin-mcp](https://github.com/folgmateo/chapin-mcp).

## Contribuir

¿Tenés una skill útil para Guatemala o Centroamérica? Abrí un PR con una carpeta nueva en `skills/`; el CI revisa el formato automáticamente.

Lee [CONTRIBUTING.md](CONTRIBUTING.md) para el flujo de trabajo y [ROADMAP.md](ROADMAP.md) para ideas concretas (buenas para tu primer PR).

---

## English

**Agent Skills made in Guatemala, for Guatemalan builders.** Drop them into Cursor (`.cursor/skills/`), Claude Code (`.claude/skills/`), OpenClaw or any [Agent Skills](https://agentskills.io)-compatible agent.

- **datos-guatemala**: validate NIT (tax ID) and DPI/CUI (national ID), 12% VAT, amounts in Spanish words for invoices/checks, +502 phones and WhatsApp links, via a tested zero-dependency Node script.
- **landing-negocio-local**: mobile-first landing pages for local businesses with WhatsApp booking and local SEO (HTML template + checklist).
- **espanol-chapin**: write UI/marketing copy in Guatemalan Spanish (voseo vs. usted, currency, dates, vocabulary).
- **readme-bilingue**: Spanish-first open-source READMEs with an English section.

Quickstart (Node.js 18+, no dependencies):

```bash
git clone --depth 1 https://github.com/folgmateo/skills-chapines
node skills-chapines/skills/datos-guatemala/scripts/chapin.mjs letras 1250.50
# "letras": "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100"
```

Install a skill: `npx -y degit folgmateo/skills-chapines/skills/<skill> .cursor/skills/<skill>`. All skills are linted in CI with agent-skills-lint. Contributions: see [CONTRIBUTING.md](CONTRIBUTING.md) and [ROADMAP.md](ROADMAP.md).

## Licencia / License

[MIT](LICENSE) © 2026 Mateo Folgar
