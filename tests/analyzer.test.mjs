// Ejecutar con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, buildTips, createMatcher, evaluateRequirements } from '../assets/js/modules/analyzer.js';
import { normalizeText } from '../assets/js/utils.js';

const req = (result, name) => result.requirements.find(r => r.name === name);

test('normalizeText quita acentos y símbolos, y protege C#, C++ y .NET', () => {
    assert.equal(normalizeText('Programación en Node.js'), 'programacion en nodejs');
    assert.equal(normalizeText('C# y .NET'), 'csharp y dotnet');
    assert.equal(normalizeText('C++'), 'cplusplus');
});

test('busca por palabra completa: Java no coincide con JavaScript', () => {
    const has = createMatcher('Trabajo con JavaScript y TypeScript');
    assert.equal(has('Java'), false);
    assert.equal(has('JavaScript'), true);
});

test('un framework alcanza: React cumple "Framework frontend" sin Angular ni Vue', () => {
    const has = createMatcher('Desarrollo interfaces con React.');
    const fw = evaluateRequirements(has, 'FRONTEND').find(r => r.name === 'Framework frontend');
    assert.equal(fw.met, true);
    assert.deepEqual(fw.matched, ['React']);
});

test('reconoce términos en español y en inglés', () => {
    const es = analyze('Experiencia en pruebas unitarias y trabajo en equipo', 'FULL_STACK');
    const en = analyze('Experience writing unit tests and strong teamwork', 'FULL_STACK');
    assert.equal(req(es, 'Testing').met, true);
    assert.equal(req(en, 'Testing').met, true);
    assert.ok(es.softSkills.includes('Trabajo en equipo'));
    assert.ok(en.softSkills.includes('Trabajo en equipo'));
});

test('C# cumple el lenguaje de backend sin confundirse con la letra C', () => {
    const conCSharp = analyze('Desarrollador C# con ASP.NET y SQL Server', 'BACKEND');
    const soloC = analyze('Vivo en Capital Federal, C.A.B.A.', 'BACKEND');
    assert.equal(req(conCSharp, 'Lenguaje de backend').met, true);
    assert.equal(req(soloC, 'Lenguaje de backend').met, false);
});

test('un CV full-stack completo puntúa alto y uno vacío puntúa bajo', () => {
    const completo = `
        Lucas Pérez · lucas@mail.com · github.com/lucas
        Experiencia
        2023 - 2025 Full Stack Developer. React, TypeScript, Node.js, NestJS, PostgreSQL, APIs REST,
        JWT, Jest, Git, GitHub Actions, Docker, AWS, Scrum, HTML y CSS. Trabajo en equipo y comunicación.
        Educación
        Licenciatura en Sistemas
        Habilidades
        ${'Desarrollo de productos web de punta a punta con foco en calidad. '.repeat(40)}`;
    const alto = analyze(completo, 'FULL_STACK');
    const bajo = analyze('Hola', 'FULL_STACK');
    assert.ok(alto.finalScore >= 90, `esperaba >= 90 y dio ${alto.finalScore}`);
    assert.equal(alto.missing.length, 0);
    assert.ok(bajo.finalScore < 15, `esperaba < 15 y dio ${bajo.finalScore}`);
});

test('los requisitos clave pesan más que los que suman', () => {
    const soloClave = analyze('JavaScript React Node.js PostgreSQL', 'FULL_STACK');
    const soloSuma = analyze('HTML CI/CD Docker JWT Scrum', 'FULL_STACK');
    assert.ok(soloClave.skillsScore > soloSuma.skillsScore);
});

test('detecta títulos de sección aunque vengan con letras separadas', () => {
    const res = analyze('F O R M A C I Ó N  Ingeniería en Sistemas', 'FULL_STACK');
    assert.equal(res.format.checks.find(c => c.name === 'Sección de educación').ok, true);
});

test('cada puesto del selector tiene requisitos y al menos uno clave', async () => {
    const { readFileSync } = await import('node:fs');
    const { ROLE_REQUIREMENTS } = await import('../assets/js/modules/dictionary.js');
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const keys = [...html.matchAll(/<option value="([A-Z_]+)"/g)].map(m => m[1]);
    assert.equal(keys.length, 43);
    for (const key of keys) {
        const reqs = ROLE_REQUIREMENTS[key];
        assert.ok(reqs && reqs.length >= 5, `${key} sin requisitos`);
        assert.ok(reqs.some(r => r.weight === 3), `${key} sin requisito clave`);
    }
    assert.deepEqual(Object.keys(ROLE_REQUIREMENTS).sort(), [...keys].sort());
});

