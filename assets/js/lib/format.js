/** Formato de precios, fechas y códigos. */

const nf = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

export const money = (value) => `$${nf.format(Math.round(Number(value) || 0))}`;

export const dateAR = (date = new Date()) =>
  new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);

const pad = (n, size = 2) => String(n).padStart(size, "0");

/** Número de pedido: GT-AAAMMDD-XXXX */
export function orderNumber(date = new Date()) {
  const stamp = `${String(date.getFullYear()).slice(2)}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const random = Math.floor(1000 + Math.random() * 9000);
  return `GT-${stamp}-${random}`;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Código de seguimiento tipo K7M4-QP9T */
export function trackingCode() {
  const pick = () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  let code = "";
  for (let i = 0; i < 8; i += 1) {
    code += pick();
    if (i === 3) code += "-";
  }
  return code;
}

/** Normaliza un teléfono argentino para mostrarlo agrupado. */
export const prettyPhone = (raw) => String(raw).replace(/\s+/g, " ").trim();
