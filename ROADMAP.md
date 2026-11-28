# Roadmap

Ideas concretas para contribuir. Si tomás una, comentalo en un issue para que no se duplique el trabajo.

> *English summary at the bottom.*

## Good first issues

### 1. Salida legible con `--texto`

- **Por qué:** el script siempre imprime JSON, ideal para agentes, pero una persona en la terminal prefiere una línea clara, por ejemplo `576937-K: válido (verificador K)`.
- **Dónde:** `skills/datos-guatemala/scripts/chapin.mjs`. El bloque `if (esPrincipal)` al final imprime `JSON.stringify(r, null, 2)`; ahí podés detectar un flag `--texto`, quitarlo de `args` y formatear el resultado. Los tests están en `test/skills.test.js`.
- **Criterio de aceptación:** `--texto` no cambia la salida JSON por defecto, y hay un test para `nit` y `letras`.

### 2. Tests de `numeroALetras` (apócope y límites)

- **Por qué:** el monto en letras es lo más delicado para facturas y cheques, y hoy solo tiene dos casos probados.
- **Dónde:** `numeroALetras`, `menorAMil`, `menorAMillon` y `apocopar` en `chapin.mjs`. Agregá casos como `numeroALetras(21000, true) → "veintiún mil"`, `numeroALetras(101) → "ciento uno"` (sin apócope), `numeroALetras(1000000, true) → "un millón"`, el límite `999999999999` y el `RangeError` por encima.
- **Criterio de aceptación:** los casos nuevos pasan; si encontrás un caso mal escrito, corregilo en el mismo PR.

### 3. Nombres de municipios para validar el CUI

- **Por qué:** `validarCui` hoy solo verifica que el código de municipio esté dentro del rango del departamento (`municipios` en `DEPARTAMENTOS`). Con los nombres, la salida puede decir "Mixco" en vez de "municipio 01".
- **Dónde:** `DEPARTAMENTOS` y `validarCui` en `chapin.mjs`. Agregá un mapa de nombres por departamento, usando una fuente oficial (INE o SEGEPLAN) y citándola en un comentario.
- **Criterio de aceptación:** el CUI de prueba `1234 56789 0101` devuelve también el nombre del municipio; el total de municipios sigue siendo 340.

## Próximas ideas

- Feriados de Guatemala (fechas de entrega y plazos de factura) como skill o comando `feriados`.
- Validación de RUC o número de cuenta bancaria para cuentas de bancos guatemaltecos.
- Exportar `chapin.mjs` como módulo ESM documentado para usarlo sin el CLI (hoy ya se puede importar, pero no está documentado).
- Skill de lint para `README` bilingüe (verificar que el español vaya primero y que existan los enlaces).
- Más plantillas de landing para rubros locales (clínicas dentales, talleres mecánicos, panaderías).

---

## English summary

Good first issues:

1. **Readable output with `--texto`** — add a flag to `chapin.mjs` that prints human text instead of JSON (see the `if (esPrincipal)` block).
2. **More `numeroALetras` tests** — cover apocope (`numeroALetras(21000, true)` → "veintiún mil") and the 999,999,999,999 limit in `chapin.mjs`.
3. **Municipality names for the CUI** — extend `DEPARTAMENTOS` / `validarCui` with names sourced from INE or SEGEPLAN.

Next ideas: Guatemalan public holidays, RUC / bank account validation, documented ESM export, a bilingual README linter, more local-business landing templates.
