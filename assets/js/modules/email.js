/**
 * email.js
 * Envío del informe por email usando EmailJS.
 * No se envía el CV: solo el puntaje y el resumen del análisis.
 */
import { EMAILJS_CONFIG, isEmailEnabled } from '../config.js';

let initialized = false;
let captchaWidgetId = null;

export const canSendEmail = () => isEmailEnabled() && typeof window.emailjs !== 'undefined';

const captchaReady = () => typeof window.grecaptcha !== 'undefined' && typeof window.grecaptcha.render === 'function';

/**
 * Dibuja el reCAPTCHA v2 en el contenedor (una sola vez).
 * Si el script de Google todavía no cargó, reintenta en un momento.
 */
const RECAPTCHA_SRC = 'https://www.google.com/recaptcha/api.js?render=explicit&hl=es';

export function renderCaptcha(containerId) {
    if (!canSendEmail()) return;
    if (!captchaReady()) {
        // Se carga recién al mostrar el resultado, no al abrir la página.
        if (!document.querySelector(`script[src="${RECAPTCHA_SRC}"]`)) {
            const s = document.createElement('script');
            s.src = RECAPTCHA_SRC;
            s.async = true;
            document.head.appendChild(s);
        }
        setTimeout(() => renderCaptcha(containerId), 300);
        return;
    }
    if (captchaWidgetId === null) {
        captchaWidgetId = window.grecaptcha.render(containerId, {
            sitekey: EMAILJS_CONFIG.recaptchaSiteKey
        });
    } else {
        window.grecaptcha.reset(captchaWidgetId);
    }
}

export const getCaptchaToken = () =>
    captchaReady() && captchaWidgetId !== null ? window.grecaptcha.getResponse(captchaWidgetId) : '';

export const resetCaptcha = () => {
    if (captchaReady() && captchaWidgetId !== null) window.grecaptcha.reset(captchaWidgetId);
};

/**
 * Arma los parámetros de la plantilla de EmailJS.
 * En la plantilla se usan como {{to_email}}, {{position}}, {{score}}, etc.
 */
export const buildEmailParams = (email, analysis) => ({
    to_email: email,
    position: analysis.positionName,
    score: `${analysis.finalScore}%`,
    skills_score: `${analysis.skillsScore}%`,
    format_score: `${analysis.formatScore}%`,
    met_requirements: analysis.met.map(r => `${r.name} (${r.matched.slice(0, 3).join(', ')})`).join('\n') || 'Ninguno',
    missing_requirements: analysis.missing.map(r => `${r.name} [${r.level}]: ${r.suggestions.join(', ')}`).join('\n') || 'Ninguno',
    soft_skills: analysis.softSkills.join(', ') || 'Ninguna',
    tips: analysis.tips.map(t => `• ${t.title}: ${t.text}`).join('\n')
});

export async function sendReport(email, analysis, captchaToken) {
    if (!canSendEmail()) {
        throw new Error('El envío por email no está disponible.');
    }
    if (!captchaToken) {
        throw new Error('Falta completar el reCAPTCHA.');
    }
    if (!initialized) {
        window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
        initialized = true;
    }
    return window.emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        { ...buildEmailParams(email, analysis), 'g-recaptcha-response': captchaToken }
    );
}