test('SDET y QA Automation puntúan distinto el mismo CV', () => {
    const cvQa = 'QA Automation. Selenium, Cypress, JavaScript. Casos de prueba, Postman, Jira, Scrum. Git.';
    const cvSdet = 'SDET. Java, Selenium, Playwright. Diseñé el framework de automatización con Page Object, integrado en GitHub Actions con Docker. JUnit, REST Assured, Git.';
    const qa = (cv) => evaluateRequirements(createMatcher(cv), 'QA_AUTOMATION');
    const sdet = (cv) => evaluateRequirements(createMatcher(cv), 'SDET');
    const pct = (reqs) => reqs.filter(r => r.met).reduce((a, r) => a + r.weight, 0) / reqs.reduce((a, r) => a + r.weight, 0);
    assert.ok(pct(sdet(cvSdet)) > pct(sdet(cvQa)));
    assert.ok(pct(qa(cvQa)) > pct(sdet(cvQa)));
});

test('roles nuevos reconocen su vocabulario', () => {
    const met = (cv, role, name) => evaluateRequirements(createMatcher(cv), role).find(r => r.name === name).met;
    assert.ok(met('Integré Mercado Pago y conciliación bancaria', 'FINTECH', 'Dominio financiero'));
    assert.ok(met('Armé tableros en Power BI', 'DATA_ANALYST', 'Herramientas de BI'));
    assert.ok(met('Facilité retrospectivas y dailies', 'SCRUM_MASTER', 'Scrum y ceremonias'));
    assert.ok(met('Mesa de ayuda N1, tickets en GLPI', 'IT_SUPPORT', 'Soporte técnico'));
    assert.ok(!met('Less is more, room for growth', 'SCRUM_MASTER', 'Marcos ágiles'));
});

test('los puestos de ciberseguridad distinguen un perfil SOC de uno ofensivo', () => {
    const pct = (cv, role) => {
        const reqs = evaluateRequirements(createMatcher(cv), role);
        return reqs.filter(r => r.met).reduce((a, r) => a + r.weight, 0) / reqs.reduce((a, r) => a + r.weight, 0);
    };
    const soc = 'Analista SOC N1. Monitoreo 24/7 en Splunk y Microsoft Sentinel, triage de alertas, respuesta a incidentes, análisis de logs con Sysmon, MITRE ATT&CK, firewalls. CompTIA Security+.';
    const pentest = 'Pentester. OWASP Top 10, Burp Suite, Nmap, Metasploit, inyección SQL, XSS, escalada de privilegios en Active Directory con BloodHound. Informes con CVSS. OSCP, Hack The Box.';
    assert.ok(pct(soc, 'SOC_ANALYST') > pct(soc, 'PENTESTER'));
    assert.ok(pct(pentest, 'PENTESTER') > pct(pentest, 'SOC_ANALYST'));
});

test('mencionar "security" no cuenta como la certificación Security+', () => {
    const certs = evaluateRequirements(createMatcher('Trabajé en security y cloud security'), 'SOC_ANALYST')
        .find(r => r.name === 'Certificaciones de SOC');
    assert.equal(certs.met, false);
});

test('Forward Deployed Engineer pide trabajo con clientes además de programar', () => {
    const reqs = (cv) => evaluateRequirements(createMatcher(cv), 'FDE');
    const clave = (cv) => reqs(cv).filter(r => r.weight === 3 && r.met).length;
    const soloDev = 'Desarrollador Python. Desarrollé APIs REST con FastAPI y PostgreSQL. Git, Docker, AWS.';
    const fde = soloDev + ' Lideré implementaciones con clientes enterprise, POCs y demos. Integré LLMs con RAG y agentes.';
    assert.equal(clave(soloDev), 2);
    assert.equal(clave(fde), 3);
    assert.ok(reqs(fde).find(r => r.name === 'IA aplicada (LLMs)').met);
});

test('los puestos de CRM, SAP, IA y gestión reconocen su vocabulario', () => {
    const met = (cv, role, name) => evaluateRequirements(createMatcher(cv), role).find(r => r.name === name).met;
    assert.ok(met('Analista CRM: automatizaciones con Deluge en Zoho CRM', 'CRM', 'Personalización y automatización del CRM'));
    assert.ok(met('Consultor SAP FICO en S/4HANA', 'SAP', 'Módulos de SAP'));
    assert.ok(met('Desarrollos en ABAP OO y Fiori', 'SAP', 'Desarrollo SAP'));
    assert.ok(met('Construí un sistema RAG con pgvector', 'AI_ENGINEER', 'RAG y búsqueda semántica'));
    assert.ok(met('Certificación PMP', 'PROJECT_MANAGER', 'Certificaciones de gestión'));
    // "PM" de la hora o de Product Manager no debe contar como el módulo SAP PM
    assert.ok(!met('Reuniones a las 5 PM con el PM del equipo', 'SAP', 'Módulos de SAP'));
    // "monday" o "primavera" como palabras comunes no cuentan como herramientas
    assert.ok(!met('Entré en primavera, el monday meeting', 'PROJECT_MANAGER', 'Herramientas de gestión'));
});

