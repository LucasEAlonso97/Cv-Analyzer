// Ejecutar con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, createMatcher, evaluateRequirements } from '../assets/js/modules/analyzer.js';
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
