#!/usr/bin/env node
// chapin.mjs: utilidades de Guatemala sin dependencias (NIT, CUI/DPI, IVA, monto en letras, teléfonos +502).
// Versión autónoma de https://github.com/folgmateo/chapin-mcp. Licencia MIT.
import { pathToFileURL } from "node:url";
import { realpathSync } from "node:fs";
/** Los 22 departamentos de Guatemala con su código (usado en el CUI del DPI), cabecera y número de municipios. */
export const DEPARTAMENTOS = Object.freeze([
    { codigo: "01", nombre: "Guatemala", cabecera: "Guatemala", municipios: 17 },
    { codigo: "02", nombre: "El Progreso", cabecera: "Guastatoya", municipios: 8 },
    { codigo: "03", nombre: "Sacatepéquez", cabecera: "Antigua Guatemala", municipios: 16 },
    { codigo: "04", nombre: "Chimaltenango", cabecera: "Chimaltenango", municipios: 16 },
    { codigo: "05", nombre: "Escuintla", cabecera: "Escuintla", municipios: 14 },
    { codigo: "06", nombre: "Santa Rosa", cabecera: "Cuilapa", municipios: 14 },
    { codigo: "07", nombre: "Sololá", cabecera: "Sololá", municipios: 19 },
    { codigo: "08", nombre: "Totonicapán", cabecera: "Totonicapán", municipios: 8 },
    { codigo: "09", nombre: "Quetzaltenango", cabecera: "Quetzaltenango", municipios: 24 },
    { codigo: "10", nombre: "Suchitepéquez", cabecera: "Mazatenango", municipios: 21 },
    { codigo: "11", nombre: "Retalhuleu", cabecera: "Retalhuleu", municipios: 9 },
    { codigo: "12", nombre: "San Marcos", cabecera: "San Marcos", municipios: 30 },
    { codigo: "13", nombre: "Huehuetenango", cabecera: "Huehuetenango", municipios: 33 },
    { codigo: "14", nombre: "Quiché", cabecera: "Santa Cruz del Quiché", municipios: 21 },
    { codigo: "15", nombre: "Baja Verapaz", cabecera: "Salamá", municipios: 8 },
    { codigo: "16", nombre: "Alta Verapaz", cabecera: "Cobán", municipios: 17 },
    { codigo: "17", nombre: "Petén", cabecera: "Flores", municipios: 14 },
    { codigo: "18", nombre: "Izabal", cabecera: "Puerto Barrios", municipios: 5 },
    { codigo: "19", nombre: "Zacapa", cabecera: "Zacapa", municipios: 11 },
    { codigo: "20", nombre: "Chiquimula", cabecera: "Chiquimula", municipios: 11 },
    { codigo: "21", nombre: "Jalapa", cabecera: "Jalapa", municipios: 7 },
    { codigo: "22", nombre: "Jutiapa", cabecera: "Jutiapa", municipios: 17 },
].map((d) => Object.freeze(d)));
const sinTildes = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
/** Busca un departamento por código ("1", "01") o por nombre (sin importar tildes ni mayúsculas). */
export function buscarDepartamento(consulta) {
    const q = String(consulta).trim();
    if (/^\d{1,2}$/.test(q)) {
        const codigo = q.padStart(2, "0");
        return DEPARTAMENTOS.find((d) => d.codigo === codigo);
    }
    const n = sinTildes(q);
    return DEPARTAMENTOS.find((d) => sinTildes(d.nombre) === n || sinTildes(d.cabecera) === n);
}
/**
 * Validación del NIT (Número de Identificación Tributaria) de Guatemala, emitido por la SAT.
 *
 * Algoritmo módulo 11: cada dígito del cuerpo se multiplica por un peso que inicia en 2
 * desde la derecha; el dígito verificador es (11 - suma % 11) % 11, donde 10 se escribe "K".
 */
