# CV Analyzer

Herramienta web que analiza qué tan compatible es un CV con los filtros ATS para puestos de tecnología y recursos humanos. El usuario elige el puesto, sube su CV en PDF o Word y obtiene un puntaje, las palabras clave que tiene y las que le faltan, y consejos concretos para mejorarlo.

**Demo:** https://lucasealonso97.github.io/Cv-Analyzer/

## Características

- **Privado por diseño:** el CV se lee en el navegador con PDF.js y Mammoth. El archivo no se sube a ningún servidor.
- **Requisitos agrupados, no listas de palabras:** cada puesto tiene requisitos como "Framework frontend" o "Bases de datos". Se cumplen con cualquiera de sus opciones: si el CV dice React, no hace falta que también diga Angular o Vue.
- **Requisitos con peso:** clave (3), importante (2) y suma (1). Faltar un requisito clave baja más el puntaje.
- **Español e inglés:** reconoce sinónimos en los dos idiomas ("pruebas unitarias" y "unit tests", "trabajo en equipo" y "teamwork").
- **Búsqueda por palabra completa:** "Java" no coincide con "JavaScript", y C#, C++ y .NET se reconocen bien.
- **Estructura para ATS:** revisa contacto, links, secciones, fechas y extensión.
- **43 perfiles:** Full-Stack, Frontend, Backend, Mobile, Fintech, Arquitecto de Software, Tech Lead / Engineering Manager, Forward Deployed Engineer, Solutions Engineer, AI Engineer, Machine Learning Engineer, AI Consultant, Analytics Engineer, Platform Engineer, Data Analyst, Data Scientist, Data Engineer, MLOps, Cloud, DevOps/SRE, Soporte IT, QA Automation, SDET, QA Manual, Product Manager, Product Owner, Project Manager, Analista Funcional, UX/UI, Scrum Master, Analista CRM, Consultor SAP y cinco de ciberseguridad: Analista SOC, Pentester, AppSec/DevSecOps, Cloud Security y GRC/Compliance. Cuatro de videojuegos: Programador (Unity / Unreal), QA Tester, Game Designer y Technical Artist. Además, dos de Recursos Humanos: IT Recruiter / Talent Acquisition y Generalista de RRHH / HRBP.
- **QA Automation y SDET por separado:** el SDET pesa más la programación, el diseño del framework de testing y la integración en CI/CD; el QA Automation, el uso de herramientas y el diseño de casos.
- **Informe por email (opcional):** con EmailJS, sin backend propio. Solo se envía el resumen del análisis, nunca el CV.
- **¿Para qué puesto sos más compatible?:** el CV se compara con todos los puestos y se muestran los 3 donde mejor encaja; con un clic se ve el análisis de cada uno sin volver a subirlo.
- **Compartir el resultado:** botón para LinkedIn (texto listo para publicar) e imagen descargable con el puntaje y el puesto. No se comparte nada del CV.
- **CV de ejemplo:** se puede probar la herramienta sin subir nada, con un CV ficticio.
- **Informe en PDF:** se descarga con el diálogo de impresión del navegador, sin enviar datos a ningún lado.
- **Pensado para el celular:** se puede pegar el texto del CV en lugar de subir el archivo. Si la página se abre dentro de LinkedIn, Instagram u otra app, avisa y ofrece abrirla en Chrome. Si el teléfono cierra la pestaña mientras se elige el archivo (pasa en Android con poca memoria), al volver lo detecta y propone pegar el texto. Los lectores de PDF y Word y el reCAPTCHA se cargan recién cuando hacen falta.
- **Estadísticas anónimas:** Google Analytics 4 registra visitas y eventos de uso (`cv_analizado` con puesto, `origen` (archivo, texto o sugerido), `navegador` (normal o app como LinkedIn), `puesto_id` (identificador fijo, no cambia si se renombra el puesto) y rango de puntaje, `informe_enviado`, `error_analisis`, `navegador_en_app`, `recarga_al_elegir_archivo`). Nunca el contenido del CV, el nombre del archivo ni el email.
- **Testeado:** la lógica del análisis está separada del DOM y tiene tests con `node:test`.

## Cómo se calcula el puntaje

| Componente | Peso | Qué mide |
|---|---|---|
| Requisitos del puesto | 75% | Peso de los requisitos cumplidos sobre el total (clave = 3, importante = 2, suma = 1) |
| Estructura para ATS | 25% | Email, links, secciones de experiencia, educación y habilidades, fechas y extensión |
| Habilidades blandas | — | Se muestran como referencia, no suman al puntaje |

## Tecnologías

- JavaScript (ES Modules), sin frameworks ni build
- PDF.js y Mammoth.js para leer PDF y Word
- EmailJS para el envío opcional del informe
- CSS con variables, Grid y Flexbox

## Estructura

```
index.html
assets/
  css/style.css
  js/
    main.js              # flujo principal, lectura de archivos y renderizado
    config.js            # configuración de EmailJS
    utils.js             # normalización de texto y helpers
    modules/
      analyzer.js        # lógica del análisis (sin DOM)
      dictionary.js      # requisitos por perfil y habilidades blandas
      email.js           # envío del informe con EmailJS
      tracking.js        # eventos anónimos para Google Analytics 4
tests/
  analyzer.test.mjs      # npm test
```

## Uso local

```bash
git clone https://github.com/LucasEAlonso97/Cv-Analyzer.git
cd Cv-Analyzer
npx serve .   # o cualquier servidor estático
npm test      # corre los tests del análisis (Node 18+)
```

Hace falta un servidor (no alcanza con abrir el archivo) porque el código usa ES Modules.

## Activar el envío por email

> **Seguridad:** las claves de EmailJS quedan visibles en el navegador (es inevitable en un sitio estático). Lo que impide que alguien use tu plantilla para mandar mails desde tu cuenta es el **reCAPTCHA v2** activado en la plantilla: EmailJS rechaza los envíos sin un captcha resuelto. Usá además una casilla de Gmail dedicada al proyecto, no la personal.

La sección "Recibí el informe por email" aparece solo cuando `assets/js/config.js` tiene los cuatro valores cargados (incluida la site key de reCAPTCHA).

1. Creá una cuenta gratis en [EmailJS](https://www.emailjs.com).
2. En **Email Services**, conectá tu casilla (por ejemplo Gmail) y copiá el **Service ID**.
3. En **Email Templates**, creá una plantilla:
   - **To Email:** `{{to_email}}`
   - **Subject:** un texto fijo, por ejemplo `Tu informe de CV Analyzer`. No uses variables en el asunto: llegan desde el navegador y cualquiera podría cambiarlas.
   - **Content:**
     ```
     Hola,

     Este es el resultado del análisis de tu CV para el puesto de {{position}}.

     Puntaje general: {{score}}
     · Requisitos del puesto: {{skills_score}}
     · Estructura para ATS: {{format_score}}

     Requisitos que cumplís:
     {{met_requirements}}

     Requisitos que faltan:
     {{missing_requirements}}

     Habilidades blandas detectadas: {{soft_skills}}

     Qué mejorar:
     {{tips}}

     CV Analyzer · https://lucasealonso97.github.io/Cv-Analyzer/
     ```
   Copiá el **Template ID**.
4. En **Account → General**, copiá la **Public Key**.
5. Pegá los tres valores en `assets/js/config.js`.
6. En **Account → Security**, limitá los dominios permitidos a `lucasealonso97.github.io` para que nadie más use tu cuenta.

La Public Key está pensada para usarse en el navegador, así que no es un secreto.

---

Desarrollado por [Lucas Ezequiel Alonso](https://lucas-alonso-portfolio.vercel.app)
