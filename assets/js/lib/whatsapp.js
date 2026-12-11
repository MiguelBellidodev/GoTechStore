/** Mensaje de pedido y enlace de WhatsApp. */
import { store } from "../config.js";
import { money } from "./format.js";

/**
 * Arma el mensaje con el formato acordado con la tienda.
 * @param {object} order datos del pedido
 */
export function buildMessage(order) {
  const productos = order.items
    .map((item) => `• ${item.qty}x ${item.nombre} — ${money(item.lineTotal)}`)
    .join("\n");

  const bloque = [
    "🛍️ ¡GRACIAS POR TU COMPRA!",
    "",
    `Hola, ${order.cliente.nombre} 👋`,
    "",
    "Tu pedido fue registrado correctamente.",
    "",
    `📦 PEDIDO #${order.numero}`,
    `🔐 Código: ${order.codigo}`,
    `📅 Fecha: ${order.fechaTexto}`,
    "",
    "👤 DATOS DEL CLIENTE",
    `• Nombre: ${order.cliente.nombre}`,
    `• Teléfono: ${order.cliente.telefono}`,
    `• Dirección: ${order.cliente.direccion || "Retiro en el local"}`,
    `• Barrio: ${order.cliente.barrio || "—"}`,
    `• Ciudad: ${order.cliente.ciudad || store.ciudad}`,
    "",
    "🛒 DETALLE DEL PEDIDO",
    productos,
    "",
    "━━━━━━━━━━━━━━",
    "💰 RESUMEN DE COMPRA",
    "",
    `Subtotal: ${money(order.subtotal)}`,
    `Envío: ${order.envio === 0 ? "Gratis" : money(order.envio)}`,
    `TOTAL: ${money(order.total)}`,
    "",
    "💳 MEDIO DE PAGO",
    order.pago,
    "",
    "🔗 PAGAR PEDIDO:",
    order.enlacePago,
    "",
    "🚚 ENTREGA",
    `Modalidad: ${order.entrega.modalidad}`,
    `Tiempo estimado: ${order.entrega.tiempo}`,
  ];

  if (order.notas) bloque.push("", "📝 NOTAS DEL PEDIDO", order.notas);

  bloque.push(
    "",
    "━━━━━━━━━━━━━━",
    "¡Gracias por confiar en nosotros! ❤️",
    "",
    "Cualquier consulta, estamos para ayudarte.",
    "",
    store.whatsappVisible
  );

  return bloque.join("\n");
}

/** Enlace wa.me con el texto ya cargado. */
export function waLink(message) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
}
