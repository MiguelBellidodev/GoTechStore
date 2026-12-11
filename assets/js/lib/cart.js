/** Carrito: estado, persistencia y totales. */
import { getProduct } from "../data/products.js";
import { store } from "../config.js";

const KEY = "gotech.cart.v2";
const MAX_QTY = 20;

let lines = load();
let delivery = "envio";
const listeners = new Set();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((line) => getProduct(line.id) && Number(line.qty) > 0)
      .map((line) => ({
        id: Number(line.id),
        qty: Math.min(MAX_QTY, Math.max(1, Math.round(Number(line.qty)))),
      }));
  } catch {
    return [];
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* modo privado: seguimos sin guardar */
  }
}

function emit() {
  persist();
  const state = getState();
  listeners.forEach((fn) => fn(state));
}

export function getState() {
  const items = lines.map((line) => {
    const product = getProduct(line.id);
    return { ...product, qty: line.qty, lineTotal: product.price * line.qty };
  });
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const freeShipping = subtotal >= store.envio.gratisDesde;
  const shipping =
    delivery === "retiro" || subtotal === 0 ? 0 : freeShipping ? 0 : store.envio.costo;

  return {
    items,
    count,
    subtotal,
    shipping,
    total: subtotal + shipping,
    delivery,
    freeShipping,
    freeGap: Math.max(0, store.envio.gratisDesde - subtotal),
  };
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const cart = {
  getState,
  subscribe,

  add(id, qty = 1) {
    const line = lines.find((item) => item.id === Number(id));
    if (line) {
      line.qty = Math.min(MAX_QTY, line.qty + qty);
    } else {
      lines.push({ id: Number(id), qty: Math.min(MAX_QTY, Math.max(1, qty)) });
    }
    emit();
  },

  setQty(id, qty) {
    const line = lines.find((item) => item.id === Number(id));
    if (!line) return;
    if (qty <= 0) {
      lines = lines.filter((item) => item.id !== line.id);
    } else {
      line.qty = Math.min(MAX_QTY, Math.max(1, Math.round(qty)));
    }
    emit();
  },

  remove(id) {
    lines = lines.filter((item) => item.id !== Number(id));
    emit();
  },

  clear() {
    lines = [];
    emit();
  },

  setDelivery(value) {
    delivery = value === "retiro" ? "retiro" : "envio";
    emit();
  },
};
