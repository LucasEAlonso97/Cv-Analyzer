/**
 * config.js
 * Configuración del envío de informes por email con EmailJS (https://www.emailjs.com).
 *
 * Mientras alguno de estos valores esté vacío (incluida la site key de reCAPTCHA), la sección
 * "Recibí el informe por email" no se muestra.
 *
 * La Public Key de EmailJS y la site key de reCAPTCHA están pensadas para
 * usarse en el navegador: no son secretos. Lo que evita abusos es el
 * reCAPTCHA activado en la plantilla de EmailJS, que rechaza los envíos
 * sin un captcha resuelto (por ejemplo, desde un script).
 */
export const EMAILJS_CONFIG = {
    publicKey: 'L6jCTdUGjxO5pXoEX',   // Account → General → Public Key
    serviceId: 'service_6e9z0lp',   // Email Services → Service ID
    templateId: 'template_2ijn2xt',  // Email Templates → Template ID
    // reCAPTCHA v2 ("No soy un robot"). La site key es pública.
    // La secret key va SOLO en EmailJS: Email Templates → Settings → Enable reCAPTCHA V2.
    recaptchaSiteKey: '6LeM9EUuAAAAAJnSKhHMaaaPTrUSj4yN12sl-up-'
};

export const isEmailEnabled = () =>
    Boolean(EMAILJS_CONFIG.publicKey && EMAILJS_CONFIG.serviceId && EMAILJS_CONFIG.templateId && EMAILJS_CONFIG.recaptchaSiteKey);
