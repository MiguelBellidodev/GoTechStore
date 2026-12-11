# GoTech Store

E-commerce de tecnología gamer con checkout por WhatsApp. El cliente arma el
carrito, completa sus datos y el pedido se envía como mensaje listo al número de
la tienda, con número de pedido, código de seguimiento y link de pago.

Sitio estático: HTML, CSS y JavaScript (módulos nativos). No necesita build ni
dependencias.

## Ejecutarlo

```sh
npx serve .
# o
python -m http.server 5173
```

Abrir `http://127.0.0.1:5173`. Hace falta un servidor porque el JS usa módulos
ES y `localStorage`.

## Dónde se cambia cada cosa

| Archivo | Contenido |
| --- | --- |
| `assets/js/config.js` | Número de WhatsApp, costo y mínimo de envío gratis, link de Mercado Pago y alias. |
| `assets/js/data/products.js` | Catálogo: nombre, precio, precio anterior, categoría, fotos, stock y especificaciones. |
| `assets/js/lib/whatsapp.js` | Formato exacto del mensaje que recibe la tienda. |
| `assets/css/styles.css` | Diseño, tokens de color y responsive. |

Después de cambiar el catálogo no hay que recompilar nada: recargá la página.

## Flujo de compra

1. Catálogo con búsqueda, filtros por categoría, orden por precio y descuento, y vista rápida.
2. Carrito lateral con cantidades, barra de envío gratis y persistencia en `localStorage`.
3. Checkout con validación de nombre, teléfono, dirección, barrio y ciudad.
4. Al confirmar se genera el pedido (`GT-AAMMDD-XXXX` + código de seguimiento) y se abre WhatsApp con el mensaje completo para el número configurado.
5. Se guarda el último pedido en `localStorage` y queda disponible un botón para copiar el resumen.

## Estructura

```
index.html
assets/
├── css/styles.css
├── img/                  logos, favicon y fotos de productos
└── js/
    ├── app.js            punto de entrada
    ├── config.js         datos de la tienda
    ├── data/products.js  catálogo
    ├── lib/              formato, carrito, mensaje de WhatsApp y helpers de DOM
    └── ui/               catálogo, carrito y checkout
```
