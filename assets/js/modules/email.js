/**
 * email.js
 * Envío del informe por email usando EmailJS.
 * No se envía el CV: solo el puntaje y el resumen del análisis.
 */
import { EMAILJS_CONFIG, isEmailEnabled } from '../config.js';

let initialized = false;

export const canSendEmail = () => isEmailEnabled() && typeof window.emailjs !== 'undefined';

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

export async function sendReport(email, analysis) {
    if (!canSendEmail()) {
        throw new Error('El envío por email no está disponible.');
    }
    if (!initialized) {
        window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
        initialized = true;
    }
    return window.emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        buildEmailParams(email, analysis)
    );
}
