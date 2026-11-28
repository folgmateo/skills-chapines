---
name: landing-negocio-local
description: Crea landing pages rápidas y mobile-first para negocios locales de Guatemala (barberías, salones, tiendas, restaurantes) con reservas y pedidos por WhatsApp, precios en quetzales y SEO local. Usar cuando el usuario pida una página web, landing o sitio para un negocio pequeño o emprendimiento.
license: MIT
metadata:
  author: folgmateo
  version: "1.0"
---

# Landing para negocio local 🇬🇹

En Guatemala la mayoría de clientes llega desde el celular y cierra la venta por **WhatsApp**. La landing tiene un solo trabajo: que la persona toque el botón de WhatsApp con un mensaje ya escrito.

## Antes de escribir código, pedí (o asumí y anotá)

- Nombre del negocio, rubro y zona/municipio (p. ej. "zona 10, Ciudad de Guatemala" o "Xela").
- Número de WhatsApp (8 dígitos) y horario.
- 3-6 servicios o productos con precio en quetzales.
- Fotos reales o, si no hay, placeholders claramente marcados.
- Dirección o enlace de Google Maps, redes sociales.

## Estructura recomendada

1. **Hero**: qué es + zona + botón principal "Reservar por WhatsApp".
2. **Servicios/productos** con precios `Q150.00` (formato `Q` + coma de miles + 2 decimales).
3. **Prueba social**: reseñas, fotos, años de experiencia.
4. **Ubicación y horario** con mapa embebido o enlace a Google Maps.
5. **CTA final** + botón flotante de WhatsApp siempre visible en móvil.

Partí de [la plantilla](assets/plantilla.html): HTML + CSS sin dependencias, accesible, con botón flotante, datos estructurados `LocalBusiness` y enlaces `wa.me` ya armados. Reemplazá todo lo marcado con `{{...}}`.

## Enlaces de WhatsApp

- Formato: `https://wa.me/502XXXXXXXX?text=<mensaje codificado con encodeURIComponent>`.
- Cada servicio puede tener su propio mensaje: "Hola, quiero agendar un corte clásico (Q75)".
- Si está disponible la skill `datos-guatemala`, usá su script para validar el número y generar el enlace.

## Calidad mínima (revisá con la [checklist](references/checklist.md))

- Mobile-first, carga rápida (imágenes `loading="lazy"`, WebP, sin frameworks pesados si no hacen falta).
- `lang="es-GT"`, `<title>` y `meta description` con rubro + zona.
- Contraste AA, textos alternativos, botones de al menos 44 px.
- Tono cercano guatemalteco; si hay skill `espanol-chapin`, seguila para los textos.

## Entrega

Un `index.html` (o el framework que pida el usuario) listo para subir a GitHub Pages, Netlify o Vercel, y una lista corta de lo que el dueño debe reemplazar (fotos, número, precios).
