/** Catálogo: filtros, búsqueda, orden y vista rápida. */
import { products, categories } from "../data/products.js";
import { money } from "../lib/format.js";
import { cart } from "../lib/cart.js";
import { hydrateIcons, qs, toast, icon, lockScroll, onEscape } from "../lib/dom.js";

const state = {
  category: "todos",
  query: "",
  sort: "relevance",
};

let grid;
let chips;
let quickQty = 1;
let quickProduct = null;

const catLabel = (id) => categories.find((c) => c.id === id)?.label ?? id;

function filtered() {
  const term = state.query.trim().toLowerCase();
  const list = products.filter((product) => {
    const inCategory = state.category === "todos" || product.category === state.category;
    const inSearch =
      !term ||
      `${product.name} ${product.description} ${product.specs.join(" ")}`
        .toLowerCase()
        .includes(term);
    return inCategory && inSearch;
  });

  switch (state.sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "discount":
      return list.sort((a, b) => {
        const da = a.listPrice ? 1 - a.price / a.listPrice : 0;
        const db = b.listPrice ? 1 - b.price / b.listPrice : 0;
        return db - da;
      });
    case "name":
      return list.sort((a, b) => a.name.localeCompare(b.name, "es"));
    default:
      return list;
  }
}

function card(product) {
  const off = product.listPrice
    ? Math.round((1 - product.price / product.listPrice) * 100)
    : 0;
  const badge = off
    ? `<span class="product-badge sale">-${off}%</span>`
    : product.badge
      ? `<span class="product-badge">${product.badge}</span>`
      : "";

  return `
    <article class="product">
      <div class="product-media">
        ${badge}
        <img src="${product.image}" alt="${product.name}" loading="lazy" width="400" height="300" />
        <button class="product-quick" type="button" data-quick="${product.id}" aria-label="Ver detalles de ${product.name}">
          <span class="ico" data-icon="search"></span>
        </button>
      </div>
      <div class="product-body">
        <span class="product-cat">${catLabel(product.category)}</span>
        <h3>${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-foot">
          <div>
            ${product.listPrice ? `<span class="price-old">${money(product.listPrice)}</span>` : ""}
            <span class="price">${money(product.price)}</span>
          </div>
          <button class="add-btn" type="button" data-add="${product.id}" aria-label="Agregar ${product.name} al carrito">
            <span class="ico" data-icon="plus"></span>
          </button>
        </div>
      </div>
    </article>`;
}

function render() {
  const list = filtered();
  grid.innerHTML = list.map(card).join("");
  hydrateIcons(grid);
  qs("#emptyState").hidden = list.length > 0;
  grid.hidden = list.length === 0;
}

function renderChips() {
  chips.innerHTML = categories
    .map((category) => {
      const count =
        category.id === "todos"
          ? products.length
          : products.filter((product) => product.category === category.id).length;
      const active = state.category === category.id ? " is-active" : "";
      return `<button class="chip${active}" type="button" role="tab" aria-selected="${!!active}" data-category="${category.id}">
        ${category.label} <small>${count}</small>
      </button>`;
    })
    .join("");
}

function refreshChips() {
  chips.querySelectorAll(".chip").forEach((chip) => {
    const active = chip.dataset.category === state.category;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-selected", String(active));
  });
}

function setCategory(id) {
  state.category = id;
  refreshChips();
  render();
}

/* ---- Vista rápida ---- */
function openQuickView(id) {
  const product = products.find((item) => item.id === Number(id));
  if (!product) return;
  quickProduct = product;
  quickQty = 1;

  const modal = qs("#productModal");
  qs("#productModalCard").innerHTML = `
    <button class="icon-btn qv-close" type="button" data-close-qv aria-label="Cerrar">
      <span class="ico" data-icon="close"></span>
    </button>
    <div class="qv">
      <div class="qv-media"><img src="${product.image}" alt="${product.name}" /></div>
      <div class="qv-body">
        <span class="product-cat">${catLabel(product.category)}</span>
        <h2 id="productModalTitle">${product.name}</h2>
        <p class="qv-desc">${product.description}</p>
        <ul class="qv-attrs">${product.specs.map((spec) => `<li>${spec}</li>`).join("")}</ul>
        <p class="qv-stock">Stock disponible: ${product.stock} unidades</p>
        <div class="qv-price">
          ${product.listPrice ? `<span class="price-old">${money(product.listPrice)}</span>` : ""}
          <span class="price">${money(product.price)}</span>
        </div>
        <div class="qv-actions">
          <div class="qty">
            <button type="button" data-qv-minus aria-label="Quitar uno">${icon("minus")}</button>
            <span data-qv-qty>1</span>
            <button type="button" data-qv-plus aria-label="Agregar uno">${icon("plus")}</button>
          </div>
          <button class="btn btn-primary" type="button" data-qv-add>
            <span class="ico" data-icon="cart"></span>
            Agregar
          </button>
        </div>
      </div>
    </div>`;

  hydrateIcons(qs("#productModalCard"));
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  lockScroll(true);
  qs("[data-close-qv]", modal)?.focus();
}

function closeQuickView() {
  const modal = qs("#productModal");
  if (!modal.classList.contains("is-open")) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  lockScroll(false);
}

/* ---- Init ---- */
export function initCatalog() {
  grid = qs("#productGrid");
  chips = qs("#categories");

  renderChips();
  render();

  chips.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-category]");
    if (chip) setCategory(chip.dataset.category);
  });

  qs("#search").addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });

  qs("#sort").addEventListener("change", (event) => {
    state.sort = event.target.value;
    render();
  });

  qs("#resetFilters").addEventListener("click", () => {
    state.query = "";
    qs("#search").value = "";
    setCategory("todos");
  });

  grid.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    if (add) {
      cart.add(Number(add.dataset.add));
      add.classList.add("is-added");
      add.innerHTML = `<span class="ico">${icon("check")}</span>`;
      setTimeout(() => {
        add.classList.remove("is-added");
        add.innerHTML = `<span class="ico">${icon("plus")}</span>`;
      }, 1100);
      const product = products.find((item) => item.id === Number(add.dataset.add));
      toast(`${product?.name ?? "Producto"} agregado`, "cart");
      return;
    }
    const quick = event.target.closest("[data-quick]");
    if (quick) openQuickView(quick.dataset.quick);
  });

  document.querySelectorAll("[data-cat-link]").forEach((link) => {
    link.addEventListener("click", () => setCategory(link.dataset.catLink));
  });

  const modal = qs("#productModal");
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-close-qv]")) {
      closeQuickView();
      return;
    }
    if (event.target.closest("[data-qv-plus]")) {
      quickQty = Math.min(20, quickQty + 1);
    } else if (event.target.closest("[data-qv-minus]")) {
      quickQty = Math.max(1, quickQty - 1);
    } else if (event.target.closest("[data-qv-add]")) {
      if (quickProduct) {
        cart.add(quickProduct.id, quickQty);
        toast(`${quickQty} × ${quickProduct.name} agregado`, "cart");
        closeQuickView();
      }
      return;
    } else {
      return;
    }
    qs("[data-qv-qty]").textContent = quickQty;
  });

  onEscape(closeQuickView);
}

export const catalog = { setCategory };
