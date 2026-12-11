/** Punto de entrada de la tienda. */
import { hydrateIcons, qs } from "./lib/dom.js";
import { initCatalog } from "./ui/catalog.js";
import { initCartDrawer } from "./ui/cartDrawer.js";
import { initCheckout } from "./ui/checkout.js";

hydrateIcons();

const yearEl = qs("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

initCatalog();
initCartDrawer();
initCheckout();

const header = qs("#header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 6);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
