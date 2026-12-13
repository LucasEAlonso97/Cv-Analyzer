import { analyze, buildTips } from './modules/analyzer.js';
import { canSendEmail, sendReport, renderCaptcha, getCaptchaToken, resetCaptcha } from './modules/email.js';
import { track, scoreRange } from './modules/tracking.js';
import { formatDate, getScoreColor, escapeHtml, isValidEmail } from './utils.js';

// 1. CONFIGURACIÓN
const FECHA_LIMITE = new Date('2030-01-01');
const PDF_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const $ = (id) => document.getElementById(id);

let selectedFile = null;
let lastAnalysis = null;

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
    if (typeof pdfjsLib !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER;
    } else {
        console.error('Librería PDF.js no detectada');
    }

    const fileInput = $('cvFile');
    const dropzone = $('dropzone');

    fileInput.addEventListener('change', (e) => setFile(e.target.files[0]));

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
    if (!selectedFile) {
        showError('Elegí tu CV en PDF o Word para analizarlo.');
        return;
    }

    setLoading(true);
    try {
        const text = await readFile(selectedFile);
        if (text.trim().length < 50) {
            throw new Error('No pudimos leer texto en el archivo. Si es un PDF escaneado (una imagen), exportalo de nuevo desde Word o Google Docs.');
        }
        const analysis = processAnalysis(text, positionKey, positionName);
        lastAnalysis = analysis;
        displayResults(analysis);
        track('cv_analizado', {
            puesto: positionName,
            puesto_id: positionKey,
            puntaje: analysis.finalScore,
            rango_puntaje: scoreRange(analysis.finalScore),
            requisitos_cumplidos: analysis.met.length,
            requisitos_faltantes: analysis.missing.length,
            tipo_archivo: fileType(selectedFile)
        });
    } catch (error) {
        console.error('Error en el análisis:', error);
        track('error_analisis', { puesto: positionName, puesto_id: positionKey, tipo_archivo: fileType(selectedFile) });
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
function processAnalysis(text, positionKey, positionName) {
    const analysis = { ...analyze(text, positionKey), positionName };
    analysis.tips = buildTips(analysis);
    saveHistory(analysis);
    return analysis;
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
function readPDF(file) {
    return new Promise((resolve, reject) => {
        if (typeof pdfjsLib === 'undefined') {
            reject(new Error('No se pudo cargar el lector de PDF. Revisá tu conexión y recargá la página.'));
            return;
        }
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

function readDOCX(file) {
    return new Promise((resolve, reject) => {
        if (typeof mammoth === 'undefined') {
            reject(new Error('No se pudo cargar el lector de Word. Revisá tu conexión y recargá la página.'));
            return;
        }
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

    $('emailBlock').hidden = !canSendEmail();
    resetEmailForm();
    renderCaptcha('emailCaptcha');

    // Animación de puntaje y barras
    requestAnimationFrame(() => requestAnimationFrame(() => {
        ring.style.setProperty('--value', res.finalScore);
        document.querySelectorAll('.bar > i').forEach(i => { i.style.width = `${i.dataset.width}%`; });
    }));

    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetAnalyzer() {
    track('analizar_otro');
    $('results').hidden = true;
    $('cvFile').value = '';
    setFile(null);
    lastAnalysis = null;
    $('analyzer').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 7. EMAIL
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