test('el ranking ordena los puestos y "clientes" suelto no convierte a un dev en FDE', async () => {
    const { rankPositions } = await import('../assets/js/modules/analyzer.js');
    const { SAMPLE_CV } = await import('../assets/js/modules/sample.js');
    const top = rankPositions(SAMPLE_CV, 3);
    assert.equal(top.length, 3);
    assert.equal(top[0].positionKey, 'FULL_STACK');
    assert.ok(top[0].skillsScore >= top[1].skillsScore && top[1].skillsScore >= top[2].skillsScore);
    assert.ok(!top.some(t => t.positionKey === 'FDE'));
    const soc = rankPositions('Analista SOC. Splunk, Microsoft Sentinel, triage de alertas, respuesta a incidentes, análisis de logs, MITRE ATT&CK, firewalls, Windows.', 1);
    assert.equal(soc[0].positionKey, 'SOC_ANALYST');
});

test('detecta los navegadores dentro de apps', async () => {
    const { detectInAppBrowser, chromeIntentUrl } = await import('../assets/js/modules/env.js');
    const linkedinAndroid = 'Mozilla/5.0 (Linux; Android 13; SM-A135M Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36 [LinkedInApp]/9.29.1234';
    const linkedinIOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.29.1234';
    const instagram = 'Mozilla/5.0 (Linux; Android 12; wv) AppleWebKit/537.36 Chrome/119.0 Mobile Safari/537.36 Instagram 312.0.0.0 Android';
    const chromeAndroid = 'Mozilla/5.0 (Linux; Android 13; SM-A135M) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
    const desktop = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
    assert.equal(detectInAppBrowser(linkedinAndroid), 'LinkedIn');
    assert.equal(detectInAppBrowser(linkedinIOS), 'LinkedIn');
    assert.equal(detectInAppBrowser(instagram), 'Instagram');
    assert.equal(detectInAppBrowser(chromeAndroid), null);
    assert.equal(detectInAppBrowser(desktop), null);
    const intent = chromeIntentUrl('https://lucasealonso97.github.io/Cv-Analyzer/?utm=li');
    assert.ok(intent.startsWith('intent://lucasealonso97.github.io/Cv-Analyzer/?utm=li#Intent;scheme=https;package=com.android.chrome;'));
});

test('los puestos de RRHH reconocen su vocabulario y no se cuelan en CVs de desarrollo', async () => {
    const { rankPositions } = await import('../assets/js/modules/analyzer.js');
    const { SAMPLE_CV } = await import('../assets/js/modules/sample.js');
    const recruiter = 'IT Recruiter. Procesos de selección end-to-end de perfiles IT (desarrolladores, QA, DevOps). Sourcing con LinkedIn Recruiter y búsquedas booleanas. Greenhouse. Entrevistas por competencias. Time to hire y time to fill. Trabajo con hiring managers. Onboarding.';
    const hrbp = 'HR Business Partner. Gestión integral de RRHH para 300 colaboradores. Relaciones laborales y convenios colectivos. Evaluación de desempeño, encuesta de clima, eNPS, plan de capacitación. Indicadores de rotación y ausentismo. Workday y Humand.';
    assert.equal(rankPositions(recruiter, 1)[0].positionKey, 'IT_RECRUITER');
    assert.equal(rankPositions(hrbp, 1)[0].positionKey, 'HRBP');
    const devTop = rankPositions(SAMPLE_CV, 5).map(t => t.positionKey);
    assert.ok(!devTop.includes('IT_RECRUITER') && !devTop.includes('HRBP'));
});

test('los consejos para RRHH no hablan de código', () => {
    const cv = 'Recruiter. Reclutamiento y selección de perfiles IT. Entrevistas. Email: ana@ejemplo.com';
    const res = analyze(cv, 'IT_RECRUITER');
    const text = buildTips(res).map(t => t.text).join(' ');
    assert.ok(!/código|stack|tests/i.test(text), text);
});

test('el ranking no sugiere puestos con coincidencias muy bajas', async () => {
    const { rankPositions } = await import('../assets/js/modules/analyzer.js');
    const recruiter = 'IT Recruiter. Procesos de selección de perfiles IT. Sourcing con LinkedIn Recruiter. Greenhouse. Entrevistas por competencias. Time to hire.';
    const top = rankPositions(recruiter, 3, 30);
    assert.deepEqual(top.map(t => t.positionKey), ['IT_RECRUITER']);
    assert.deepEqual(rankPositions('Hola, soy Juan.', 3, 30), []);
});

