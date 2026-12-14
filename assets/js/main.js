import { analyze, buildTips, rankPositions } from './modules/analyzer.js';
import { SAMPLE_CV } from './modules/sample.js';
import { buildShareText, linkedinShareUrl, drawShareCard, canvasToBlob, downloadBlob } from './modules/share.js';
import { canSendEmail, sendReport, renderCaptcha, getCaptchaToken, resetCaptcha } from './modules/email.js';
import { track, scoreRange } from './modules/tracking.js';
import { detectInAppBrowser, isAndroid, isIOS, chromeIntentUrl, loadScript, markPickerOpen, clearPickerMark, consumePickerReload } from './modules/env.js';
import { formatDate, getScoreColor, escapeHtml, isValidEmail } from './utils.js';

// 1. CONFIGURACIÓN
const FECHA_LIMITE = new Date('2030-01-01');
const PDF_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js';
const PDF_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
const DOCX_LIB = 'https://unpkg.com/mammoth@1.4.15/mammoth.browser.min.js';
const MIN_TEXT = 50;
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const $ = (id) => document.getElementById(id);

let selectedFile = null;
let lastAnalysis = null;
let lastText = '';        // solo en memoria, para comparar contra otros puestos
let isSample = false;
let inputMode = 'file';   // 'file' | 'text'
const inAppBrowser = detectInAppBrowser();

/** Nombre visible de cada puesto, tomado del selector. */
const positionLabel = (key) => {
    const opt = document.querySelector(`#positionSelect option[value="${key}"]`);
    return opt ? opt.textContent : key;
};

// 2. INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', () => {
    if (new Date() > FECHA_LIMITE) {
        document.body.innerHTML = `
            <main class="container" style="min-height:100vh;display:grid;place-items:center;text-align:center">
                <div class="card"><h1 style="font-size:32px">Fin del periodo de prueba</h1>
                <p class="muted">Contactá al desarrollador para reactivar el servicio.</p></div>
            </main>`;
        return;
    }
    initApp();
});

function initApp() {
    const fileInput = $('cvFile');
    const dropzone = $('dropzone');

    // Si el teléfono cierra la pestaña mientras el selector está abierto, al volver
    // la página se recarga con esta marca puesta (ver env.js).
    fileInput.addEventListener('click', markPickerOpen);
    fileInput.addEventListener('cancel', clearPickerMark);
    fileInput.addEventListener('change', (e) => {
        clearPickerMark();
        setFile(e.target.files[0]);
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') setTimeout(clearPickerMark, 2000);
    });

    $('modeFile').addEventListener('click', () => setInputMode('file'));
    $('modeText').addEventListener('click', () => setInputMode('text'));
    $('appNotice').addEventListener('click', (e) => {
        if (e.target.closest('[data-action="paste"]')) setInputMode('text', true);
        if (e.target.closest('[data-action="chrome"]')) track('abrir_en_chrome', { navegador: inAppBrowser || 'normal' });
    });

    ['dragenter', 'dragover'].forEach(evt => dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('is-over');
    }));
    ['dragleave', 'drop'].forEach(evt => dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-over');
    }));
    dropzone.addEventListener('drop', (e) => setFile(e.dataTransfer.files[0]));

    $('btnAnalizar').addEventListener('click', analyzeCV);
    $('btnReset').addEventListener('click', resetAnalyzer);
    $('emailForm').addEventListener('submit', handleEmailSubmit);
    $('btnSample').addEventListener('click', analyzeSample);
    $('btnUploadOwn').addEventListener('click', resetAnalyzer);
    $('btnPdf').addEventListener('click', downloadPdf);
    $('btnShareLinkedin').addEventListener('click', shareOnLinkedin);
    $('btnShareImage').addEventListener('click', downloadShareImage);
    $('matchList').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-position]');
        if (btn) switchPosition(btn.dataset.position);
    });

    setupMobileHelp();
}