export function normalizarNit(nit) {
    return String(nit ?? "").toUpperCase().replace(/[\s\-.]/g, "");
}
/** Calcula el dígito verificador ("0"-"9" o "K") para el cuerpo numérico de un NIT. */
export function calcularVerificadorNit(cuerpo) {
    if (!/^\d+$/.test(cuerpo)) {
        throw new Error("El cuerpo del NIT debe contener solo dígitos");
    }
    let suma = 0;
    const n = cuerpo.length;
    for (let i = 0; i < n; i++) {
        suma += Number(cuerpo[i]) * (n - i + 1);
    }
    const resultado = (11 - (suma % 11)) % 11;
    return resultado === 10 ? "K" : String(resultado);
}
export function validarNit(nit) {
    const normalizado = normalizarNit(nit);
    const base = { normalizado, consumidorFinal: false, formateado: null, verificadorEsperado: null };
    if (normalizado === "CF") {
        return { ...base, valido: true, consumidorFinal: true, formateado: "CF" };
    }
    if (normalizado.length < 2) {
        return { ...base, valido: false, motivo: "El NIT es demasiado corto" };
    }
    if (!/^\d+[\dK]$/.test(normalizado)) {
        return { ...base, valido: false, motivo: "Formato inválido: se esperan dígitos y un verificador (0-9 o K)" };
    }
    const cuerpo = normalizado.slice(0, -1);
    const verificador = normalizado.slice(-1);
    const esperado = calcularVerificadorNit(cuerpo);
    const formateado = `${cuerpo}-${verificador}`;
    if (esperado !== verificador) {
        return {
            ...base,
            valido: false,
            formateado,
            verificadorEsperado: esperado,
            motivo: `Dígito verificador incorrecto: se esperaba ${esperado}`,
        };
    }
    return { ...base, valido: true, formateado, verificadorEsperado: esperado };
}
/**
 * Validación del CUI (Código Único de Identificación) del DPI de Guatemala, emitido por el RENAP.
 *
 * Estructura de 13 dígitos: NNNNNNNN V DD MM
 *  - NNNNNNNN: número correlativo (8 dígitos)
 *  - V: dígito verificador (módulo 11 con pesos 2..9)
 *  - DD: código del departamento (01-22)
 *  - MM: código del municipio dentro del departamento
 */
