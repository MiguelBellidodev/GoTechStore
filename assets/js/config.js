/**
 * Configuración de la tienda.
 * Todo lo que se cambia de un mes a otro vive acá.
 */
export const store = {
  nombre: "GoTech",
  // Número que recibe los pedidos: código de país + área + número, sin "+" ni espacios.
  whatsapp: "5493517894847",
  whatsappVisible: "+549 3517894847",
  ciudad: "Córdoba",
  horarios: "Lun a Vie 9 a 19 h · Sáb 10 a 14 h",

  envio: {
    costo: 6500,
    gratisDesde: 150000,
    tiempo: "24 a 48 h hábiles",
    tiempoRetiro: "Hoy o mañana, coordinamos horario por WhatsApp",
  },

  pago: {
    // Cambiar por el link real de Mercado Pago de la tienda.
    link: "https://link.mercadopago.com.ar/gotech",
    alias: "gotech.store",
  },
};