/** Avisos para el celular: navegador dentro de una app o pestaña recargada al elegir el archivo. */
function setupMobileHelp() {
    const notice = $('appNotice');
    const pasteBtn = '<button type="button" class="btn btn-ghost btn-sm" data-action="paste">Pegar el texto</button>';

    if (consumePickerReload()) {
        notice.innerHTML = `<p><strong>Parece que tu teléfono cerró la página mientras elegías el archivo</strong> (pasa cuando tiene poca memoria libre). Pegá el texto de tu CV y lo analizamos igual.</p>`;
        notice.hidden = false;
        setInputMode('text');
        requestAnimationFrame(() => $('analyzer').scrollIntoView({ block: 'start' }));
        track('recarga_al_elegir_archivo', { navegador: inAppBrowser || 'normal' });
        return;
    }

    if (!inAppBrowser) return;
    track('navegador_en_app', { navegador: inAppBrowser });

    const appName = inAppBrowser === 'WebView' ? 'una app' : inAppBrowser;
    let actions = pasteBtn;
    let how = '';
    if (isAndroid()) {
        actions = `<a class="btn btn-primary btn-sm" href="${escapeHtml(chromeIntentUrl())}" data-action="chrome">Abrir en Chrome</a>` + pasteBtn;
    } else if (isIOS()) {
        how = ' Tocá <strong>···</strong> y elegí <strong>"Abrir en el navegador"</strong>, o';
    }
    notice.innerHTML = `
        <p>Estás en el navegador de ${escapeHtml(appName)}. Ahí subir archivos a veces falla en el celular.${how || ' Para evitarlo, abrilo en Chrome o'} pegá el texto de tu CV.</p>
        <div class="notice-actions">${actions}</div>`;
    notice.hidden = false;
}

function setInputMode(mode, focus = false) {
    inputMode = mode;
    const isText = mode === 'text';
    $('modeFile').setAttribute('aria-selected', String(!isText));
    $('modeText').setAttribute('aria-selected', String(isText));
    $('dropzone').hidden = isText;
    $('pasteBox').hidden = !isText;
    hideError();
    if (isText && focus) $('cvText').focus();
}

function setFile(file) {
    hideError();
    selectedFile = file || null;
    const display = $('fileNameDisplay');
    const dropzone = $('dropzone');

    if (!selectedFile) {
        display.innerHTML = '<strong>Arrastrá tu CV acá</strong> o hacé clic para elegirlo';
        dropzone.classList.remove('has-file');
        return;
    }
    display.innerHTML = `<strong>${escapeHtml(selectedFile.name)}</strong> · listo para analizar`;
    dropzone.classList.add('has-file');
    track('cv_seleccionado', { tipo_archivo: fileType(selectedFile) });
}

const fileType = (file) => (file.name.split('.').pop() || 'otro').toLowerCase();

// 3. FLUJO PRINCIPAL
async function analyzeCV() {
    hideError();
    const positionSelect = $('positionSelect');
    const positionKey = positionSelect.value;
    const positionName = positionKey ? positionSelect.options[positionSelect.selectedIndex].text : '';

    if (!positionKey) {
        showError('Elegí el puesto al que apuntás para analizar tu CV.');
        positionSelect.focus();
        return;
    }
    const fromText = inputMode === 'text';
    const pasted = $('cvText').value;
    if (fromText && pasted.trim().length < MIN_TEXT) {
        showError('Pegá el texto completo de tu CV para analizarlo.');
        $('cvText').focus();
        return;
    }
    if (!fromText && !selectedFile) {
        showError('Elegí tu CV en PDF o Word para analizarlo, o tocá "Pegar texto".');
        return;
    }
    const sourceType = fromText ? 'texto' : fileType(selectedFile);

    setLoading(true);
    try {
        const text = fromText ? pasted : await readFile(selectedFile);
        if (text.trim().length < MIN_TEXT) {
            throw new Error('No pudimos leer texto en el archivo. Si es un PDF escaneado (una imagen), exportalo de nuevo desde Word o Google Docs, o tocá "Pegar texto".');
        }
        isSample = false;
        lastText = text;
        const analysis = runAnalysis(positionKey);
        track('cv_analizado', {
            puesto: positionName,
            puesto_id: positionKey,
            origen: fromText ? 'texto' : 'archivo',
            navegador: inAppBrowser || 'normal',
            puntaje: analysis.finalScore,
            rango_puntaje: scoreRange(analysis.finalScore),
            requisitos_cumplidos: analysis.met.length,
            requisitos_faltantes: analysis.missing.length,
            mejor_puesto_id: analysis.ranking[0]?.positionKey,
            tipo_archivo: sourceType
        });
    } catch (error) {
        console.error('Error en el análisis:', error);
        track('error_analisis', { puesto: positionName, puesto_id: positionKey, tipo_archivo: sourceType, navegador: inAppBrowser || 'normal' });
        showError(error.message || 'Hubo un error al procesar el archivo.');
    } finally {
        setLoading(false);
    }
}

function readFile(file) {
    const name = file.name.toLowerCase();
    if (file.type === 'application/pdf' || name.endsWith('.pdf')) return readPDF(file);
    if (file.type === DOCX_TYPE || name.endsWith('.docx')) return readDOCX(file);
    return Promise.reject(new Error('Formato no soportado. Subí un archivo PDF o DOCX.'));
}

