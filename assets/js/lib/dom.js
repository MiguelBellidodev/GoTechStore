/** Helpers de DOM e iconos inline. */

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

const svg = (inner, filled = false) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${
    filled
      ? 'fill="currentColor"'
      : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'
  }>${inner}</svg>`;

const ICONS = {
  cart: svg(
    '<path d="M3 4h2.2l2.3 10.4a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 1.95-1.55L20.5 8H6.2"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>'
  ),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  "arrow-left": svg('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  truck: svg(
    '<path d="M3 7h10v9H3z"/><path d="M13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>'
  ),
  shield: svg('<path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  card: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>'),
  bank: svg('<path d="M4 10h16M6 10V7l6-3 6 3v3"/><path d="M8 13v4M12 13v4M16 13v4M4 19h16"/>'),
  cash: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>'),
  store: svg('<path d="M4 9h16v11H4z"/><path d="M3 9l2-5h14l2 5"/><path d="M9 20v-6h6v6"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7"/>'),
  copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5H6a1 1 0 0 0-1 1v9"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  trash: svg('<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'),
  whatsapp: svg(
    '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.86 9.86 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2m0 18.02c-1.48 0-2.93-.4-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.23 8.23m4.52-6.16c-.25-.13-1.47-.72-1.69-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.96-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.09-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29"/>',
    true
  ),
  box: svg('<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>'),
  spark: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
};

/** Reemplaza cada [data-icon] por su SVG. */
export function hydrateIcons(root = document) {
  qsa("[data-icon]", root).forEach((node) => {
    const name = node.dataset.icon;
    if (ICONS[name] && !node.firstElementChild) node.innerHTML = ICONS[name];
  });
}

export function icon(name) {
  return ICONS[name] || "";
}

/** Toast breve abajo al centro. */
export function toast(message, iconName = "check") {
  const bag = qs("#toasts");
  if (!bag) return;
  const node = document.createElement("div");
  node.className = "toast";
  node.innerHTML = `<span class="ico">${ICONS[iconName] || ""}</span><span></span>`;
  node.lastElementChild.textContent = message;
  bag.appendChild(node);
  setTimeout(() => {
    node.classList.add("is-out");
    setTimeout(() => node.remove(), 320);
  }, 2600);
}

let lockCount = 0;
export function lockScroll(lock) {
  lockCount = Math.max(0, lockCount + (lock ? 1 : -1));
  document.body.classList.toggle("is-locked", lockCount > 0);
}

/** Cierra con Escape. */
export function onEscape(callback) {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") callback(event);
  });
}

export function debounce(fn, wait = 200) {
  let id;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), wait);
  };
}
