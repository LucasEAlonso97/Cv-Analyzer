/**
 * config.js
 * Configuración del envío de informes por email con EmailJS (https://www.emailjs.com).
 *
 * Mientras alguno de estos valores esté vacío, la sección
 * "Recibí el informe por email" no se muestra.
 *
 * La Public Key de EmailJS está pensada para usarse en el navegador:
 * no es un secreto. Para evitar abusos, en el panel de EmailJS
 * (Account → Security) limitá los dominios permitidos a tu GitHub Pages.
 */
export const EMAILJS_CONFIG = {
    publicKey: 'L6jCTdUGjxO5pXoEX',   // Account → General → Public Key
    serviceId: 'service_6e9z0lp',   // Email Services → Service ID
    templateId: 'template_2ijn2xt'   // Email Templates → Template ID
};

export const isEmailEnabled = () =>
    Boolean(EMAILJS_CONFIG.publicKey && EMAILJS_CONFIG.serviceId && EMAILJS_CONFIG.templateId);