// 4. PROCESAMIENTO
/** Analiza lastText para un puesto, muestra el resultado y lo devuelve. */
function runAnalysis(positionKey) {
    const analysis = { ...analyze(lastText, positionKey), positionName: positionLabel(positionKey) };
    analysis.tips = buildTips(analysis);
    // Solo se sugieren puestos con al menos 30% de los requisitos: menos que eso confunde.
    analysis.ranking = rankPositions(lastText, 3, 30);
    if (!isSample) saveHistory(analysis);
    lastAnalysis = analysis;
    displayResults(analysis);
    return analysis;
}

/** Muestra el resultado de un CV ficticio, sin subir nada. */
function analyzeSample() {
    hideError();
    const select = $('positionSelect');
    if (!select.value) select.value = 'FULL_STACK';
    isSample = true;
    lastText = SAMPLE_CV;
    const analysis = runAnalysis(select.value);
    track('cv_ejemplo_analizado', { puesto_id: analysis.positionKey, puntaje: analysis.finalScore });
}

/** Cambia el análisis a otro puesto sugerido, sin volver a subir el CV. */
function switchPosition(positionKey) {
    if (!lastText) return;
    $('positionSelect').value = positionKey;
    const analysis = runAnalysis(positionKey);
    if (isSample) {
        track('cv_ejemplo_analizado', { puesto_id: positionKey, puntaje: analysis.finalScore });
        return;
    }
    track('cv_analizado', {
        puesto: analysis.positionName,
        puesto_id: positionKey,
        origen: 'sugerido',
        puntaje: analysis.finalScore,
        rango_puntaje: scoreRange(analysis.finalScore),
        requisitos_cumplidos: analysis.met.length,
        requisitos_faltantes: analysis.missing.length
    });
}

function saveHistory({ positionKey, finalScore }) {
    try {
        const history = JSON.parse(localStorage.getItem('cv_analysis_history') || '[]');
        history.push({ date: formatDate(new Date()), position: positionKey, score: finalScore });
        localStorage.setItem('cv_analysis_history', JSON.stringify(history.slice(-20)));
    } catch (e) {
        // Sin acceso a localStorage (modo privado, por ejemplo): no es crítico.
    }
}

// 5. EXTRACCIÓN DE TEXTO
async function readPDF(file) {
    try {
        await loadScript(PDF_LIB);
        pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER;
    } catch {
        throw new Error('No se pudo cargar el lector de PDF. Revisá tu conexión y volvé a intentar, o tocá "Pegar texto".');
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async function () {
            try {
                const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(this.result) }).promise;
                let fullText = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();
                    fullText += content.items.map(item => item.str).join(' ') + '\n';
                }
                resolve(fullText);
            } catch (e) {
                reject(new Error('No se pudo leer el PDF.'));
            }
        };
        reader.onerror = () => reject(new Error('No se pudo abrir el archivo.'));
        reader.readAsArrayBuffer(file);
    });
}

async function readDOCX(file) {
    try {
        await loadScript(DOCX_LIB);
    } catch {
        throw new Error('No se pudo cargar el lector de Word. Revisá tu conexión y volvé a intentar, o tocá "Pegar texto".');
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            mammoth.extractRawText({ arrayBuffer: e.target.result })
                .then(res => resolve(res.value))
                .catch(() => reject(new Error('No se pudo leer el archivo de Word.')));
        };
        reader.onerror = () => reject(new Error('No se pudo abrir el archivo.'));
        reader.readAsArrayBuffer(file);
    });
}

// 6. INTERFAZ
function setLoading(isLoading) {
    const btn = $('btnAnalizar');
    btn.disabled = isLoading;
    btn.innerHTML = isLoading ? '<span class="spinner" aria-hidden="true"></span>Analizando…' : 'Analizar CV';
}

function showError(message) {
    const el = $('errorMsg');
    el.textContent = message;
    el.hidden = false;
}

function hideError() {
    $('errorMsg').hidden = true;
}

function summaryFor(score) {
    if (score >= 75) return 'Tu CV tiene buenas chances de pasar el primer filtro para este puesto.';
    if (score >= 50) return 'Vas bien, pero falta algún requisito importante o mejorar la estructura.';
    return 'Es probable que un ATS lo descarte. Mirá abajo qué sumar.';
}

