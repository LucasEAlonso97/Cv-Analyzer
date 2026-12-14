/**
 * env.js
 * Detección del entorno (navegadores dentro de apps) y carga de scripts bajo demanda.
 */

const IN_APP_PATTERNS = [
    ['LinkedIn', /LinkedInApp/i],
    ['Instagram', /Instagram/i],
    ['Facebook', /FBAN|FBAV|FB_IAB/i],
    ['WhatsApp', /WhatsApp/i],
    ['TikTok', /musical_ly|BytedanceWebview|TikTok/i],
    ['X', /Twitter/i],
    ['Telegram', /Telegram/i]
];

/**
 * Devuelve el nombre de la app si la página está abierta en su navegador interno
 * (por ejemplo, al tocar un link dentro de LinkedIn), o null si es un navegador común.
 */
export function detectInAppBrowser(ua = navigator.userAgent) {
    for (const [name, re] of IN_APP_PATTERNS) {
        if (re.test(ua)) return name;
    }
    // WebView genérico de Android ("; wv)")
    if (/Android/i.test(ua) && /; wv\)/.test(ua)) return 'WebView';
    return null;
}

export const isAndroid = (ua = navigator.userAgent) => /Android/i.test(ua);
export const isIOS = (ua = navigator.userAgent) => /iPhone|iPad|iPod/i.test(ua);

/** Link que en Android abre la misma página en Chrome. */
export function chromeIntentUrl(href = location.href) {
    const url = new URL(href);
    return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=${url.protocol.replace(':', '')};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url.href)};end`;
}

const loading = new Map();

/** Carga un script una sola vez y resuelve cuando está listo. */
export function loadScript(src) {
    if (loading.has(src)) return loading.get(src);
    const p = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => {
            loading.delete(src);
            s.remove();
            reject(new Error(`No se pudo cargar ${src}`));
        };
        document.head.appendChild(s);
    });
    loading.set(src, p);
    return p;
}

// ---------- Detección de recarga al elegir el archivo ----------
// En Android, si el teléfono tiene poca memoria, puede cerrar la pestaña mientras
// está abierto el selector de archivos. Guardamos una marca al abrirlo: si la
// página vuelve a cargar con la marca puesta, es que se cerró en el medio.
const PICKER_KEY = 'cva_picker_abierto';
const PICKER_MAX_AGE = 10 * 60 * 1000;

const safeSession = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* sin storage */ } },
    del: (k) => { try { sessionStorage.removeItem(k); } catch { /* sin storage */ } }
};

export const markPickerOpen = () => safeSession.set(PICKER_KEY, String(Date.now()));
export const clearPickerMark = () => safeSession.del(PICKER_KEY);

/** true si la página se recargó mientras el selector de archivos estaba abierto. */
export function consumePickerReload(now = Date.now()) {
    const raw = safeSession.get(PICKER_KEY);
    safeSession.del(PICKER_KEY);
    const t = Number(raw);
    return Boolean(raw) && Number.isFinite(t) && now - t < PICKER_MAX_AGE;
}
