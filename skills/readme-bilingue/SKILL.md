---
name: readme-bilingue
description: Escribe READMEs de proyectos open source con español primero y sección en inglés, con instalación, ejemplos, badges y licencia. Usar cuando el usuario pida documentar un repositorio, crear o mejorar un README, o preparar un proyecto para compartirlo en la comunidad.
license: MIT
metadata:
  author: folgmateo
  version: "1.0"
---

# README bilingüe (español + English)

Un buen README convierte visitas en estrellas y usuarios. Para comunidades hispanas, escribí **primero en español** y agregá una sección **English** al final para el alcance global.

## Pasos

1. Leé el proyecto: `package.json`/`pyproject.toml`, carpeta `src`, scripts de test y licencia. No inventes comandos: verificá que existan.
2. Partí de [la plantilla](assets/README.plantilla.md) y llená cada sección.
3. Probá los bloques de "Uso rápido" si podés ejecutarlos.
4. Revisá la lista de abajo antes de entregar.

## Secciones (en este orden)

1. Título + una frase que diga **qué hace y para quién**.
2. Badges: CI, licencia (y versión si se publica en npm/PyPI).
3. "¿Por qué?": el problema en 2-3 líneas.
4. Uso rápido: el comando más corto que funciona, copiado y pegado.
5. Ejemplos reales con entrada → salida.
6. Instalación detallada / configuración (por ejemplo `.cursor/mcp.json` para servidores MCP).
7. Desarrollo: cómo correr tests.
8. `## English`: resumen fiel (qué hace, instalación, ejemplo mínimo), no una traducción palabra por palabra.
9. Licencia y autor.

## Checklist

- [ ] La primera pantalla responde: qué es, por qué me sirve, cómo lo pruebo.
- [ ] Todos los comandos existen y funcionan.
- [ ] Ejemplos con datos realistas (en Guatemala: `Q`, `+502`, NIT, zonas…).
- [ ] Sin secretos, tokens ni datos personales reales.
- [ ] Enlaces relativos válidos.
- [ ] El tono es claro y amable; nada de "simplemente" ni "obviamente".