function displayResults(res) {
    const section = $('results');
    section.hidden = false;

    const color = getScoreColor(res.finalScore);
    const ring = $('scoreRing');
    ring.style.setProperty('--ring-color', color);
    ring.style.setProperty('--value', 0);
    $('scoreValue').textContent = res.finalScore;
    $('resultPosition').textContent = res.positionName;
    $('scoreTitle').textContent = res.finalScore >= 75 ? 'Alta compatibilidad' : res.finalScore >= 50 ? 'Compatibilidad media' : 'Compatibilidad baja';
    $('scoreSummary').textContent = summaryFor(res.finalScore);

    const metWeight = res.met.reduce((sum, r) => sum + r.weight, 0);
    const totalWeight = res.requirements.reduce((sum, r) => sum + r.weight, 0);
    const bars = [
        { label: 'Requisitos del puesto', value: res.skillsScore, note: `${res.met.length} de ${res.requirements.length} cumplidos · los clave pesan más · 75% del puntaje` },
        { label: 'Estructura para ATS', value: res.formatScore, note: 'Contacto, secciones, fechas y extensión · 25% del puntaje' }
    ];
    $('scoreBreakdown').innerHTML = bars.map(b => `
        <div class="bar-row">
            <div class="bar-top"><span>${escapeHtml(b.label)}</span><span>${b.value}%</span></div>
            <div class="bar"><i data-width="${b.value}"></i></div>
            <span class="bar-note">${escapeHtml(b.note)}</span>
        </div>`).join('');

    $('reqSummary').textContent = `${res.met.length} de ${res.requirements.length} cumplidos (${metWeight} de ${totalWeight} puntos)`;
    const ordered = [...res.requirements].sort((a, b) => (a.met - b.met) || (b.weight - a.weight));
    $('reqList').innerHTML = ordered.map(r => `
        <li class="req ${r.met ? 'is-met' : 'is-missing'}">
            <span class="req-icon" aria-hidden="true">${r.met ? '✓' : '–'}</span>
            <span class="req-name">${escapeHtml(r.name)}<span class="sr-only">${r.met ? ': cumplido' : ': falta'}</span></span>
            <span class="level level-${r.weight}">${escapeHtml(r.level)}</span>
            <span class="req-detail">${r.met
                ? `Encontrado: <strong>${r.matched.slice(0, 4).map(escapeHtml).join(', ')}</strong>`
                : `Podés sumar cualquiera de: ${r.suggestions.map(escapeHtml).join(', ')}`}</span>
        </li>`).join('');

    $('formatList').innerHTML = res.format.checks.map(c => {
        const state = c.ok ? 'ok' : c.partial ? 'half' : 'no';
        const icon = c.ok ? '✓' : c.partial ? '~' : '✗';
        return `<li class="${state}"><span class="ci" aria-hidden="true">${icon}</span>${escapeHtml(c.name)}</li>`;
    }).join('');

    $('softCount').textContent = res.softSkills.length;
    $('softChips').innerHTML = res.softSkills.length
        ? res.softSkills.map(s => `<span class="chip">${escapeHtml(s)}</span>`).join('')
        : '<span class="chip-empty">No detectamos ninguna escrita.</span>';

    $('dynamicTips').innerHTML = res.tips.map(t => `
        <div class="tip tip-${t.type}">
            <h4>${escapeHtml(t.title)}</h4>
            <p>${escapeHtml(t.text)}</p>
        </div>`).join('');

    $('sampleBanner').hidden = !isSample;
    renderRanking(res);
    $('shareBlock').hidden = isSample;
    $('shareHint').hidden = true;

    $('emailBlock').hidden = isSample || !canSendEmail();
    resetEmailForm();
    renderCaptcha('emailCaptcha');

    // Animación de puntaje y barras
    requestAnimationFrame(() => requestAnimationFrame(() => {
        ring.style.setProperty('--value', res.finalScore);
        document.querySelectorAll('.bar > i').forEach(i => { i.style.width = `${i.dataset.width}%`; });
    }));

    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderRanking(res) {
    const list = res.ranking || [];
    $('matchBlock').hidden = list.length === 0;
    const total = document.querySelectorAll('#positionSelect option[value]:not([value=""])').length;
    const onlyCurrent = list.length === 1 && list[0].positionKey === res.positionKey;
    $('matchNote').textContent = onlyCurrent
        ? `De los ${total} puestos, es el único donde ${isSample ? 'el CV' : 'tu CV'} cubre al menos el 30% de los requisitos`
        : `Comparamos ${isSample ? 'el CV' : 'tu CV'} con los ${total} puestos`;
    $('matchList').innerHTML = list.map((m, i) => {
        const current = m.positionKey === res.positionKey;
        return `
        <li class="match ${current ? 'is-current' : ''}">
            <span class="match-pos" aria-hidden="true">${i + 1}</span>
            <span class="match-name">${escapeHtml(positionLabel(m.positionKey))}</span>
            <span class="match-score">${m.skillsScore}% de requisitos</span>
            ${current
                ? '<span class="match-tag">Estás viendo este</span>'
                : `<button type="button" class="btn btn-ghost btn-sm" data-position="${escapeHtml(m.positionKey)}">Ver análisis</button>`}
        </li>`;
    }).join('');
}

function resetAnalyzer() {
    track('analizar_otro');
    $('results').hidden = true;
    $('cvFile').value = '';
    setFile(null);
    lastAnalysis = null;
    lastText = '';
    isSample = false;
    $('analyzer').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 7. COMPARTIR Y DESCARGAR
async function shareOnLinkedin() {
    if (!lastAnalysis || isSample) return;
    const text = buildShareText(lastAnalysis.finalScore, lastAnalysis.positionName);
    // LinkedIn a veces ignora el texto precargado: lo copiamos por las dudas.
    try {
        await navigator.clipboard.writeText(text);
        $('shareHint').hidden = false;
    } catch { /* sin portapapeles, igual abrimos LinkedIn */ }
    window.open(linkedinShareUrl(text), '_blank', 'noopener');
    track('resultado_compartido', { canal: 'linkedin', puesto_id: lastAnalysis.positionKey, rango_puntaje: scoreRange(lastAnalysis.finalScore) });
}

async function downloadShareImage() {
    if (!lastAnalysis || isSample) return;
    const { finalScore, positionName, positionKey } = lastAnalysis;
    const blob = await canvasToBlob(await drawShareCard(finalScore, positionName));
    const filename = `cv-analyzer-${positionKey.toLowerCase()}-${finalScore}.png`;
    const file = new File([blob], filename, { type: 'image/png' });
    // En el celular, abrimos el menú de compartir del sistema; en la compu, se descarga.
    if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
        try {
            await navigator.share({ files: [file], text: buildShareText(finalScore, positionName) });
            track('resultado_compartido', { canal: 'nativo', puesto_id: positionKey, rango_puntaje: scoreRange(finalScore) });
            return;
        } catch { /* cancelado: seguimos con la descarga */ }
    }
    downloadBlob(blob, filename);
    track('resultado_compartido', { canal: 'imagen', puesto_id: positionKey, rango_puntaje: scoreRange(finalScore) });
}

function downloadPdf() {
    if (!lastAnalysis) return;
    const original = document.title;
    // El título del documento es el nombre que sugiere el navegador para el PDF.
    document.title = `Informe CV Analyzer - ${lastAnalysis.positionName}`;
    track('informe_descargado', { puesto_id: lastAnalysis.positionKey, ejemplo: isSample });
    window.print();
    setTimeout(() => { document.title = original; }, 500);
}

// 8. EMAIL
function resetEmailForm() {
    $('userEmail').value = '';
    $('btnEmail').disabled = false;
    $('btnEmail').textContent = 'Enviar informe';
    $('emailStatus').hidden = true;
}

function setEmailStatus(message, type) {
    const el = $('emailStatus');
    el.textContent = message;
    el.className = `status ${type}`;
    el.hidden = false;
}

async function handleEmailSubmit(e) {
    e.preventDefault();
    if (!lastAnalysis) return;

    const email = $('userEmail').value.trim();
    if (!isValidEmail(email)) {
        setEmailStatus('Revisá el email: parece que no es válido.', 'err');
        return;
    }

    const captchaToken = getCaptchaToken();
    if (!captchaToken) {
        setEmailStatus('Marcá la casilla "No soy un robot" para enviar el informe.', 'err');
        return;
    }

    const btn = $('btnEmail');
    btn.disabled = true;
    btn.textContent = 'Enviando…';

    try {
        await sendReport(email, lastAnalysis, captchaToken);
        track('informe_enviado', { puesto: lastAnalysis.positionName, puesto_id: lastAnalysis.positionKey, rango_puntaje: scoreRange(lastAnalysis.finalScore) });
        setEmailStatus(`Listo, te enviamos el informe a ${email}. Si no lo ves en unos minutos, revisá spam.`, 'ok');
        btn.textContent = 'Enviado ✓';
    } catch (error) {
        console.error('Error al enviar el email:', error);
        track('error_informe');
        setEmailStatus('No pudimos enviar el informe. Probá de nuevo en un rato.', 'err');
        btn.disabled = false;
        btn.textContent = 'Enviar informe';
        resetCaptcha();
    }
}
