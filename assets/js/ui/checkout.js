/** Checkout: validación, resumen del pedido y envío por WhatsApp. */
import { cart, getState } from "../lib/cart.js";
import { store } from "../config.js";
import { money, dateAR, orderNumber, trackingCode } from "../lib/format.js";
import { buildMessage, waLink } from "../lib/whatsapp.js";
import { qs, qsa, hydrateIcons, icon, lockScroll, onEscape, toast } from "../lib/dom.js";

const LAST_ORDER_KEY = "gotech.lastOrder.v1";

let sheet;
let lastMessage = "";

const val = (id) => qs(`#${id}`).value.trim();

function setError(id, message) {
  const input = qs(`#${id}`);
  const slot = qs(`[data-error-for="${id}"]`);
  if (!input || !slot) return;
  slot.textContent = message || "";
  slot.classList.toggle("is-visible", Boolean(message));
  input.closest(".field")?.classList.toggle("has-error", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function clearErrors() {
  qsa(".error").forEach((slot) => {
    slot.textContent = "";
    slot.classList.remove("is-visible");
  });
  qsa(".field.has-error").forEach((field) => field.classList.remove("has-error"));
  qsa("[aria-invalid]").forEach((input) => input.removeAttribute("aria-invalid"));
}

function currentDelivery() {
  return qs('input[name="entrega"]:checked')?.value === "retiro" ? "retiro" : "envio";
}

function currentPayment() {
  return qs('input[name="pago"]:checked')?.value || "Mercado Pago";
}

function paymentTarget(pago, numero) {
  if (pago === "Mercado Pago") return `${store.pago.link}?ref=${numero}`;
  if (pago === "Transferencia bancaria")
    return `Alias ${store.pago.alias} · enviá el comprobante por acá`;
  return "Efectivo al retirar en el local";
}

function renderSummary() {
  const state = getState();
  const list = qs("#checkoutItems");
  list.innerHTML = state.items
    .map(
      (item) => `
      <li>
        <img src="${item.image}" alt="" width="44" height="44" />
        <div>
          <strong>${item.name}</strong>
          <small>${item.qty} × ${money(item.price)}</small>
        </div>
        <span class="line-total">${money(item.lineTotal)}</span>
      </li>`
    )
    .join("");

  qs("#checkoutSubtotal").textContent = money(state.subtotal);
  qs("#checkoutShipping").textContent =
    state.items.length === 0 ? "—" : state.shipping === 0 ? "Gratis" : money(state.shipping);
  qs("#checkoutTotal").textContent = money(state.total);
}

function syncDelivery() {
  const retiro = currentDelivery() === "retiro";
  qs("#addressFields").classList.toggle("is-hidden", retiro);
  cart.setDelivery(retiro ? "retiro" : "envio");
  renderSummary();
}

function validate() {
  clearErrors();
  const errors = [];
  const nombre = val("fNombre");
  const telefono = val("fTelefono").replace(/[^\d]/g, "");
  const email = val("fEmail");
  const envio = currentDelivery() === "envio";

  if (nombre.length < 3) errors.push(["fNombre", "Ingresá tu nombre y apellido."]);
  if (telefono.length < 8 || telefono.length > 13)
    errors.push(["fTelefono", "Ingresá un teléfono válido (con código de área)."]);
  if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email))
    errors.push(["fEmail", "Revisá el email."]);
  if (envio) {
    if (val("fDireccion").length < 5)
      errors.push(["fDireccion", "Ingresá la calle, el número y el piso o depto."]);
    if (val("fBarrio").length < 2) errors.push(["fBarrio", "Ingresá el barrio."]);
    if (val("fCiudad").length < 2) errors.push(["fCiudad", "Ingresá la ciudad."]);
  }
  if (!qs("#fAcepto").checked)
    errors.push(["fAcepto", "Necesitamos tu confirmación para enviar el pedido."]);

  errors.forEach(([id, message]) => setError(id, message));
  if (errors.length) {
    const first = qs(`#${errors[0][0]}`);
    first?.focus();
    first?.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  return errors.length === 0;
}

function buildOrder() {
  const state = getState();
  const now = new Date();
  const numero = orderNumber(now);
  const envio = currentDelivery() === "envio";
  const pago = currentPayment();

  return {
    numero,
    codigo: trackingCode(),
    fechaTexto: dateAR(now),
    cliente: {
      nombre: val("fNombre"),
      telefono: val("fTelefono"),
      email: val("fEmail"),
      direccion: envio ? val("fDireccion") : "",
      barrio: envio ? val("fBarrio") : "",
      ciudad: envio ? val("fCiudad") : store.ciudad,
    },
    entrega: {
      modalidad: envio ? "Envío a domicilio" : "Retiro en el local",
      tiempo: envio ? store.envio.tiempo : store.envio.tiempoRetiro,
    },
    pago,
    enlacePago: paymentTarget(pago, numero),
    notas: val("fNotas"),
    items: state.items.map((item) => ({
      nombre: item.name,
      qty: item.qty,
      lineTotal: item.lineTotal,
    })),
    subtotal: state.subtotal,
    envio: state.shipping,
    total: state.total,
  };
}

function submit(event) {
  event.preventDefault();
  if (!validate()) return;

  const order = buildOrder();
  lastMessage = buildMessage(order);
  const link = waLink(lastMessage);

  try {
    localStorage.setItem(
      LAST_ORDER_KEY,
      JSON.stringify({ numero: order.numero, codigo: order.codigo, total: order.total, fecha: order.fechaTexto })
    );
  } catch {
    /* sin storage, el pedido igual se envía */
  }

  qs("#sumPedido").textContent = order.numero;
  qs("#sumCodigo").textContent = order.codigo;
  qs("#sumTotal").textContent = money(order.total);
  qs("#waOpen").href = link;

  qs("#checkoutForm-wrap").hidden = true;
  qs("#checkoutSuccess").hidden = false;
  sheet.scrollTo({ top: 0, behavior: "smooth" });

  cart.clear();
  toast("Pedido generado. Enviá el mensaje para confirmarlo.", "whatsapp");
  window.open(link, "_blank", "noopener");
}

async function copyMessage() {
  if (!lastMessage) return;
  try {
    await navigator.clipboard.writeText(lastMessage);
    toast("Resumen copiado. Pegalo en WhatsApp.", "copy");
  } catch {
    toast("No pudimos copiar. Abrí WhatsApp desde el botón.", "close");
  }
}

export function openCheckout() {
  const state = getState();
  if (state.items.length === 0) {
    toast("Agregá productos para finalizar la compra.", "cart");
    return;
  }
  clearErrors();
  renderSummary();
  qs("#checkoutForm-wrap").hidden = false;
  qs("#checkoutSuccess").hidden = true;
  sheet.scrollTop = 0;
  sheet.classList.add("is-open");
  sheet.setAttribute("aria-hidden", "false");
  lockScroll(true);
  qs("#fNombre").focus({ preventScroll: true });
}

export function closeCheckout() {
  if (!sheet.classList.contains("is-open")) return;
  sheet.classList.remove("is-open");
  sheet.setAttribute("aria-hidden", "true");
  lockScroll(false);
}

export function initCheckout() {
  sheet = qs("#checkoutModal");

  qsa("[data-close-checkout]").forEach((btn) =>
    btn.addEventListener("click", closeCheckout)
  );

  qsa('input[name="entrega"]').forEach((radio) =>
    radio.addEventListener("change", syncDelivery)
  );

  qs("#checkoutForm").addEventListener("submit", submit);

  qsa("#checkoutForm input, #checkoutForm textarea").forEach((input) => {
    input.addEventListener("input", () => {
      if (input.id) setError(input.id, "");
    });
  });

  qs("#copyMsg").addEventListener("click", copyMessage);

  cart.subscribe(() => {
    if (sheet.classList.contains("is-open") && !qs("#checkoutForm-wrap").hidden) {
      renderSummary();
    }
  });

  syncDelivery();
  hydrateIcons(qs("#checkoutSuccess"));

  onEscape(closeCheckout);
}
