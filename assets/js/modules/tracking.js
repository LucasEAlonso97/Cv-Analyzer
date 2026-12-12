/**
 * tracking.js
 * Eventos de uso para Google Analytics 4.
 *
 * Nunca se envía el contenido del CV, el nombre del archivo ni el email:
 * solo datos anónimos de uso (puesto elegido, rango de puntaje, tipo de archivo).
 * Si GA no cargó (por ejemplo, por un bloqueador), no pasa nada.
 */

export const scoreRange = (score) => {
    if (score >= 75) return 'alto (75-100)';
    if (score >= 50) return 'medio (50-74)';
    return 'bajo (0-49)';
};

export function track(eventName, params = {}) {
    try {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, params);
        }
    } catch {
        // Las estadísticas nunca deben romper la app.
    }
}
