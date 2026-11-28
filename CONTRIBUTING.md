# Contribuir a skills-chapines

¡Gracias por querer sumar! Este repo es pequeño a propósito: cada skill es una carpeta con un `SKILL.md` y archivos de apoyo, sin dependencias de npm.

> *English version below.*

## Antes de empezar

- Requisitos: **Node.js 18 o superior** (la CI prueba 18, 20 y 22).
- Clonar: `git clone https://github.com/folgmateo/skills-chapines && cd skills-chapines`
- No hace falta `npm install`: el repo no tiene dependencias.
- Correr los tests: `npm test`

Para ideas concretas, mirá [ROADMAP.md](ROADMAP.md). Si tu idea no está ahí, abrí primero un issue (plantilla de *feature request*) para conversarla antes de escribir mucho código.

## Estructura

```
skills/<nombre-skill>/
  SKILL.md              # obligatorio: frontmatter (name, description, license, metadata) + instrucciones
  scripts/              # opcional: código sin dependencias
  references/           # opcional: material de consulta
  assets/               # opcional: plantillas
test/                   # tests con node:test
```

Reglas para una skill nueva:

- El `name` del frontmatter debe ser igual al nombre de la carpeta, en minúsculas y con guiones.
- La `description` dice **cuándo** usarla (es lo que lee el agente para decidir). Escribila en español.
- Si la skill tiene script, que funcione con `node` sin instalar nada y que imprima JSON.
- Sin datos personales reales en ejemplos: usá nombres y números ficticios.

## Cambios al script `chapin.mjs`

- Los errores de uso (argumentos faltantes, montos inválidos, departamento desconocido) deben lanzar `Error` y terminar con código `1`. Las validaciones que fallan (NIT o CUI incorrectos) son un resultado: se imprimen con `"valido": false` y salen con `0`.
- Si cambiás la versión, actualizá `VERSION` en `chapin.mjs` **y** `version` en `package.json` (un test verifica que coincidan).
- Agregá un test en `test/skills.test.js` por cada corrección de bug.

## Pull requests

1. Creá una rama desde `main` (por ejemplo `feat/skill-feriados` o `fix/iva-redondeo`).
2. Corré `npm test` y asegurate de que pase.
3. Actualizá la documentación que tu cambio afecte (`README.md`, el `SKILL.md` de la skill, `ROADMAP.md` si cerrás una idea).
4. Abrí el PR usando la plantilla. El CI corre los tests y `agent-skills-lint` en modo estricto.

Los commits en español o inglés están bien; usá mensajes claros (`fix: ...`, `feat: ...`, `docs: ...`).

## Licencia

Al contribuir aceptás que tu aporte se publique bajo la [licencia MIT](LICENSE) del repo.

---

## English

Thanks for contributing! Each skill is a folder with a `SKILL.md` and supporting files. There are no npm dependencies.

- **Requirements:** Node.js 18+ (CI tests 18, 20 and 22). No `npm install` needed.
- **Run tests:** `npm test`
- **Ideas:** see [ROADMAP.md](ROADMAP.md). For larger changes, open a feature request issue first.

**New skill rules:** the frontmatter `name` must match the folder name; the `description` says *when* to use the skill (write it in Spanish, the repo's primary language); scripts must run with plain `node` and print JSON; examples must use fictional names and phone numbers.

**Script rules (`chapin.mjs`):** usage errors throw and exit `1`; failed validations (bad NIT/CUI) are results with `"valido": false` and exit `0`. Keep `VERSION` in `chapin.mjs` equal to `package.json` `version`. Add a test for every bug fix.

**Pull requests:** branch from `main`, make sure `npm test` passes, update the docs your change affects, and use the PR template. CI runs the tests and `agent-skills-lint --strict`.

By contributing you agree your work is released under the [MIT License](LICENSE).
