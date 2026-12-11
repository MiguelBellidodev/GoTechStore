/** Carrito lateral. */
import { cart, getState } from "../lib/cart.js";
import { money } from "../lib/format.js";
import { store } from "../config.js";
import { qs, hydrateIcons, icon, lockScroll, onEscape } from "../lib/dom.js";
import { openCheckout } from "./checkout.js";

let drawer;
let scrim;
let countEl;
let lastCount = 0;

function emptyMarkup() {
  return `
    <div class="cart-empty">
      <span class="ico" data-icon="box"></span>
      <h3>Tu carrito está vacío</h3>
      <p>Agregá productos y armá tu setup.</p>
    </div>`;
}

function itemMarkup(item) {
  return `
    <article class="cart-item">
      <img src="${item.image}" alt="${item.name}" width="74" height="74" />
      <div>
        <p class="cart-item-name">${item.name}</p>
        <p class="cart-item-price">${money(item.price)} c/u</p>
        <div class="qty">
          <button type="button" data-qty="${item.id}" data-delta="-1" aria-label="Quitar una unidad de ${item.name}">${icon("minus")}</button>
          <span>${item.qty}</span>
          <button type="button" data-qty="${item.id}" data-delta="1" aria-label="Agregar una unidad de ${item.name}">${icon("plus")}</button>
        </div>
      </div>
      <div class="cart-item-side">
        <strong class="cart-item-total">${money(item.lineTotal)}</strong>
        <button class="remove" type="button" data-remove="${item.id}">Quitar</button>
      </div>
    </article>`;
}

export function renderCart() {
  const state = getState();
  const body = qs("#cartItems");
  body.innerHTML = state.items.length ? state.items.map(itemMarkup).join("") : emptyMarkup();
  hydrateIcons(body);

  qs("#cartSubtitle").textContent = state.items.length
    ? `${state.count} ${state.count === 1 ? "producto" : "productos"} en el carrito`
    : "Todavía no agregaste productos.";

  qs("#cartSubtotal").textContent = money(state.subtotal);
  qs("#cartShipping").textContent =
    state.items.length === 0 ? "—" : state.shipping === 0 ? "Gratis" : money(state.shipping);
  qs("#cartTotal").textContent = money(state.total);

  const progress = qs("#shippingProgress");
  const bar = qs("#shippingBar");
  const text = qs("#shippingText");
  if (state.items.length === 0) {
    progress.hidden = true;
  } else {
    progress.hidden = false;
    if (state.delivery === "retiro") {
      progress.classList.add("is-complete");
      text.textContent = "Retiro en el local sin cargo.";
      bar.style.width = "100%";
    } else if (state.freeShipping) {
      progress.classList.add("is-complete");
      text.textContent = "¡Tenés envío gratis!";
      bar.style.width = "100%";
    } else {
      progress.classList.remove("is-complete");
      text.textContent = `Te faltan ${money(state.freeGap)} para el envío gratis.`;
      bar.style.width = `${Math.min(100, (state.subtotal / store.envio.gratisDesde) * 100)}%`;
    }
  }

  qs("#goCheckout").disabled = state.items.length === 0;

  countEl.textContent = state.count;
  if (state.count > lastCount) {
    countEl.classList.remove("is-bump");
    void countEl.offsetWidth;
    countEl.classList.add("is-bump");
  }
  lastCount = state.count;
}

export function openCart() {
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  scrim.classList.add("is-visible");
  lockScroll(true);
  qs("[data-close]", drawer)?.focus();
}

export function closeCart() {
  if (!drawer.classList.contains("is-open")) return;
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  scrim.classList.remove("is-visible");
  lockScroll(false);
}

export function initCartDrawer() {
  drawer = qs("#cartDrawer");
  scrim = qs("#scrim");
  countEl = qs("#cartCount");

  cart.subscribe(renderCart);
  renderCart();

  qs("#openCart").addEventListener("click", openCart);
  qs("[data-close]", drawer).addEventListener("click", closeCart);
  scrim.addEventListener("click", closeCart);

  qs("#cartItems").addEventListener("click", (event) => {
    const qtyBtn = event.target.closest("[data-qty]");
    if (qtyBtn) {
      const id = Number(qtyBtn.dataset.qty);
      const delta = Number(qtyBtn.dataset.delta);
      const current = getState().items.find((item) => item.id === id)?.qty ?? 0;
      cart.setQty(id, current + delta);
      return;
    }
    const removeBtn = event.target.closest("[data-remove]");
    if (removeBtn) cart.remove(Number(removeBtn.dataset.remove));
  });

  qs("#goCheckout").addEventListener("click", () => {
    closeCart();
    openCheckout();
  });

  onEscape(closeCart);
}
