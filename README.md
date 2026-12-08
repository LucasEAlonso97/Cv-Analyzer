# CV Analyzer

Herramienta web que analiza qué tan compatible es un CV con los filtros ATS para roles tech. El usuario elige el puesto, sube su CV en PDF o Word y obtiene un puntaje, las palabras clave que tiene y las que le faltan, y consejos concretos para mejorarlo.

**Demo:** https://lucasealonso97.github.io/Cv-Analyzer/

## Características

- **Privado por diseño:** el CV se lee en el navegador con PDF.js y Mammoth. El archivo no se sube a ningún servidor.
- **10 perfiles:** Full-Stack, Frontend, Backend, Data, Cloud, MLOps, QA Automation, QA Manual, Ciberseguridad y Product Manager.
- **Búsqueda por palabra completa:** "Java" no coincide con "JavaScript", y "Accesibilidad (A11y)" coincide con cualquiera de sus variantes.
- **Resultados claros:** puntaje con su desglose, palabras clave encontradas y faltantes, y consejos según lo que falta.
- **Informe por email (opcional):** con EmailJS, sin backend propio. Solo se envía el resumen del análisis, nunca el CV.
- **Responsive y accesible:** funciona en celular, con arrastrar y soltar, y respeta "reducir movimiento".

## Cómo se calcula el puntaje

| Componente | Peso | Qué mide |
|---|---|---|
| Palabras clave del puesto | 70% | Cuántas habilidades técnicas del perfil aparecen en el CV |
| Extensión y legibilidad | 30% | Cuánto texto pudo extraerse del archivo |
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
    utils.js             # normalización, búsqueda de palabras clave, helpers
    modules/
      dictionary.js      # palabras clave por perfil y habilidades blandas
      email.js           # envío del informe con EmailJS
```

## Uso local

```bash
git clone https://github.com/LucasEAlonso97/Cv-Analyzer.git
cd Cv-Analyzer
npx serve .   # o cualquier servidor estático
```

Hace falta un servidor (no alcanza con abrir el archivo) porque el código usa ES Modules.

## Activar el envío por email

La sección "Recibí el informe por email" aparece solo cuando `assets/js/config.js` tiene los tres valores cargados.

1. Creá una cuenta gratis en [EmailJS](https://www.emailjs.com).
2. En **Email Services**, conectá tu casilla (por ejemplo Gmail) y copiá el **Service ID**.
3. En **Email Templates**, creá una plantilla:
   - **To Email:** `{{to_email}}`
   - **Subject:** `Tu análisis de CV: {{score}} para {{position}}`
   - **Content:**
     ```
     Hola,

     Este es el resultado del análisis de tu CV para el puesto de {{position}}.

     Puntaje general: {{score}}
     · Palabras clave del puesto: {{content_score}}
     · Extensión y legibilidad: {{format_score}}
     · Habilidades blandas: {{soft_score}}

     Palabras clave encontradas: {{found_keywords}}
     Palabras clave que faltan: {{missing_keywords}}
     Habilidades blandas detectadas: {{found_soft}}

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