test('los puestos en tendencia se distinguen de sus vecinos', async () => {
    const { rankPositions } = await import('../assets/js/modules/analyzer.js');
    const top = (cv) => rankPositions(cv, 1)[0].positionKey;
    const pct = (cv, role) => {
        const reqs = evaluateRequirements(createMatcher(cv), role);
        return reqs.filter(r => r.met).reduce((a, r) => a + r.weight, 0) / reqs.reduce((a, r) => a + r.weight, 0);
    };
    const ml = 'ML Engineer. Python, PyTorch, entrenamiento de modelos, feature engineering, XGBoost. MLflow y SageMaker. pandas, NumPy. SQL. Git. Entrenamiento distribuido en GPU.';
    const ai = 'AI Engineer. TypeScript y Python. RAG con pgvector, OpenAI y Claude. Agentes con LangGraph y MCP. Evals con Langfuse. APIs con FastAPI. Git.';
    assert.ok(pct(ml, 'ML_ENGINEER') > pct(ml, 'AI_ENGINEER'));
    assert.ok(pct(ai, 'AI_ENGINEER') > pct(ai, 'ML_ENGINEER'));
    assert.equal(top('Platform Engineer. Construí la plataforma interna con Backstage y golden paths. Kubernetes, Helm, Argo CD, Terraform, GitHub Actions, AWS.'), 'PLATFORM_ENGINEER');
    assert.equal(top('Analytics Engineer. Modelos en dbt sobre Snowflake, SQL avanzado, modelado dimensional, Looker. Git. Tests de calidad de datos.'), 'ANALYTICS_ENGINEER');
    assert.equal(top('Tech Lead de un equipo de 6 devs. Mentoring, reuniones 1:1, entrevistas técnicas. Code reviews, deuda técnica, roadmap técnico, métricas DORA. Node.js, microservicios.'), 'TECH_LEAD');
    assert.equal(top('Solutions Engineer. Preventa técnica: demos, POCs y RFPs para clientes enterprise. Integraciones vía API REST y webhooks, SSO con SAML. AWS. Python.'), 'SOLUTIONS_ENGINEER');
    assert.equal(top('AI Consultant. Consultoría en estrategia de IA y adopción de IA generativa para clientes enterprise. Talleres, business case. Microsoft Copilot, ChatGPT Enterprise, n8n. Gestión del cambio.'), 'AI_CONSULTANT');
    assert.equal(top('Arquitecto de software. System design, patrones de diseño, DDD, CQRS. Microservicios event-driven con Kafka. Alta disponibilidad, escalabilidad. AWS. Java. PostgreSQL. ADRs.'), 'SOFTWARE_ARCHITECT');
});

test('los puestos de videojuegos se reconocen y no se cuelan en otros CVs', async () => {
    const { rankPositions } = await import('../assets/js/modules/analyzer.js');
    const { SAMPLE_CV } = await import('../assets/js/modules/sample.js');
    const top = (cv) => rankPositions(cv, 1)[0].positionKey;
    assert.equal(top('Programador de videojuegos. Unity y C#. Programación de gameplay: mecánicas de juego, IA de enemigos con NavMesh, character controller. Profiler, object pooling. Juegos publicados en Google Play e itch.io. Plastic SCM. Juegos mobile.'), 'GAME_DEV');
    assert.equal(top('QA Tester de videojuegos. Game testing y playtesting, casos de prueba, regresión. Reporte de bugs en Jira con pasos para reproducir. Requisitos de plataforma TRC para PlayStation y Xbox. Pruebas de compatibilidad en dispositivos. Industria de videojuegos.'), 'GAME_QA');
    assert.equal(top('Game Designer. Diseño de mecánicas y systems design, core loop. GDD y documentación de diseño. Level design con blockout. Balanceo y economía del juego. Prototipo jugable en Unity. Portfolio en itch.io.'), 'GAME_DESIGNER');
    assert.equal(top('Technical Artist. Shaders en HLSL y Shader Graph. Unity con URP. VFX Graph y Niagara. Optimización de assets: LODs, draw calls, atlas de texturas. Editor tools y art pipeline. Blender y Houdini.'), 'TECH_ARTIST');
    const devTop = rankPositions(SAMPLE_CV, 5).map(t => t.positionKey);
    assert.ok(!devTop.some(k => ['GAME_DEV', 'GAME_QA', 'GAME_DESIGNER', 'TECH_ARTIST'].includes(k)), devTop.join(','));
});
