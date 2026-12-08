import { KEYWORD_DICTIONARIES, SOFT_SKILLS } from './modules/dictionary.js';
import { canSendEmail, sendReport } from './modules/email.js';
import { formatDate, normalizeText, getScoreColor, escapeHtml, containsKeyword, isValidEmail } from './utils.js';

// 1. CONFIGURACIÓN
const FECHA_LIMITE = new Date('2030-01-01');
const CONTENT_WEIGHT = 0.7;
const FORMAT_WEIGHT = 0.3;
const PDF_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const AI_TERMS = ['IA', 'AI', 'Inteligencia Artificial', 'Artificial Intelligence', 'LLM', 'LLMs', 'Machine Learning', 'ChatGPT', 'Copilot', 'Claude', 'Cursor', 'Prompt Engineering'];
const CLOUD_TERMS = ['AWS', 'Azure', 'GCP', 'Google Cloud', 'Docker', 'Kubernetes', 'Serverless', 'Terraform', 'Vercel'];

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
}

// 3. FLUJO PRINCIPAL
async function analyzeCV() {
    hideError();
    const positionSelect = $('positionSelect');
    const positionKey = positionSelect.value;
    const positionName = positionSelect.options[positionSelect.selectedIndex].text;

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
    } catch (error) {
        console.error('Error en el análisis:', error);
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
    const cleanText = normalizeText(text);
    const keywords = KEYWORD_DICTIONARIES[positionKey] || [];

    const found = keywords.filter(kw => containsKeyword(cleanText, kw));
    const missing = keywords.filter(kw => !found.includes(kw));
    const contentScore = keywords.length ? (found.length / keywords.length) * 100 : 0;

    const foundSoft = SOFT_SKILLS.filter(ss => containsKeyword(cleanText, ss));
    const softScore = SOFT_SKILLS.length ? (foundSoft.length / SOFT_SKILLS.length) * 100 : 0;

    const formatScore = text.length > 800 ? 90 : (text.length > 400 ? 60 : 30);
    const finalScore = Math.round((contentScore * CONTENT_WEIGHT) + (formatScore * FORMAT_WEIGHT));

    const mentionsAI = AI_TERMS.some(t => containsKeyword(cleanText, t));
    const mentionsCloud = CLOUD_TERMS.some(t => containsKeyword(cleanText, t));

    const analysis = {
        positionKey, positionName, finalScore, contentScore, formatScore, softScore,
        found, missing, foundSoft
    };
    analysis.tips = buildTips(analysis, { mentionsAI, mentionsCloud });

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

function buildTips(res, { mentionsAI, mentionsCloud }) {
    const tips = [];

    if (res.finalScore < 60 && res.missing.length) {
        tips.push({
            type: 'warn',
            title: 'Sumá palabras clave del puesto',
            text: `Los ATS buscan términos explícitos. No encontramos: ${res.missing.slice(0, 3).join(', ')}. Si los manejás, nombralos tal cual en tu experiencia o en tu stack.`
        });
    }

    if (!mentionsAI) {
        tips.push({
            type: 'info',
            title: 'Mostrá cómo usás IA',
            text: 'Aunque tu rol no sea de datos, contá qué herramientas de IA usás y para qué: revisar código, generar tests, documentar.'
        });
    }

    if (!mentionsCloud) {
        tips.push({
            type: 'info',
            title: 'Nombrá tu experiencia cloud',
            text: 'No encontramos AWS, Azure, GCP ni contenedores. Si deployaste algo, mencioná dónde y con qué herramientas.'
        });
    }

    if (res.foundSoft.length < 3) {
        tips.push({
            type: 'info',
            title: 'Contá cómo trabajás con otros',
            text: 'Detectamos pocas habilidades blandas. Sumá ejemplos concretos de comunicación, trabajo en equipo o resolución de problemas.'
        });
    }

    if (res.formatScore < 90) {
        tips.push({
            type: 'warn',
            title: 'Desarrollá un poco más',
            text: 'Tu CV tiene poco texto legible. Describí logros con números y el stack de cada experiencia.'
        });
    }

    if (!tips.length || res.finalScore >= 75) {
        tips.unshift({
            type: 'ok',
            title: 'Buen nivel de compatibilidad',
            text: 'Tu CV cubre buena parte de lo que se pide para este puesto. Ajustá cada postulación con las palabras exactas del aviso.'
        });
    }

    return tips;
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
    if (score >= 50) return 'Vas bien, pero hay palabras clave importantes que no aparecen.';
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

    const bars = [
        { label: 'Palabras clave del puesto', value: Math.round(res.contentScore), note: `${res.found.length} de ${res.found.length + res.missing.length} encontradas · pesa 70%` },
        { label: 'Extensión y legibilidad', value: res.formatScore, note: 'Cuánto texto pudo leer el sistema · pesa 30%' },
        { label: 'Habilidades blandas', value: Math.round(res.softScore), note: `${res.foundSoft.length} detectadas · no suma al puntaje, pero los reclutadores las buscan` }
    ];
    $('scoreBreakdown').innerHTML = bars.map(b => `
        <div class="bar-row">
            <div class="bar-top"><span>${escapeHtml(b.label)}</span><span>${b.value}%</span></div>
            <div class="bar"><i data-width="${b.value}"></i></div>
            <span class="bar-note">${escapeHtml(b.note)}</span>
        </div>`).join('');

    $('foundCount').textContent = res.found.length;
    $('missingCount').textContent = res.missing.length;
    $('foundChips').innerHTML = res.found.length
        ? res.found.map(k => `<span class="chip chip-found">${escapeHtml(k)}</span>`).join('')
        : '<span class="chip-empty">Ninguna todavía.</span>';
    $('missingChips').innerHTML = res.missing.length
        ? res.missing.map(k => `<span class="chip chip-missing">${escapeHtml(k)}</span>`).join('')
        : '<span class="chip-empty">¡No te falta ninguna!</span>';

    $('dynamicTips').innerHTML = res.tips.map(t => `
        <div class="tip tip-${t.type}">
            <h4>${escapeHtml(t.title)}</h4>
            <p>${escapeHtml(t.text)}</p>
        </div>`).join('');

    $('emailBlock').hidden = !canSendEmail();
    resetEmailForm();

    // Animación de puntaje y barras
    requestAnimationFrame(() => requestAnimationFrame(() => {
        ring.style.setProperty('--value', res.finalScore);
        document.querySelectorAll('.bar > i').forEach(i => { i.style.width = `${i.dataset.width}%`; });
    }));

    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetAnalyzer() {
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

    const btn = $('btnEmail');
    btn.disabled = true;
    btn.textContent = 'Enviando…';

    try {
        await sendReport(email, lastAnalysis);
        setEmailStatus(`Listo, te enviamos el informe a ${email}. Si no lo ves en unos minutos, revisá spam.`, 'ok');
        btn.textContent = 'Enviado ✓';
    } catch (error) {
        console.error('Error al enviar el email:', error);
        setEmailStatus('No pudimos enviar el informe. Probá de nuevo en un rato.', 'err');
        btn.disabled = false;
        btn.textContent = 'Enviar informe';
    }
}