export function normalizarCui(cui) {
    return String(cui ?? "").replace(/[\s\-.]/g, "");
}
export function validarCui(cui) {
    const normalizado = normalizarCui(cui);
    const invalido = (motivo, extra = {}) => ({
        valido: false,
        normalizado,
        formateado: null,
        departamento: null,
        codigoMunicipio: null,
        motivo,
        ...extra,
    });
    if (!/^\d{13}$/.test(normalizado)) {
        return invalido("El CUI debe tener exactamente 13 dígitos");
    }
    const numero = normalizado.slice(0, 8);
    const verificador = Number(normalizado[8]);
    const codDepto = normalizado.slice(9, 11);
    const codMuni = normalizado.slice(11, 13);
    const formateado = `${normalizado.slice(0, 4)} ${normalizado.slice(4, 9)} ${normalizado.slice(9)}`;
    const departamento = DEPARTAMENTOS.find((d) => d.codigo === codDepto) ?? null;
    if (!departamento) {
        return invalido(`Código de departamento inválido: ${codDepto}`, { formateado });
    }
    const muni = Number(codMuni);
    if (muni < 1 || muni > departamento.municipios) {
        return invalido(`Código de municipio inválido para ${departamento.nombre}: ${codMuni} (máximo ${departamento.municipios})`, { formateado, departamento });
    }
    let suma = 0;
    for (let i = 0; i < 8; i++)
        suma += Number(numero[i]) * (i + 2);
    if (suma % 11 !== verificador) {
        return invalido("Dígito verificador incorrecto", { formateado, departamento, codigoMunicipio: codMuni });
    }
    return { valido: true, normalizado, formateado, departamento, codigoMunicipio: codMuni };
}
/** Utilidades de dinero en quetzales: IVA, formato y monto en letras (para facturas, cheques y recibos). */
export const TASA_IVA = 0.12;
const redondear = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
/** Separa el IVA de un precio que ya lo incluye (los precios al consumidor en Guatemala incluyen IVA). */
export function desglosarIva(totalConIva, tasa = TASA_IVA) {
    validarMonto(totalConIva);
    const total = redondear(totalConIva);
    const base = redondear(total / (1 + tasa));
    return { base, iva: redondear(total - base), total, tasa };
}
/** Agrega el IVA a un monto sin impuesto. */
export function agregarIva(base, tasa = TASA_IVA) {
    validarMonto(base);
    const b = redondear(base);
    const iva = redondear(b * tasa);
    return { base: b, iva, total: redondear(b + iva), tasa };
}
/** Formatea un monto como quetzales: 1234.5 → "Q1,234.50". */
export function formatearQuetzales(monto) {
    validarMonto(monto, true);
    const negativo = monto < 0;
    const [entero, dec] = Math.abs(redondear(monto)).toFixed(2).split(".");
    const conComas = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${negativo ? "-" : ""}Q${conComas}.${dec}`;
}
const UNIDADES = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
const ESPECIALES = {
    10: "diez", 11: "once", 12: "doce", 13: "trece", 14: "catorce", 15: "quince",
    16: "dieciséis", 17: "diecisiete", 18: "dieciocho", 19: "diecinueve",
    20: "veinte", 21: "veintiuno", 22: "veintidós", 23: "veintitrés", 24: "veinticuatro",
    25: "veinticinco", 26: "veintiséis", 27: "veintisiete", 28: "veintiocho", 29: "veintinueve",
};
const DECENAS = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const CENTENAS = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos",
    "seiscientos", "setecientos", "ochocientos", "novecientos"];
function apocopar(texto) {
    return texto.replace(/veintiuno$/, "veintiún").replace(/(^|\s)uno$/, "$1un");
}
function menorAMil(n) {
    if (n === 0)
        return "";
    if (n === 100)
        return "cien";
    const c = Math.floor(n / 100);
    const resto = n % 100;
    const partes = [];
    if (c > 0)
        partes.push(CENTENAS[c]);
    if (resto > 0) {
        if (resto < 10)
            partes.push(UNIDADES[resto]);
        else if (resto < 30)
            partes.push(ESPECIALES[resto]);
        else {
            const d = Math.floor(resto / 10);
            const u = resto % 10;
            partes.push(u === 0 ? DECENAS[d] : `${DECENAS[d]} y ${UNIDADES[u]}`);
        }
    }
    return partes.join(" ");
}
function menorAMillon(n) {
    const miles = Math.floor(n / 1000);
    const resto = n % 1000;
    const partes = [];
    if (miles === 1)
        partes.push("mil");
    else if (miles > 1)
        partes.push(`${apocopar(menorAMil(miles))} mil`);
    if (resto > 0)
        partes.push(menorAMil(resto));
    return partes.join(" ");
}
/**
 * Convierte un entero no negativo (hasta 999 999 999 999) a palabras en español.
 * Con `apocope = true` termina en "un"/"veintiún" (para usar antes de un sustantivo: "un quetzal").
 */
export function numeroALetras(n, apocope = false) {
    if (!Number.isInteger(n) || n < 0 || n > 999_999_999_999) {
        throw new RangeError("Se espera un entero entre 0 y 999,999,999,999");
    }
    if (n === 0)
        return "cero";
    const millones = Math.floor(n / 1_000_000);
    const resto = n % 1_000_000;
    const partes = [];
    if (millones === 1)
        partes.push("un millón");
    else if (millones > 1)
        partes.push(`${apocopar(menorAMillon(millones))} millones`);
    if (resto > 0)
        partes.push(menorAMillon(resto));
    const texto = partes.join(" ");
    return apocope ? apocopar(texto) : texto;
}
/**
 * Monto en letras al estilo de facturas y cheques guatemaltecos.
 * 1250.5 → "MIL DOSCIENTOS CINCUENTA QUETZALES CON 50/100"
 */
export function montoEnLetras(monto, opciones = {}) {
    validarMonto(monto);
    // + EPSILON: 1.005 * 100 es 100.4999… en coma flotante; debe redondear a 101 centavos.
    const centavosTotales = Math.round((monto + Number.EPSILON) * 100);
    const enteros = Math.floor(centavosTotales / 100);
    const centavos = centavosTotales % 100;
    const palabras = numeroALetras(enteros, true);
    const moneda = enteros === 1 ? "quetzal" : "quetzales";
    const de = /(millón|millones)$/.test(palabras) ? " de" : "";
    const texto = `${palabras}${de} ${moneda} con ${String(centavos).padStart(2, "0")}/100`;
    return opciones.estilo === "oracion"
        ? texto.charAt(0).toUpperCase() + texto.slice(1)
        : texto.toUpperCase();
}
function validarMonto(monto, permitirNegativo = false) {
    if (typeof monto !== "number" || !Number.isFinite(monto)) {
        throw new TypeError("El monto debe ser un número finito");
    }
    if (!permitirNegativo && monto < 0) {
        throw new RangeError("El monto no puede ser negativo");
    }
}
/** Normalización de teléfonos de Guatemala (+502) y enlaces de WhatsApp (wa.me). */
export function normalizarTelefono(telefono) {
    let digitos = String(telefono ?? "").replace(/\D/g, "");
    if (digitos.length === 11 && digitos.startsWith("502"))
        digitos = digitos.slice(3);
    else if (digitos.length === 13 && digitos.startsWith("00502"))
        digitos = digitos.slice(5);
    if (!/^\d{8}$/.test(digitos)) {
        return { valido: false, e164: null, nacional: null, tipo: null, motivo: "Se esperan 8 dígitos (con o sin +502)" };
    }
    const primero = digitos[0];
    let tipo = null;
    if ("345".includes(primero))
        tipo = "movil";
    else if ("267".includes(primero))
        tipo = "fijo";
    else {
        return { valido: false, e164: null, nacional: null, tipo: null, motivo: `Ningún número de Guatemala inicia con ${primero}` };
    }
    return { valido: true, e164: `+502${digitos}`, nacional: `${digitos.slice(0, 4)}-${digitos.slice(4)}`, tipo };
}
/** Crea un enlace https://wa.me/ para abrir un chat de WhatsApp con un mensaje opcional. */
export function enlaceWhatsApp(telefono, mensaje) {
    const r = normalizarTelefono(telefono);
    if (!r.valido || !r.e164)
        throw new Error(r.motivo ?? "Teléfono inválido");
    const base = `https://wa.me/${r.e164.slice(1)}`;
    return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

// ---------------------------------------------------------------------------
// CLI: node chapin.mjs <comando> [argumentos]   (salida JSON)
// ---------------------------------------------------------------------------
const AYUDA = `Uso: node chapin.mjs <comando> [argumentos]

  nit <NIT>                      Valida un NIT (acepta guion, K y CF)
  cui <CUI>                      Valida el CUI de un DPI (13 dígitos)
  iva <monto> [--sin-iva]        Desglosa el IVA (o lo agrega con --sin-iva)
  letras <monto>                 Monto en letras estilo factura/cheque
  quetzales <monto>              Formato Q1,234.50
  telefono <tel> [mensaje]       Normaliza +502 y genera enlace wa.me
  departamento [código|nombre]   Lista o busca departamentos
  --version                      Muestra la versión

Varios valores: separalos con comas, p. ej. nit "576937-K,1234-5"
Códigos de salida: 0 ok (incluye validaciones fallidas, ver "valido"), 1 error de uso o de datos, 2 comando desconocido`;

// Mantener igual a "version" de package.json (lo verifica un test).
export const VERSION = "1.0.0";

/** Ejecuta un comando y devuelve el resultado; lanza Error si el uso o los datos son inválidos. */
function ejecutar(comando, args) {
  const [valor, ...resto] = args;
  const requerido = (v, nombre) => {
    if (String(v ?? "").trim() === "") throw new Error(`Falta ${nombre}`);
    return v;
  };
  const lista = (v) => String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const listaRequerida = (v, nombre) => {
    const arr = lista(requerido(v, nombre));
    if (arr.length === 0) throw new Error(`Falta ${nombre}`);
    return arr;
  };
  const numero = (v) => {
    const limpio = String(requerido(v, "un monto")).replace(/[Qq,\s]/g, "");
    const n = limpio === "" ? NaN : Number(limpio);
    if (!Number.isFinite(n)) throw new Error(`Monto inválido: ${v}`);
    return n;
  };
  const uno = (arr) => (arr.length === 1 ? arr[0] : arr);
  switch (comando) {
    case "nit": return uno(listaRequerida(valor, "un NIT").map(validarNit));
    case "cui": return uno(listaRequerida(valor, "un CUI").map(validarCui));
    case "iva": {
      const sinIva = args.includes("--sin-iva");
      const monto = numero(args.find((a) => a !== "--sin-iva"));
      return sinIva ? agregarIva(monto) : desglosarIva(monto);
    }
    case "letras": { const monto = numero(valor); return { monto, letras: montoEnLetras(monto) }; }
    case "quetzales": { const monto = numero(valor); return { monto, formato: formatearQuetzales(monto) }; }
    case "telefono": {
      const r = normalizarTelefono(requerido(valor, "un teléfono"));
      return r.valido ? { ...r, whatsapp: enlaceWhatsApp(valor, resto.join(" ") || undefined) } : r;
    }
    case "departamento": {
      if (!valor) return DEPARTAMENTOS;
      const d = buscarDepartamento(valor);
      if (!d) throw new Error(`No encontré el departamento "${valor}"`);
      return d;
    }
    default: return null;
  }
}

const esPrincipal = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
if (esPrincipal) {
  const [comando, ...args] = process.argv.slice(2);
  if (comando === "--version" || comando === "-v") {
    console.log(VERSION);
    process.exit(0);
  }
  if (!comando || comando === "-h" || comando === "--help") {
    console.log(AYUDA);
    process.exit(comando ? 0 : 1);
  }
  try {
    const r = ejecutar(comando, args);
    if (r === null) { console.error(`Comando desconocido: ${comando}\n\n${AYUDA}`); process.exit(2); }
    console.log(JSON.stringify(r, null, 2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
