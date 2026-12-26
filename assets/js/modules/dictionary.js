/**
 * dictionary.js
 * Requisitos por perfil, agrupados.
 *
 * Cada requisito es un GRUPO de alternativas: con que el CV mencione
 * cualquiera de los términos, el requisito se cumple. Así, un CV que dice
 * "React" cumple "Framework frontend" aunque no diga "Angular" ni "Vue".
 *
 * Peso: 3 = clave, 2 = importante, 1 = suma.
 * Los términos se comparan normalizados (sin acentos, mayúsculas ni símbolos)
 * y por palabra completa, en español y en inglés.
 */

export const LEVELS = {
    3: 'Clave',
    2: 'Importante',
    1: 'Suma'
};

// ---------- Grupos reutilizables ----------
const G = {
    jsTs: { name: 'JavaScript / TypeScript', terms: ['JavaScript', 'TypeScript', 'ES6', 'ECMAScript'] },
    frontendFw: { name: 'Framework frontend', terms: ['React', 'React.js', 'ReactJS', 'Angular', 'Vue', 'Vue.js', 'VueJS', 'Svelte', 'Next.js', 'NextJS', 'Nuxt', 'Astro', 'Remix', 'SolidJS'] },
    htmlCss: { name: 'HTML y CSS', terms: ['HTML', 'HTML5', 'CSS', 'CSS3', 'Sass', 'SCSS', 'Tailwind', 'Tailwind CSS', 'Bootstrap', 'Styled Components', 'CSS Modules'] },
    backend: { name: 'Backend (lenguaje o framework)', terms: ['Node.js', 'Node', 'NodeJS', 'NestJS', 'Express', 'Express.js', 'Django', 'FastAPI', 'Flask', 'Spring', 'Spring Boot', 'Java', 'Python', 'C#', '.NET', 'ASP.NET', 'Go', 'Golang', 'PHP', 'Laravel', 'Ruby on Rails', 'Rails', 'Kotlin'] },
    backendLang: { name: 'Lenguaje de backend', terms: ['Node.js', 'Node', 'NodeJS', 'TypeScript', 'JavaScript', 'Java', 'Python', 'C#', 'Go', 'Golang', 'PHP', 'Ruby', 'Kotlin', 'Rust', 'Scala'] },
    backendFw: { name: 'Framework de backend', terms: ['NestJS', 'Express', 'Express.js', 'Fastify', 'Spring', 'Spring Boot', 'Django', 'FastAPI', 'Flask', '.NET', 'ASP.NET', 'Laravel', 'Ruby on Rails', 'Rails', 'Gin', 'Fiber', 'Hono'] },
    database: { name: 'Bases de datos', terms: ['SQL', 'PostgreSQL', 'Postgres', 'MySQL', 'SQL Server', 'MariaDB', 'SQLite', 'Oracle', 'MongoDB', 'Mongo', 'Redis', 'DynamoDB', 'Firestore', 'Firebase', 'Supabase', 'NoSQL', 'Prisma', 'TypeORM', 'Sequelize', 'Mongoose', 'bases de datos', 'base de datos', 'databases'] },
    sql: { name: 'SQL y bases relacionales', terms: ['SQL', 'PostgreSQL', 'Postgres', 'MySQL', 'SQL Server', 'MariaDB', 'SQLite', 'Oracle', 'T-SQL', 'PL/SQL', 'bases de datos relacionales'] },
    nosqlCache: { name: 'NoSQL o caché', terms: ['MongoDB', 'Mongo', 'Redis', 'DynamoDB', 'Cassandra', 'Firestore', 'NoSQL', 'Elasticsearch', 'caché', 'cache', 'caching'] },
    apis: { name: 'APIs', terms: ['API', 'APIs', 'REST', 'RESTful', 'API REST', 'APIs REST', 'API RESTful', 'GraphQL', 'gRPC', 'WebSockets', 'webhooks', 'Swagger', 'OpenAPI'] },
    git: { name: 'Control de versiones', terms: ['Git', 'GitHub', 'GitLab', 'Bitbucket', 'control de versiones', 'version control'] },
    devTesting: { name: 'Testing', terms: ['Jest', 'Vitest', 'Mocha', 'Jasmine', 'Pytest', 'JUnit', 'Cypress', 'Playwright', 'Testing Library', 'Supertest', 'testing', 'tests', 'unit tests', 'tests unitarios', 'pruebas unitarias', 'TDD', 'e2e'] },
    frontTesting: { name: 'Testing frontend', terms: ['Jest', 'Vitest', 'Testing Library', 'React Testing Library', 'Cypress', 'Playwright', 'Storybook', 'testing', 'tests', 'e2e'] },
    cicd: { name: 'CI/CD', terms: ['CI/CD', 'CI', 'CD', 'integración continua', 'continuous integration', 'GitHub Actions', 'GitLab CI', 'Jenkins', 'CircleCI', 'Azure DevOps', 'Bitbucket Pipelines', 'pipelines', 'pipeline'] },
    cloud: { name: 'Cloud y deploy', terms: ['AWS', 'Amazon Web Services', 'Azure', 'GCP', 'Google Cloud', 'Vercel', 'Netlify', 'Heroku', 'Firebase', 'DigitalOcean', 'Render', 'Railway', 'Cloudflare', 'cloud', 'nube'] },
    cloudProvider: { name: 'Proveedor cloud', terms: ['AWS', 'Amazon Web Services', 'Azure', 'GCP', 'Google Cloud', 'Google Cloud Platform', 'Oracle Cloud', 'OCI'] },
    containers: { name: 'Contenedores', terms: ['Docker', 'Docker Compose', 'Kubernetes', 'K8s', 'EKS', 'AKS', 'GKE', 'ECS', 'Fargate', 'OpenShift', 'contenedores', 'containers'] },
    agile: { name: 'Metodologías ágiles', terms: ['Agile', 'ágil', 'ágiles', 'metodologías ágiles', 'Scrum', 'Kanban', 'sprints', 'sprint', 'Jira'] },
    auth: { name: 'Autenticación y seguridad', terms: ['JWT', 'OAuth', 'OAuth2', 'OpenID', 'autenticación', 'authentication', 'autorización', 'authorization', 'roles', 'RBAC', 'seguridad', 'security', 'OWASP', 'bcrypt'] },
    architecture: { name: 'Arquitectura', terms: ['microservicios', 'microservices', 'arquitectura', 'architecture', 'event-driven', 'eventos', 'colas', 'queues', 'RabbitMQ', 'Kafka', 'SQS', 'SNS', 'serverless', 'monolito modular', 'clean architecture', 'hexagonal', 'DDD'] },
    stateMgmt: { name: 'Manejo de estado', terms: ['Redux', 'Redux Toolkit', 'Zustand', 'Context API', 'MobX', 'Pinia', 'Vuex', 'NgRx', 'RxJS', 'TanStack Query', 'React Query', 'SWR', 'Jotai', 'Recoil'] },
    a11yResponsive: { name: 'Responsive y accesibilidad', terms: ['responsive', 'mobile first', 'accesibilidad', 'accessibility', 'a11y', 'WCAG', 'ARIA'] },
    webPerf: { name: 'Performance y SEO', terms: ['performance', 'rendimiento', 'optimización', 'optimization', 'Lighthouse', 'Core Web Vitals', 'SEO', 'lazy loading', 'SSR', 'SSG'] },
    buildTools: { name: 'Herramientas de build', terms: ['Vite', 'Webpack', 'Babel', 'esbuild', 'Turbopack', 'Rollup', 'npm', 'pnpm', 'Yarn', 'monorepo', 'Turborepo'] },
    design: { name: 'Diseño y UX', terms: ['Figma', 'UX', 'UI', 'UX/UI', 'UI/UX', 'diseño', 'design system', 'sistema de diseño', 'prototipos', 'prototyping'] },
    linux: { name: 'Linux y scripting', terms: ['Linux', 'Ubuntu', 'Bash', 'shell', 'scripting', 'PowerShell', 'Unix'] },
    python: { name: 'Python', terms: ['Python', 'pandas', 'NumPy', 'PySpark', 'Jupyter'] },
    dataLang: { name: 'Lenguaje para datos', terms: ['Python', 'Scala', 'Java', 'pandas', 'PySpark'] },
    etl: { name: 'ETL y pipelines de datos', terms: ['ETL', 'ELT', 'ETL/ELT', 'pipelines de datos', 'data pipelines', 'pipeline de datos', 'data pipeline', 'Airflow', 'Apache Airflow', 'dbt', 'Prefect', 'Dagster', 'Glue', 'AWS Glue', 'Data Factory', 'Azure Data Factory', 'Informatica', 'SSIS'] },
    bigData: { name: 'Big Data / streaming', terms: ['Spark', 'Apache Spark', 'PySpark', 'Hadoop', 'Databricks', 'Kafka', 'Flink', 'Beam', 'Hive', 'big data', 'streaming'] },
    warehouse: { name: 'Data Warehouse / Lake', terms: ['data warehouse', 'datawarehouse', 'data lake', 'lakehouse', 'Snowflake', 'BigQuery', 'Redshift', 'Synapse', 'Delta Lake', 'data mart'] },
    dataModeling: { name: 'Modelado de datos', terms: ['modelado de datos', 'data modeling', 'modelo dimensional', 'dimensional modeling', 'star schema', 'esquema estrella', 'normalización'] },
    dataQuality: { name: 'Calidad y gobierno de datos', terms: ['calidad de datos', 'data quality', 'gobierno de datos', 'gobernanza de datos', 'data governance', 'Great Expectations', 'linaje', 'lineage'] },
    iac: { name: 'Infraestructura como código', terms: ['Terraform', 'CloudFormation', 'CDK', 'AWS CDK', 'Pulumi', 'Bicep', 'ARM templates', 'Ansible', 'infraestructura como código', 'infrastructure as code', 'IaC'] },
    networking: { name: 'Redes', terms: ['VPC', 'networking', 'redes', 'DNS', 'load balancer', 'balanceador de carga', 'ALB', 'subnets', 'subredes', 'CDN', 'CloudFront', 'TCP/IP', 'VPN'] },
    monitoring: { name: 'Monitoreo y observabilidad', terms: ['CloudWatch', 'Prometheus', 'Grafana', 'Datadog', 'New Relic', 'ELK', 'OpenTelemetry', 'monitoreo', 'monitoring', 'observabilidad', 'observability', 'logs', 'logging', 'alertas'] },
    cloudSecurity: { name: 'Seguridad cloud', terms: ['IAM', 'seguridad', 'security', 'KMS', 'Secrets Manager', 'Key Vault', 'WAF', 'least privilege', 'mínimo privilegio', 'DevSecOps'] },
    serverless: { name: 'Serverless', terms: ['Lambda', 'AWS Lambda', 'serverless', 'Cloud Functions', 'Azure Functions', 'Cloud Run', 'API Gateway', 'Step Functions'] },
    finops: { name: 'Costos cloud', terms: ['costos', 'costs', 'FinOps', 'cost optimization', 'optimización de costos', 'presupuesto'] },
    mlFw: { name: 'Machine Learning', terms: ['machine learning', 'aprendizaje automático', 'ML', 'TensorFlow', 'PyTorch', 'scikit-learn', 'sklearn', 'Keras', 'XGBoost', 'LightGBM', 'Hugging Face', 'transformers', 'deep learning', 'LLM', 'LLMs'] },
    mlDeploy: { name: 'Despliegue de modelos', terms: ['MLflow', 'Kubeflow', 'SageMaker', 'Vertex AI', 'Azure ML', 'BentoML', 'Seldon', 'KServe', 'TorchServe', 'model serving', 'model deployment', 'despliegue de modelos', 'MLOps', 'feature store'] },
    mlMonitoring: { name: 'Monitoreo de modelos', terms: ['model monitoring', 'monitoreo de modelos', 'drift', 'data drift', 'Evidently', 'Prometheus', 'Grafana', 'observabilidad'] },
    e2eTools: { name: 'Herramientas de automatización', terms: ['Selenium', 'Cypress', 'Playwright', 'WebdriverIO', 'Appium', 'Puppeteer', 'TestCafe', 'Robot Framework', 'Katalon'] },
    qaLang: { name: 'Lenguaje de programación', terms: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'Kotlin', 'Ruby'] },
    apiTesting: { name: 'Testing de APIs', terms: ['Postman', 'Newman', 'REST Assured', 'RestAssured', 'Karate', 'SoapUI', 'Insomnia', 'API testing', 'pruebas de API', 'testing de APIs', 'Supertest'] },
    unitFw: { name: 'Frameworks de test', terms: ['Jest', 'Vitest', 'Mocha', 'JUnit', 'TestNG', 'Pytest', 'NUnit', 'xUnit', 'Jasmine'] },
    bdd: { name: 'BDD / TDD', terms: ['BDD', 'TDD', 'Cucumber', 'Gherkin', 'SpecFlow', 'Behave'] },
    perfTesting: { name: 'Pruebas de performance', terms: ['JMeter', 'k6', 'Gatling', 'Locust', 'performance testing', 'pruebas de performance', 'pruebas de carga', 'load testing', 'stress testing'] },
    testMgmt: { name: 'Gestión de pruebas y bugs', terms: ['Jira', 'TestRail', 'Xray', 'Zephyr', 'Azure DevOps', 'qTest', 'Mantis', 'Bugzilla', 'Trello', 'ClickUp'] },
    testDesign: { name: 'Diseño de casos de prueba', terms: ['casos de prueba', 'test cases', 'plan de pruebas', 'test plan', 'diseño de pruebas', 'test design', 'escenarios de prueba', 'test scenarios', 'matriz de trazabilidad', 'criterios de aceptación', 'acceptance criteria'] },
    testTypes: { name: 'Tipos de prueba', terms: ['funcional', 'funcionales', 'functional testing', 'regresión', 'regression', 'smoke', 'sanity', 'exploratorio', 'exploratory', 'UAT', 'pruebas de aceptación', 'integración', 'integration testing', 'caja negra', 'black box'] },
    bugReporting: { name: 'Reporte de defectos', terms: ['bugs', 'bug', 'defectos', 'defects', 'incidencias', 'reporte de bugs', 'bug report', 'bug tracking', 'seguimiento de defectos'] },
    mobile: { name: 'Mobile', terms: ['mobile', 'móvil', 'móviles', 'Android', 'iOS', 'React Native', 'Flutter', 'Appium'] },
    secBase: { name: 'Seguridad de la información', terms: ['ciberseguridad', 'cybersecurity', 'seguridad informática', 'seguridad de la información', 'information security', 'infosec', 'seguridad'] },
    pentest: { name: 'Pentesting y vulnerabilidades', terms: ['pentesting', 'pentest', 'penetration testing', 'ethical hacking', 'hacking ético', 'Burp Suite', 'Metasploit', 'Nmap', 'OWASP', 'Kali', 'Nessus', 'vulnerabilidades', 'vulnerabilities', 'gestión de vulnerabilidades'] },
    siem: { name: 'SIEM y monitoreo', terms: ['SIEM', 'Splunk', 'QRadar', 'Sentinel', 'Microsoft Sentinel', 'Wazuh', 'SOC', 'ELK', 'EDR', 'XDR', 'CrowdStrike'] },
    netSec: { name: 'Seguridad de redes', terms: ['firewall', 'firewalls', 'redes', 'networking', 'TCP/IP', 'VPN', 'IDS', 'IPS', 'Wireshark', 'segmentación'] },
    compliance: { name: 'Normas y cumplimiento', terms: ['ISO 27001', 'ISO27001', 'NIST', 'GDPR', 'RGPD', 'PCI DSS', 'PCI', 'SOC 2', 'SOC2', 'compliance', 'cumplimiento', 'auditoría', 'audit', 'CIS'] },
    incident: { name: 'Respuesta a incidentes', terms: ['respuesta a incidentes', 'incident response', 'incidentes', 'incidents', 'forense', 'forensics', 'threat hunting', 'análisis de malware', 'malware'] },
    secScripting: { name: 'Scripting', terms: ['Python', 'Bash', 'PowerShell', 'Linux', 'scripting'] },
    discovery: { name: 'Discovery e investigación', terms: ['product discovery', 'discovery', 'investigación de usuarios', 'user research', 'entrevistas', 'interviews', 'validación', 'hipótesis', 'jobs to be done', 'JTBD'] },
    strategy: { name: 'Estrategia y roadmap', terms: ['roadmap', 'estrategia de producto', 'product strategy', 'visión de producto', 'product vision', 'priorización', 'prioritization', 'OKR', 'OKRs', 'RICE'] },
    metrics: { name: 'Métricas y analítica', terms: ['KPI', 'KPIs', 'métricas', 'metrics', 'analytics', 'analítica', 'Mixpanel', 'Amplitude', 'Google Analytics', 'GA4', 'A/B testing', 'experimentos', 'experimentación', 'conversión', 'retención', 'funnel'] },
    backlog: { name: 'Backlog y requerimientos', terms: ['user stories', 'historias de usuario', 'backlog', 'product backlog', 'PRD', 'requerimientos', 'requirements', 'especificaciones', 'criterios de aceptación'] },
    stakeholders: { name: 'Negocio y stakeholders', terms: ['stakeholders', 'negocio', 'business', 'go-to-market', 'GTM', 'clientes', 'customers', 'ventas', 'sales'] },
    dataBasic: { name: 'Datos', terms: ['SQL', 'datos', 'data', 'Excel', 'Looker', 'Tableau', 'Power BI', 'Metabase'] },
    techLiteracy: { name: 'Base técnica', terms: ['API', 'APIs', 'IA', 'AI', 'inteligencia artificial', 'arquitectura', 'técnico', 'technical', 'desarrollo', 'development', 'SaaS'] },

    // ---------- SDET ----------
    testFramework: { name: 'Diseño de frameworks de testing', terms: ['framework de automatización', 'frameworks de automatización', 'automation framework', 'test framework', 'testing framework', 'Page Object', 'Page Object Model', 'POM', 'Screenplay', 'arquitectura de tests', 'test architecture', 'test harness'] },
    contractMocks: { name: 'Contract testing y mocks', terms: ['contract testing', 'Pact', 'WireMock', 'MockServer', 'mocks', 'mocking', 'stubs', 'test doubles', 'Testcontainers'] },

    // ---------- Mobile ----------
    mobileFw: { name: 'Desarrollo mobile', terms: ['React Native', 'Flutter', 'SwiftUI', 'UIKit', 'Jetpack Compose', 'Android', 'iOS', 'Xamarin', '.NET MAUI', 'MAUI', 'Ionic', 'Expo Go', 'Kotlin Multiplatform'] },
    mobileLang: { name: 'Lenguaje mobile', terms: ['Swift', 'Kotlin', 'Dart', 'Objective-C', 'Java', 'TypeScript', 'JavaScript'] },
    mobileStores: { name: 'Publicación en tiendas', terms: ['App Store', 'Google Play', 'Play Store', 'TestFlight', 'Fastlane', 'App Store Connect', 'Play Console', 'Codemagic', 'Bitrise', 'EAS'] },
    mobileNative: { name: 'Funciones nativas', terms: ['notificaciones push', 'push notifications', 'Firebase', 'FCM', 'geolocalización', 'geolocation', 'offline', 'deep links', 'deep linking', 'SQLite', 'Realm', 'Core Data', 'Room Database', 'biometría', 'biometrics'] },
    mobileTesting: { name: 'Testing mobile', terms: ['Detox', 'XCTest', 'XCUITest', 'Espresso', 'Appium', 'Maestro', 'Jest', 'unit tests', 'tests unitarios', 'pruebas unitarias', 'testing'] },

    // ---------- DevOps / SRE ----------
    orchestration: { name: 'Contenedores y orquestación', terms: ['Kubernetes', 'K8s', 'EKS', 'AKS', 'GKE', 'OpenShift', 'Docker', 'Helm', 'ECS', 'Nomad'] },
    gitops: { name: 'GitOps y releases', terms: ['GitOps', 'Argo CD', 'ArgoCD', 'Flux', 'Helm', 'Spinnaker', 'blue-green', 'canary', 'feature flags', 'rollback'] },
    sre: { name: 'Prácticas de SRE', terms: ['SRE', 'site reliability', 'SLO', 'SLOs', 'SLI', 'SLA', 'error budget', 'on-call', 'guardias', 'postmortem', 'postmortems', 'post-mortem', 'alta disponibilidad', 'high availability', 'disaster recovery', 'incident management', 'gestión de incidentes'] },
    devopsScripting: { name: 'Scripting', terms: ['Bash', 'Python', 'Go', 'Golang', 'PowerShell', 'scripting', 'shell'] },

    // ---------- Datos: análisis y ciencia ----------
    biTools: { name: 'Herramientas de BI', terms: ['Power BI', 'Tableau', 'Looker', 'Looker Studio', 'Data Studio', 'Metabase', 'Qlik', 'Qlik Sense', 'Superset', 'Redash'] },
    spreadsheets: { name: 'Excel avanzado', terms: ['Excel', 'Google Sheets', 'tablas dinámicas', 'pivot tables', 'BUSCARV', 'VLOOKUP', 'XLOOKUP', 'Power Query', 'macros', 'VBA'] },
    dataViz: { name: 'Visualización y reportes', terms: ['dashboards', 'dashboard', 'tableros', 'reportes', 'reportería', 'reporting', 'visualización de datos', 'data visualization', 'storytelling', 'data storytelling', 'informes'] },
    stats: { name: 'Estadística', terms: ['estadística', 'statistics', 'estadístico', 'statistical', 'A/B testing', 'tests A/B', 'pruebas de hipótesis', 'hypothesis testing', 'regresión', 'regression', 'probabilidad', 'probability', 'inferencia', 'inference'] },
    dataScienceLibs: { name: 'Librerías de ciencia de datos', terms: ['pandas', 'NumPy', 'SciPy', 'scikit-learn', 'sklearn', 'statsmodels', 'Matplotlib', 'Seaborn', 'Plotly', 'Jupyter', 'RStudio', 'tidyverse', 'ggplot2'] },
    nlpLlm: { name: 'NLP / IA generativa', terms: ['NLP', 'procesamiento de lenguaje natural', 'natural language processing', 'LLM', 'LLMs', 'RAG', 'embeddings', 'LangChain', 'OpenAI', 'prompt engineering', 'IA generativa', 'generative AI', 'GenAI', 'computer vision', 'visión por computadora'] },

    // ---------- Fintech ----------
    finDomain: { name: 'Dominio financiero', terms: ['fintech', 'pagos', 'payments', 'pasarela de pagos', 'payment gateway', 'Stripe', 'Mercado Pago', 'MercadoPago', 'PayPal', 'Adyen', 'banca', 'banking', 'home banking', 'bancos', 'transferencias', 'billetera virtual', 'billeteras', 'wallet', 'tarjetas de crédito', 'medios de pago', 'conciliación', 'reconciliation', 'ledger', 'contabilidad', 'accounting', 'finanzas', 'finance', 'financiero', 'financial', 'trading', 'inversiones', 'investments', 'créditos', 'préstamos', 'lending', 'seguros', 'insurtech'] },
    finCompliance: { name: 'Regulación y fraude', terms: ['KYC', 'AML', 'PLD', 'prevención de lavado', 'anti-money laundering', 'PCI DSS', 'PCI', 'BCRA', 'CNV', 'regulatorio', 'regulatory', 'compliance', 'fraude', 'fraud', 'antifraude', 'prevención de fraude', 'scoring crediticio', 'credit scoring', 'gestión de riesgo', 'gestión de riesgos', 'risk management'] },
    transactions: { name: 'Transacciones y consistencia', terms: ['transacciones', 'transactions', 'transaccional', 'ACID', 'idempotencia', 'idempotency', 'concurrencia', 'concurrency', 'consistencia', 'consistency', 'Kafka', 'RabbitMQ', 'SQS', 'event sourcing', 'colas de mensajes', 'message queues'] },

    // ---------- Business Analyst ----------
    elicitation: { name: 'Relevamiento y análisis funcional', terms: ['relevamiento', 'relevamientos', 'levantamiento de requerimientos', 'requirements gathering', 'requirements elicitation', 'análisis funcional', 'analista funcional', 'functional analysis', 'especificación funcional', 'especificaciones funcionales', 'functional specification', 'casos de uso', 'use cases', 'documentación funcional', 'business analysis', 'análisis de negocio'] },
    processModeling: { name: 'Modelado de procesos', terms: ['BPMN', 'modelado de procesos', 'process modeling', 'process mapping', 'mapeo de procesos', 'diagramas de flujo', 'flowcharts', 'flujogramas', 'UML', 'AS-IS', 'TO-BE', 'Bizagi', 'mejora de procesos', 'process improvement'] },
    docTools: { name: 'Herramientas de documentación', terms: ['Confluence', 'Jira', 'Miro', 'Visio', 'Lucidchart', 'Draw.io', 'Notion', 'Azure DevOps', 'Figma'] },
    uat: { name: 'Validación con usuarios', terms: ['UAT', 'pruebas de aceptación', 'user acceptance testing', 'testing funcional', 'pruebas funcionales', 'validación funcional', 'criterios de aceptación', 'acceptance criteria'] },

    // ---------- UX / UI ----------
    designTools: { name: 'Herramientas de diseño', terms: ['Figma', 'Sketch', 'Adobe XD', 'Framer', 'Illustrator', 'Photoshop', 'InVision', 'Penpot', 'Axure'] },
    uxResearch: { name: 'Investigación UX', terms: ['user research', 'investigación de usuarios', 'UX research', 'entrevistas a usuarios', 'user interviews', 'pruebas de usabilidad', 'usability testing', 'test de usabilidad', 'user personas', 'buyer persona', 'journey map', 'customer journey', 'card sorting', 'heurísticas', 'heuristic evaluation', 'benchmark'] },
    prototyping: { name: 'Wireframes y prototipos', terms: ['wireframes', 'wireframing', 'prototipos', 'prototipado', 'prototyping', 'prototypes', 'mockups', 'user flows', 'flujos de usuario', 'arquitectura de información', 'information architecture'] },
    designSystem: { name: 'Design system', terms: ['design system', 'design systems', 'sistema de diseño', 'UI kit', 'guía de estilos', 'style guide', 'atomic design', 'design tokens'] },
    portfolio: { name: 'Portfolio', terms: ['portfolio', 'portafolio', 'Behance', 'Dribbble'] },

    // ---------- Soporte IT ----------
    helpdesk: { name: 'Soporte técnico', terms: ['soporte técnico', 'technical support', 'help desk', 'helpdesk', 'mesa de ayuda', 'service desk', 'soporte IT', 'IT support', 'soporte a usuarios', 'soporte de primer nivel', 'soporte nivel 1', 'N1', 'N2', 'tickets'] },
    osOffice: { name: 'Sistemas operativos y ofimática', terms: ['Windows', 'Windows 10', 'Windows 11', 'Windows Server', 'Linux', 'macOS', 'Office 365', 'Microsoft 365', 'M365', 'Google Workspace', 'Outlook', 'Exchange'] },
    identity: { name: 'Usuarios y permisos', terms: ['Active Directory', 'Azure AD', 'Entra ID', 'Microsoft Entra', 'GPO', 'directivas de grupo', 'LDAP', 'gestión de usuarios', 'user management', 'permisos', 'Intune'] },
    itsm: { name: 'Gestión de servicios (ITSM)', terms: ['ITIL', 'ServiceNow', 'Jira Service Management', 'GLPI', 'Zendesk', 'Freshdesk', 'Freshservice', 'osTicket', 'SLA', 'gestión de incidentes'] },
    hardwareIT: { name: 'Hardware y equipos', terms: ['hardware', 'impresoras', 'printers', 'periféricos', 'armado de PC', 'mantenimiento de equipos', 'reparación de PC', 'notebooks', 'backups', 'copias de seguridad', 'antivirus', 'acceso remoto', 'remote desktop', 'TeamViewer', 'AnyDesk'] },

    // ---------- Ciberseguridad por puesto ----------
    alertTriage: { name: 'Triage de alertas', terms: ['triage', 'alertas', 'alerts', 'alert triage', 'playbooks', 'runbooks', 'SOAR', 'casos de seguridad', 'falsos positivos', 'false positives', 'escalamiento', 'escalation', 'monitoreo 24/7', '24x7'] },
    threatIntel: { name: 'Threat intelligence', terms: ['threat intelligence', 'inteligencia de amenazas', 'CTI', 'MITRE ATT&CK', 'MITRE', 'ATT&CK', 'IOC', 'IOCs', 'IoC', 'TTPs', 'VirusTotal', 'MISP', 'threat hunting'] },
    logSources: { name: 'Análisis de logs', terms: ['logs', 'análisis de logs', 'log analysis', 'Windows Event Logs', 'Event Viewer', 'Sysmon', 'syslog', 'Zeek', 'Suricata', 'Snort', 'KQL', 'SPL'] },
    webAppSec: { name: 'Seguridad de aplicaciones web', terms: ['OWASP Top 10', 'OWASP', 'XSS', 'cross-site scripting', 'SQL injection', 'inyección SQL', 'SQLi', 'CSRF', 'SSRF', 'IDOR', 'RCE', 'Burp Suite', 'OWASP ZAP', 'ZAP', 'seguridad web', 'web security'] },
    adAttacks: { name: 'Active Directory y post-explotación', terms: ['Active Directory', 'BloodHound', 'Kerberoasting', 'Kerberos', 'Mimikatz', 'privilege escalation', 'escalada de privilegios', 'escalamiento de privilegios', 'lateral movement', 'movimiento lateral', 'Impacket', 'CrackMapExec', 'NetExec'] },
    secReporting: { name: 'Reportes de vulnerabilidades', terms: ['CVSS', 'CVE', 'CVEs', 'informe técnico', 'informes técnicos', 'reporte de vulnerabilidades', 'vulnerability report', 'pentest report', 'informe de pentest', 'remediación', 'remediation', 'informe ejecutivo'] },
    offensiveCerts: { name: 'Certificaciones ofensivas', terms: ['OSCP', 'OSEP', 'OSWE', 'eJPT', 'eCPPT', 'eWPT', 'eWPTX', 'PNPT', 'CRTP', 'CRTO', 'CEH', 'GPEN'] },
    ctf: { name: 'CTFs y práctica', terms: ['CTF', 'CTFs', 'Hack The Box', 'HackTheBox', 'HTB', 'TryHackMe', 'bug bounty', 'HackerOne', 'Bugcrowd', 'Intigriti', 'PortSwigger', 'VulnHub'] },
    socCerts: { name: 'Certificaciones de SOC', terms: ['CompTIA Security+', 'CySA+', 'CompTIA CySA+', 'BTL1', 'Blue Team Level 1', 'SC-200', 'GCIH', 'CCNA CyberOps', 'Cisco CyberOps', 'Splunk Core Certified'] },
    secureDev: { name: 'Desarrollo seguro (SAST/DAST/SCA)', terms: ['SAST', 'DAST', 'SCA', 'IAST', 'Snyk', 'SonarQube', 'Checkmarx', 'Veracode', 'Semgrep', 'Fortify', 'Dependabot', 'GitHub Advanced Security', 'secure code review', 'revisión de código seguro', 'código seguro', 'secure coding', 'desarrollo seguro', 'SSDLC', 'secure SDLC'] },
    threatModeling: { name: 'Modelado de amenazas', terms: ['threat modeling', 'modelado de amenazas', 'STRIDE', 'PASTA', 'arquitectura segura', 'security architecture', 'security by design', 'seguridad desde el diseño'] },
    containerSec: { name: 'Seguridad de contenedores y supply chain', terms: ['Trivy', 'Grype', 'container security', 'seguridad de contenedores', 'Kubernetes security', 'image scanning', 'Falco', 'OPA', 'Gatekeeper', 'Kyverno', 'SBOM', 'supply chain security', 'Sigstore', 'Cosign', 'secrets scanning', 'Gitleaks', 'Vault', 'HashiCorp Vault'] },
    cspm: { name: 'Postura de seguridad cloud', terms: ['CSPM', 'CNAPP', 'CWPP', 'Wiz', 'Prisma Cloud', 'Orca', 'Security Hub', 'AWS Security Hub', 'GuardDuty', 'Defender for Cloud', 'Microsoft Defender for Cloud', 'Security Command Center', 'CloudTrail', 'AWS Config', 'Azure Policy'] },
    cloudSecCerts: { name: 'Certificaciones de seguridad cloud', terms: ['AWS Certified Security', 'AWS Security Specialty', 'AZ-500', 'SC-100', 'CCSP', 'CCSK', 'Google Professional Cloud Security Engineer'] },
    riskMgmt: { name: 'Gestión de riesgos', terms: ['gestión de riesgos', 'gestión de riesgo', 'risk management', 'análisis de riesgos', 'risk assessment', 'evaluación de riesgos', 'matriz de riesgos', 'risk register', 'registro de riesgos', 'third-party risk', 'riesgo de terceros', 'TPRM', 'BIA'] },
    secPolicies: { name: 'Políticas, controles y continuidad', terms: ['políticas de seguridad', 'security policies', 'procedimientos', 'procedures', 'controles', 'controls', 'SGSI', 'ISMS', 'BCP', 'DRP', 'continuidad del negocio', 'business continuity', 'plan de continuidad', 'concientización', 'security awareness', 'clasificación de la información'] },
    audits: { name: 'Auditorías', terms: ['auditoría', 'auditorías', 'audit', 'audits', 'auditor', 'auditor interno', 'internal audit', 'evidencias', 'hallazgos', 'findings', 'gap analysis', 'análisis de brechas', 'certificación ISO'] },
    grcCerts: { name: 'Certificaciones de GRC', terms: ['CISA', 'CISM', 'CISSP', 'CRISC', 'CGEIT', 'ISO 27001 Lead Auditor', 'ISO 27001 Lead Implementer', 'Lead Auditor', 'Lead Implementer', 'ISO 27001 Internal Auditor'] },
    privacy: { name: 'Protección de datos', terms: ['protección de datos', 'protección de datos personales', 'datos personales', 'data protection', 'privacidad', 'privacy', 'GDPR', 'RGPD', 'Ley 25.326', 'LGPD', 'DPO', 'DPIA'] },

    // ---------- Forward Deployed Engineer ----------
    fdeLang: { name: 'Lenguaje principal', terms: ['Python', 'TypeScript', 'JavaScript', 'Node.js', 'Java', 'Go', 'Golang', 'C#'] },
    integrations: { name: 'APIs e integraciones', terms: ['integraciones', 'integración', 'integrations', 'integration', 'API', 'APIs', 'REST', 'GraphQL', 'webhooks', 'SDK', 'SDKs', 'ETL', 'conectores', 'connectors', 'middleware'] },
    customerFacing: { name: 'Trabajo con clientes', terms: ['customer-facing', 'client-facing', 'de cara al cliente', 'implementaciones', 'implementación', 'implementation', 'onboarding', 'demos', 'POC', 'POCs', 'proof of concept', 'prueba de concepto', 'consultoría', 'consulting', 'pre-sales', 'preventa', 'trabajo con clientes', 'atención a clientes', 'clientes enterprise', 'enterprise customers', 'reuniones con clientes', 'customer success'] },
    appliedAi: { name: 'IA aplicada (LLMs)', terms: ['LLM', 'LLMs', 'RAG', 'agentes', 'agents', 'AI agents', 'agentes de IA', 'prompt engineering', 'OpenAI', 'Claude', 'Anthropic', 'LangChain', 'LlamaIndex', 'embeddings', 'vector database', 'base de datos vectorial', 'pgvector', 'Pinecone', 'fine-tuning', 'evals', 'IA generativa', 'generative AI', 'GenAI'] },
    onsite: { name: 'Trabajo en sitio y comunicación', terms: ['on-site', 'onsite', 'en sitio', 'viajes', 'travel', 'disponibilidad para viajar', 'presentaciones', 'presentations', 'workshops', 'talleres', 'capacitaciones', 'training', 'documentación', 'documentation'] },

    // ---------- AI Engineer ----------
    llmApis: { name: 'Modelos y APIs de LLM', terms: ['LLM', 'LLMs', 'OpenAI', 'OpenAI API', 'GPT-4', 'Anthropic', 'Claude', 'Gemini', 'Azure OpenAI', 'Bedrock', 'Amazon Bedrock', 'Vertex AI', 'Hugging Face', 'Llama 3', 'LLaMA', 'Mistral', 'Ollama', 'modelos de lenguaje', 'language models'] },
    rag: { name: 'RAG y búsqueda semántica', terms: ['RAG', 'retrieval-augmented generation', 'retrieval augmented generation', 'embeddings', 'vector database', 'vector databases', 'base de datos vectorial', 'bases de datos vectoriales', 'pgvector', 'Pinecone', 'Weaviate', 'Qdrant', 'Chroma', 'ChromaDB', 'FAISS', 'Milvus', 'LlamaIndex', 'búsqueda semántica', 'semantic search', 'reranking', 'chunking'] },
    aiAgents: { name: 'Agentes y tool calling', terms: ['agentes', 'agentes de IA', 'AI agents', 'agents', 'agentic', 'tool calling', 'tool use', 'function calling', 'LangChain', 'LangGraph', 'CrewAI', 'AutoGen', 'MCP', 'Model Context Protocol', 'multi-agent', 'multiagente', 'Agents SDK'] },
    llmEvals: { name: 'Evals y calidad de LLMs', terms: ['evals', 'evaluación de LLMs', 'LLM evaluation', 'guardrails', 'LangSmith', 'Langfuse', 'Arize', 'Phoenix', 'Ragas', 'DeepEval', 'observabilidad de LLMs', 'LLM observability', 'alucinaciones', 'hallucinations', 'red teaming', 'prompt engineering', 'ingeniería de prompts', 'prompt injection'] },
    fineTuning: { name: 'Fine-tuning', terms: ['fine-tuning', 'fine tuning', 'finetuning', 'LoRA', 'QLoRA', 'PEFT', 'RLHF', 'DPO', 'ajuste fino', 'instruction tuning', 'destilación', 'distillation'] },

    // ---------- CRM ----------
    crmPlatforms: { name: 'Plataformas CRM', terms: ['CRM', 'Salesforce', 'HubSpot', 'Zoho', 'Zoho CRM', 'Zoho One', 'Dynamics 365', 'Microsoft Dynamics', 'Pipedrive', 'Odoo', 'SugarCRM', 'Freshsales', 'Kommo', 'Bitrix24', 'Zendesk Sell', 'Creatio'] },
    crmCustomization: { name: 'Personalización y automatización del CRM', terms: ['Apex', 'Visualforce', 'Lightning Web Components', 'LWC', 'Salesforce Flow', 'Flow Builder', 'Process Builder', 'SOQL', 'Deluge', 'Zoho Creator', 'Zoho Flow', 'Blueprint', 'HubL', 'HubSpot Workflows', 'workflows de CRM', 'automatización de procesos', 'process automation', 'campos personalizados', 'custom fields', 'objetos personalizados', 'custom objects', 'layouts', 'validation rules', 'reglas de validación'] },
    crmProcesses: { name: 'Procesos comerciales', terms: ['pipeline de ventas', 'sales pipeline', 'embudo de ventas', 'sales funnel', 'funnel', 'leads', 'gestión de leads', 'lead scoring', 'oportunidades', 'opportunities', 'ciclo de ventas', 'sales cycle', 'gestión de clientes', 'customer management', 'marketing automation', 'automatización de marketing', 'email marketing', 'segmentación', 'segmentation', 'postventa', 'customer success'] },
    crmCerts: { name: 'Certificaciones de CRM', terms: ['Salesforce Certified', 'Salesforce Administrator', 'Salesforce Admin', 'Platform Developer', 'Platform App Builder', 'Trailhead', 'HubSpot Certified', 'certificación HubSpot', 'HubSpot Academy', 'Zoho Certified', 'certificación Zoho', 'Dynamics 365 Certified'] },
    dataMigration: { name: 'Migración y calidad de datos', terms: ['migración de datos', 'data migration', 'importación de datos', 'data import', 'limpieza de datos', 'data cleansing', 'data cleaning', 'deduplicación', 'deduplication', 'Data Loader', 'Data Import Wizard', 'normalización de datos', 'calidad de datos', 'data quality'] },

    // ---------- SAP ----------
    sapCore: { name: 'SAP', terms: ['SAP', 'SAP S/4HANA', 'S/4HANA', 'S4HANA', 'SAP ECC', 'SAP R/3', 'SAP ERP', 'SAP HANA', 'HANA'] },
    sapModules: { name: 'Módulos de SAP', terms: ['SAP FI', 'SAP CO', 'SAP FICO', 'SAP FI/CO', 'FI-CO', 'FI/CO', 'FICO', 'SAP MM', 'SAP SD', 'SAP PP', 'SAP PM', 'SAP QM', 'SAP WM', 'SAP EWM', 'SAP HCM', 'SAP HR', 'SuccessFactors', 'SAP Ariba', 'Ariba', 'SAP BW', 'BW/4HANA', 'SAP Basis', 'SAP TM', 'SAP CRM', 'SAP IBP'] },
    sapTech: { name: 'Desarrollo SAP', terms: ['ABAP', 'ABAP OO', 'ABAP Objects', 'Fiori', 'SAP Fiori', 'SAPUI5', 'UI5', 'CDS Views', 'CDS', 'OData', 'BAPI', 'BAPIs', 'BAdI', 'BAdIs', 'user exits', 'IDoc', 'IDocs', 'RFC', 'Smartforms', 'Adobe Forms', 'SAP BTP', 'SAP PI/PO', 'SAP CPI', 'SAP Integration Suite', 'RAP', 'ABAP RESTful'] },
    erpProcesses: { name: 'Procesos de negocio (ERP)', terms: ['order to cash', 'procure to pay', 'record to report', 'OTC', 'O2C', 'P2P', 'R2R', 'cadena de suministro', 'supply chain', 'logística', 'logistics', 'compras', 'procurement', 'facturación', 'billing', 'contabilidad', 'accounting', 'cuentas a pagar', 'cuentas a cobrar', 'accounts payable', 'accounts receivable', 'inventario', 'inventory', 'producción', 'manufacturing', 'tesorería', 'treasury'] },
    erpProjects: { name: 'Implementaciones y soporte', terms: ['implementación', 'implementaciones', 'implementation', 'rollout', 'roll-out', 'go-live', 'go live', 'puesta en marcha', 'SAP Activate', 'ASAP', 'blueprint', 'fit-gap', 'fit to standard', 'cutover', 'migración a S/4HANA', 'conversión a S/4HANA', 'AMS', 'soporte funcional', 'functional support', 'customizing', 'parametrización', 'configuración de módulos'] },
    sapCerts: { name: 'Certificaciones SAP', terms: ['SAP Certified', 'certificación SAP', 'certificado SAP', 'SAP Certified Application Associate', 'SAP Certified Development Associate', 'SAP Learning Hub'] },

    // ---------- Product Owner ----------
    poCerts: { name: 'Certificaciones de Product Owner', terms: ['PSPO', 'PSPO I', 'CSPO', 'Professional Scrum Product Owner', 'Certified Scrum Product Owner', 'SAFe POPM', 'Product Owner certificado', 'A-CSPO'] },

    // ---------- Project Manager ----------
    pmCore: { name: 'Gestión de proyectos', terms: ['gestión de proyectos', 'project management', 'planificación de proyectos', 'project planning', 'cronograma', 'cronogramas', 'project schedule', 'Gantt', 'diagrama de Gantt', 'ruta crítica', 'critical path', 'hitos', 'milestones', 'entregables', 'deliverables', 'gestión del alcance', 'scope management', 'WBS', 'EDT', 'PMO', 'portfolio management', 'gestión de portafolio'] },
    pmBudget: { name: 'Presupuesto y costos', terms: ['presupuesto', 'presupuestos', 'budget', 'budgets', 'budgeting', 'control de costos', 'gestión de costos', 'cost control', 'cost management', 'forecast', 'forecasting', 'valor ganado', 'earned value', 'EVM', 'ROI', 'business case'] },
    pmTools: { name: 'Herramientas de gestión', terms: ['MS Project', 'Microsoft Project', 'Project Online', 'Jira', 'Asana', 'monday.com', 'Smartsheet', 'Wrike', 'ClickUp', 'Trello', 'Primavera P6', 'Notion', 'Azure DevOps', 'Planner', 'Microsoft Planner'] },
    pmMethods: { name: 'Metodologías de gestión', terms: ['PMBOK', 'PMI', 'PRINCE2', 'Waterfall', 'cascada', 'metodología híbrida', 'hybrid', 'Scrum', 'Kanban', 'metodologías ágiles', 'Agile', 'Lean', 'Six Sigma'] },
    pmCerts: { name: 'Certificaciones de gestión', terms: ['PMP', 'CAPM', 'PMI-ACP', 'PRINCE2 Foundation', 'PRINCE2 Practitioner', 'Google Project Management', 'IPMA', 'PgMP'] },
    statusReporting: { name: 'Seguimiento y reportes de avance', terms: ['reportes de avance', 'informes de avance', 'status report', 'status reports', 'informes de estado', 'reporting a dirección', 'executive reporting', 'comité de dirección', 'steering committee', 'seguimiento de proyectos', 'project tracking', 'KPIs del proyecto', 'lecciones aprendidas', 'lessons learned'] },

    // ---------- Recursos Humanos: IT Recruiter ----------
    recruiting: { name: 'Reclutamiento y selección', terms: ['reclutamiento', 'reclutamiento y selección', 'selección de personal', 'procesos de selección', 'recruiting', 'recruitment', 'recruiter', 'reclutadora', 'reclutador', 'talent acquisition', 'adquisición de talento', 'full cycle recruiting', 'full-cycle recruiting', 'end-to-end recruiting', 'hiring', 'contrataciones'] },
    itProfiles: { name: 'Búsquedas de perfiles IT', terms: ['IT recruiter', 'IT recruiting', 'tech recruiter', 'tech recruiting', 'technical recruiter', 'technical recruiting', 'reclutamiento IT', 'búsquedas IT', 'perfiles IT', 'perfiles tecnológicos', 'perfiles técnicos', 'perfiles tech', 'desarrolladores', 'developers', 'software engineers', 'stack tecnológico', 'tech stack', 'seniority'] },
    sourcing: { name: 'Sourcing', terms: ['sourcing', 'headhunting', 'hunting', 'búsqueda booleana', 'búsquedas booleanas', 'boolean search', 'LinkedIn Recruiter', 'Sales Navigator', 'talent pool', 'pool de talento', 'mapeo de talento', 'talent mapping', 'referidos', 'programa de referidos', 'referral program', 'pipeline de candidatos', 'candidate pipeline'] },
    recruitingSoftware: { name: 'Software de reclutamiento (ATS)', terms: ['Greenhouse', 'Lever', 'Workable', 'Teamtailor', 'Recruitee', 'SmartRecruiters', 'Breezy HR', 'HiringRoom', 'Hiring Room', 'Zoho Recruit', 'Manatal', 'Pinpoint', 'iCIMS', 'Taleo', 'Workday Recruiting', 'JazzHR', 'Ashby', 'sistema ATS', 'ATS'] },
    interviewing: { name: 'Entrevistas y evaluación', terms: ['entrevistas', 'entrevistas por competencias', 'entrevista por competencias', 'competency-based interviews', 'behavioral interviews', 'entrevistas técnicas', 'screening', 'screenings', 'evaluaciones técnicas', 'pruebas técnicas', 'technical assessment', 'assessment', 'assessment center', 'candidate experience', 'experiencia del candidato', 'feedback a candidatos'] },
    recruitingMetrics: { name: 'Métricas de reclutamiento', terms: ['time to hire', 'time-to-hire', 'time to fill', 'time-to-fill', 'cost per hire', 'costo por contratación', 'offer acceptance rate', 'tasa de aceptación', 'quality of hire', 'funnel de reclutamiento', 'recruiting funnel', 'KPIs de reclutamiento', 'métricas de reclutamiento', 'recruiting metrics'] },
    hiringManagers: { name: 'Trabajo con hiring managers', terms: ['hiring managers', 'hiring manager', 'intake', 'kick-off de búsqueda', 'relevamiento del perfil', 'perfil del puesto', 'job requirements', 'negociación de ofertas', 'offer negotiation', 'propuestas laborales', 'ofertas laborales', 'cierre de ofertas'] },
    employerBranding: { name: 'Employer branding', terms: ['employer branding', 'marca empleadora', 'EVP', 'propuesta de valor al empleado', 'job descriptions', 'descripciones de puesto', 'publicación de avisos', 'job posting', 'job postings', 'ferias de empleo', 'job fairs', 'university relations', 'relaciones con universidades'] },
    onboarding: { name: 'Onboarding', terms: ['onboarding', 'inducción', 'preboarding', 'offboarding', 'integración de nuevos ingresos'] },

    // ---------- Recursos Humanos: Generalista / HRBP ----------
    hrGeneralist: { name: 'Gestión integral de RRHH', terms: ['recursos humanos', 'RRHH', 'RR.HH.', 'RR HH', 'human resources', 'HR Business Partner', 'HRBP', 'business partner de RRHH', 'generalista de RRHH', 'HR generalist', 'gestión de personas', 'people partner', 'People Operations', 'People Ops', 'capital humano', 'talento humano', 'gestión del talento', 'talent management'] },
    laborRelations: { name: 'Relaciones laborales', terms: ['relaciones laborales', 'labor relations', 'employee relations', 'legislación laboral', 'derecho laboral', 'labor law', 'employment law', 'convenios colectivos', 'convenio colectivo', 'sindicatos', 'sindicato', 'gremios', 'unions', 'desvinculaciones', 'desvinculación', 'terminations', 'conflictos laborales', 'procesos disciplinarios', 'medidas disciplinarias'] },
    performance: { name: 'Gestión del desempeño', terms: ['evaluación de desempeño', 'evaluaciones de desempeño', 'gestión del desempeño', 'performance review', 'performance reviews', 'performance management', 'feedback 360', 'evaluación 360', '360 feedback', 'plan de carrera', 'planes de carrera', 'career path', 'career paths', 'planes de desarrollo', 'PDI', 'calibración', 'calibration', 'promociones'] },
    climateCulture: { name: 'Clima, cultura y engagement', terms: ['clima laboral', 'clima organizacional', 'encuesta de clima', 'encuestas de clima', 'engagement', 'employee engagement', 'eNPS', 'Great Place to Work', 'GPTW', 'cultura organizacional', 'company culture', 'bienestar', 'wellbeing', 'well-being', 'experiencia del empleado', 'employee experience', 'retención de talento', 'retention', 'comunicación interna', 'internal communications', 'diversidad e inclusión', 'DEI'] },
    trainingDev: { name: 'Capacitación y desarrollo', terms: ['capacitación', 'capacitaciones', 'learning and development', 'L&D', 'desarrollo de talento', 'talent development', 'detección de necesidades de capacitación', 'DNC', 'plan de capacitación', 'programas de liderazgo', 'leadership development', 'e-learning', 'LMS', 'mentoring', 'mentoría'] },
    hrMetrics: { name: 'Indicadores de RRHH', terms: ['rotación', 'rotación de personal', 'turnover', 'ausentismo', 'absenteeism', 'headcount', 'dotación', 'indicadores de RRHH', 'KPIs de RRHH', 'HR metrics', 'People Analytics', 'HR analytics', 'tablero de RRHH', 'dashboard de RRHH'] },
    hris: { name: 'Sistemas de RRHH (HRIS)', terms: ['HRIS', 'HCM', 'Workday', 'BambooHR', 'Humand', 'SuccessFactors', 'SAP SuccessFactors', 'Oracle HCM', 'Meta4', 'Buk', 'Factorial', 'Personio', 'Rippling', 'HiBob', 'Hibob', 'Lattice', 'Culture Amp', '15Five', 'Visma'] },
    compensation: { name: 'Compensaciones y beneficios', terms: ['compensaciones', 'compensaciones y beneficios', 'compensation and benefits', 'compensation & benefits', 'C&B', 'total rewards', 'bandas salariales', 'salary bands', 'encuestas salariales', 'encuesta salarial', 'salary survey', 'política salarial', 'política de beneficios', 'paquete de beneficios'] },

    // ---------- Machine Learning Engineer ----------
    mlTraining: { name: 'Entrenamiento de modelos', terms: ['PyTorch', 'TensorFlow', 'Keras', 'JAX', 'scikit-learn', 'sklearn', 'XGBoost', 'LightGBM', 'CatBoost', 'deep learning', 'aprendizaje profundo', 'entrenamiento de modelos', 'model training', 'training de modelos', 'feature engineering', 'ingeniería de features', 'hyperparameter tuning', 'ajuste de hiperparámetros', 'redes neuronales', 'neural networks', 'computer vision', 'visión por computadora', 'series temporales', 'time series', 'sistemas de recomendación', 'recommender systems'] },
    mlCompute: { name: 'GPU y entrenamiento distribuido', terms: ['GPU', 'GPUs', 'CUDA', 'entrenamiento distribuido', 'distributed training', 'Ray', 'DeepSpeed', 'Horovod', 'mixed precision', 'ONNX', 'TensorRT', 'quantization', 'cuantización'] },

    // ---------- AI Consultant ----------
    aiStrategy: { name: 'Estrategia y adopción de IA', terms: ['estrategia de IA', 'AI strategy', 'adopción de IA', 'AI adoption', 'casos de uso de IA', 'AI use cases', 'roadmap de IA', 'AI roadmap', 'transformación digital', 'digital transformation', 'transformación con IA', 'AI transformation', 'IA generativa', 'generative AI', 'GenAI', 'implementación de IA', 'AI implementation', 'automatización con IA', 'AI automation'] },
    consulting: { name: 'Consultoría', terms: ['consultoría', 'consulting', 'consultor', 'consultora', 'consultant', 'advisory', 'asesoramiento', 'diagnóstico', 'assessment', 'workshops', 'talleres', 'business case', 'propuestas', 'recomendaciones', 'clientes enterprise'] },
    aiGovernance: { name: 'Gobierno de IA y gestión del cambio', terms: ['gobierno de IA', 'AI governance', 'IA responsable', 'responsible AI', 'ética de IA', 'AI ethics', 'EU AI Act', 'riesgos de IA', 'AI risk', 'gestión del cambio', 'change management', 'adopción', 'capacitación en IA', 'AI literacy', 'alfabetización en IA'] },
    aiProductivity: { name: 'Herramientas de IA y automatización', terms: ['ChatGPT', 'ChatGPT Enterprise', 'Microsoft Copilot', 'Copilot', 'Copilot Studio', 'Gemini', 'Claude', 'n8n', 'Make.com', 'Zapier', 'Power Automate', 'prompt engineering', 'ingeniería de prompts', 'agentes de IA', 'AI agents', 'asistentes virtuales', 'chatbots'] },

    // ---------- Solutions Engineer ----------
    presales: { name: 'Preventa técnica', terms: ['preventa', 'pre-sales', 'presales', 'solutions engineer', 'sales engineer', 'solutions consultant', 'ingeniero de preventa', 'demos', 'demostraciones', 'POC', 'POCs', 'proof of concept', 'prueba de concepto', 'RFP', 'RFPs', 'RFI', 'propuestas técnicas', 'technical proposals', 'evaluaciones técnicas', 'technical discovery'] },

    // ---------- Arquitecto de software ----------
    archDesign: { name: 'Diseño de sistemas y patrones', terms: ['arquitectura de software', 'software architecture', 'system design', 'diseño de sistemas', 'patrones de diseño', 'design patterns', 'SOLID', 'DDD', 'domain-driven design', 'clean architecture', 'arquitectura hexagonal', 'hexagonal', 'CQRS', 'event sourcing', 'ADR', 'ADRs', 'C4 model', 'modelo C4', 'UML', 'diagramas de arquitectura'] },
    scalability: { name: 'Escalabilidad y resiliencia', terms: ['escalabilidad', 'scalability', 'escalable', 'scalable', 'alta disponibilidad', 'high availability', 'resiliencia', 'resilience', 'tolerancia a fallos', 'fault tolerance', 'caching', 'load balancing', 'balanceo de carga', 'sharding', 'replicación', 'replication', 'circuit breaker', 'rate limiting', 'baja latencia', 'low latency'] },

    // ---------- Tech Lead / Engineering Manager ----------
    techLeadership: { name: 'Liderazgo técnico', terms: ['tech lead', 'technical lead', 'líder técnico', 'líder técnica', 'engineering manager', 'gerente de ingeniería', 'team lead', 'team leader', 'líder de equipo', 'liderazgo técnico', 'technical leadership', 'gestión de equipos', 'team management', 'lideré un equipo', 'lideré el equipo', 'direct reports', 'reportes directos', 'one-on-ones', 'one on ones', 'reuniones 1:1', '1:1'] },
    peopleDev: { name: 'Desarrollo del equipo', terms: ['mentoring', 'mentoría', 'mentoreé', 'coaching', 'onboarding', 'evaluación de desempeño', 'evaluaciones de desempeño', 'performance reviews', 'plan de carrera', 'career growth', 'career ladder', 'contratación', 'hiring', 'entrevistas técnicas', 'technical interviews', 'armé el equipo'] },
    engPractices: { name: 'Prácticas de ingeniería', terms: ['code review', 'code reviews', 'revisión de código', 'revisiones de código', 'pull requests', 'pair programming', 'buenas prácticas', 'best practices', 'estándares de código', 'coding standards', 'deuda técnica', 'technical debt', 'tech debt', 'refactoring', 'refactorización', 'RFC', 'RFCs', 'postmortems', 'documentación técnica'] },
    engDelivery: { name: 'Planificación y entregas', terms: ['roadmap', 'roadmap técnico', 'estimaciones', 'estimation', 'priorización', 'prioritization', 'OKRs', 'métricas DORA', 'DORA', 'lead time', 'deployment frequency', 'sprint planning', 'release planning', 'planificación de releases', 'capacidad del equipo'] },

    // ---------- Platform Engineer ----------
    platformDev: { name: 'Plataforma interna para desarrolladores', terms: ['platform engineering', 'platform engineer', 'plataforma interna', 'internal developer platform', 'IDP', 'developer platform', 'Backstage', 'golden paths', 'golden path', 'self-service', 'autoservicio', 'developer experience', 'DevEx', 'DX', 'service catalog', 'catálogo de servicios', 'Crossplane', 'templates de servicios', 'paved road'] },

    // ---------- Analytics Engineer ----------
    analyticsEng: { name: 'dbt y capa semántica', terms: ['dbt', 'dbt Core', 'dbt Cloud', 'SQLMesh', 'Dataform', 'analytics engineering', 'analytics engineer', 'capa semántica', 'semantic layer', 'LookML', 'metrics layer', 'Cube.dev', 'modelos de datos', 'data models', 'transformaciones en SQL', 'SQL transformations'] },

    // ---------- Videojuegos ----------
    gameEngine: { name: 'Motor de videojuegos', terms: ['Unity', 'Unity 3D', 'Unity3D', 'Unreal', 'Unreal Engine', 'UE4', 'UE5', 'Godot', 'GameMaker', 'Cocos2d', 'Cocos Creator', 'Defold', 'motor de videojuegos', 'game engine'] },
    gameLang: { name: 'Lenguaje para juegos', terms: ['C#', 'C++', 'Blueprints', 'GDScript', 'Lua'] },
    gameplay: { name: 'Programación de gameplay', terms: ['gameplay', 'programación de gameplay', 'gameplay programming', 'gameplay programmer', 'mecánicas de juego', 'game mechanics', 'physics engine', 'Rigidbody', 'IA de enemigos', 'enemy AI', 'pathfinding', 'NavMesh', 'behavior trees', 'árboles de comportamiento', 'character controller', 'controlador de personaje', 'collision detection', 'detección de colisiones', 'game loop'] },
    gamePerf: { name: 'Optimización de juegos', terms: ['profiling', 'profiler', 'Unity Profiler', 'Unreal Insights', 'frame rate', 'FPS', 'draw calls', 'batching', 'object pooling', 'occlusion culling', 'garbage collection', 'gestión de memoria', 'memory management', 'optimización de rendimiento', 'performance optimization'] },
    gamePortfolio: { name: 'Portfolio y juegos publicados', terms: ['portfolio', 'portafolio', 'itch.io', 'Steam', 'game jam', 'game jams', 'Global Game Jam', 'Ludum Dare', 'juegos publicados', 'juego publicado', 'published games', 'demo jugable', 'playable demo', 'Google Play', 'App Store'] },
    gameVcs: { name: 'Control de versiones', terms: ['Git', 'GitHub', 'GitLab', 'Plastic SCM', 'Unity Version Control', 'Perforce', 'Helix Core', 'SVN'] },
    gamePlatforms: { name: 'Plataformas', terms: ['juegos mobile', 'mobile games', 'consolas', 'consoles', 'PlayStation', 'PS4', 'PS5', 'Xbox', 'Nintendo Switch', 'Steam Deck', 'WebGL', 'realidad virtual', 'VR', 'Meta Quest', 'Oculus', 'realidad aumentada', 'AR'] },
    multiplayer: { name: 'Multijugador', terms: ['multiplayer', 'multijugador', 'netcode', 'Photon', 'Mirror', 'Netcode for GameObjects', 'Fish-Net', 'replication', 'replicación de red', 'dedicated servers', 'servidores dedicados', 'PlayFab', 'Nakama', 'matchmaking'] },
    gameSdks: { name: 'Monetización y analítica', terms: ['monetización', 'monetization', 'in-app purchases', 'compras in-app', 'IAP', 'AdMob', 'Unity Ads', 'ironSource', 'AppLovin', 'GameAnalytics', 'LiveOps', 'live ops', 'Firebase'] },
    gameUI: { name: 'UI del juego', terms: ['UI de juego', 'game UI', 'HUD', 'UI Toolkit', 'UMG', 'uGUI', 'Unity UI', 'menús del juego'] },

    gameTesting: { name: 'Testing de videojuegos', terms: ['game testing', 'testing de videojuegos', 'QA de videojuegos', 'game tester', 'tester de videojuegos', 'game QA', 'playtesting', 'playtest', 'playtests', 'casos de prueba', 'test cases', 'planes de prueba', 'test plans'] },
    gameCert: { name: 'Certificación de consolas', terms: ['TRC', 'TCR', 'XR requirements', 'lotcheck', 'certificación de consolas', 'console certification', 'requisitos de plataforma', 'platform requirements', 'first-party', 'PlayStation', 'Xbox', 'Nintendo'] },
    compatTesting: { name: 'Compatibilidad y rendimiento', terms: ['compatibility testing', 'pruebas de compatibilidad', 'testing de compatibilidad', 'device testing', 'pruebas en dispositivos', 'testing de rendimiento', 'performance testing', 'FPS', 'crashes', 'crash', 'memory leaks', 'fugas de memoria'] },
    gameKnowledge: { name: 'Conocimiento de la industria', terms: ['videojuegos', 'video games', 'videogames', 'gaming', 'industria de videojuegos', 'game industry', 'gamer'] },
    gameLocalization: { name: 'Localización', terms: ['localización', 'localization', 'LQA', 'pruebas lingüísticas', 'linguistic testing'] },
    gameAutomation: { name: 'Automatización en juegos', terms: ['GameDriver', 'AltTester', 'Airtest', 'Unity Test Framework', 'Gauntlet', 'automated testing', 'test automation', 'automatización de pruebas'] },

    gameDesign: { name: 'Diseño de mecánicas y sistemas', terms: ['game design', 'game designer', 'diseño de juegos', 'diseño de videojuegos', 'diseño de mecánicas', 'mechanics design', 'systems design', 'diseño de sistemas de juego', 'core loop', 'game feel', 'mecánicas de juego', 'game mechanics'] },
    gdd: { name: 'Documentación de diseño (GDD)', terms: ['GDD', 'game design document', 'documento de diseño', 'documentación de diseño', 'design docs', 'one-pager', 'Machinations'] },
    levelDesign: { name: 'Diseño de niveles', terms: ['level design', 'diseño de niveles', 'level designer', 'blockout', 'greyboxing', 'grayboxing', 'whitebox', 'player flow', 'flujo del jugador', 'pacing'] },
    gameBalance: { name: 'Balance y economía del juego', terms: ['balanceo', 'game balance', 'balancing', 'economía del juego', 'game economy', 'economy design', 'curva de dificultad', 'difficulty curve', 'progresión del jugador', 'player progression', 'tuning'] },
    gamePrototype: { name: 'Prototipado', terms: ['prototipo jugable', 'playable prototype', 'prototipado rápido', 'rapid prototyping', 'paper prototype', 'paper prototyping', 'prototipado de mecánicas', 'prototipos'] },
    playerMetrics: { name: 'Métricas de jugadores', terms: ['métricas de jugadores', 'player metrics', 'retención', 'retention', 'D1', 'D7', 'D30', 'DAU', 'MAU', 'ARPU', 'ARPDAU', 'LTV', 'telemetría', 'telemetry', 'GameAnalytics'] },
    narrative: { name: 'Narrativa', terms: ['narrative design', 'diseño narrativo', 'narrativa', 'worldbuilding', 'guion de videojuegos', 'diálogos', 'dialogue', 'quests', 'misiones', 'Twine', 'Ink', 'articy'] },

    shaders: { name: 'Shaders', terms: ['shaders', 'shader', 'HLSL', 'GLSL', 'Shader Graph', 'Amplify Shader', 'ShaderLab', 'Material Editor', 'compute shaders', 'node-based shaders'] },
    vfx: { name: 'Efectos visuales (VFX)', terms: ['VFX', 'efectos visuales', 'visual effects', 'partículas', 'particles', 'particle systems', 'Niagara', 'VFX Graph', 'Shuriken', 'PopcornFX'] },
    assetOptimization: { name: 'Optimización de assets', terms: ['LOD', 'LODs', 'draw calls', 'batching', 'texture atlas', 'atlas de texturas', 'optimización de assets', 'asset optimization', 'polycount', 'texture compression', 'compresión de texturas', 'mipmaps', 'GPU profiling', 'RenderDoc', 'PIX'] },
    taTools: { name: 'Herramientas y scripting de arte', terms: ['editor tools', 'herramientas de editor', 'editor scripting', 'art pipeline', 'pipelines de arte', 'pipeline de arte', 'MaxScript', 'MEL', 'PyMEL', 'bpy', 'Editor Utility Widgets', 'tools de arte'] },
    dcc: { name: 'Software 3D', terms: ['Blender', 'Maya', '3ds Max', 'Houdini', 'Substance Painter', 'Substance Designer', 'ZBrush', 'Marmoset', 'SpeedTree', 'Cinema 4D'] },
    gameRendering: { name: 'Rendering', terms: ['rendering', 'render pipeline', 'URP', 'HDRP', 'Lumen', 'Nanite', 'lighting', 'iluminación', 'post-processing', 'post-procesado', 'PBR', 'ray tracing'] },
    rigging: { name: 'Rigging y animación', terms: ['rigging', 'skinning', 'Mecanim', 'Control Rig', 'Animation Blueprint', 'motion capture', 'mocap', 'inverse kinematics', 'retargeting', 'animación 3D', '3D animation'] },

    // ---------- Scrum Master ----------
    scrum: { name: 'Scrum y ceremonias', terms: ['Scrum', 'Scrum Master', 'ceremonias', 'ceremonias ágiles', 'daily', 'dailies', 'daily standup', 'sprint planning', 'planificación del sprint', 'sprint review', 'retrospectivas', 'retrospectiva', 'retrospectives', 'refinamiento', 'refinement'] },
    agileFrameworks: { name: 'Marcos ágiles', terms: ['Kanban', 'Scaled Agile', 'Scaled Agile Framework', 'Large-Scale Scrum', 'Lean', 'Scrumban', 'Agile', 'ágil', 'metodologías ágiles', 'transformación ágil', 'agile transformation'] },
    agileCerts: { name: 'Certificaciones ágiles', terms: ['PSM', 'PSM I', 'CSM', 'Certified ScrumMaster', 'Professional Scrum Master', 'PSPO', 'CSPO', 'ICP-ACC', 'SAFe Agilist', 'KMP', 'PMI-ACP'] },
    agileMetrics: { name: 'Métricas ágiles', terms: ['velocity', 'burndown', 'burnup', 'lead time', 'cycle time', 'throughput', 'métricas ágiles', 'agile metrics', 'cumulative flow', 'flujo acumulado'] },
    facilitation: { name: 'Facilitación y coaching', terms: ['facilitación', 'facilitation', 'facilitador', 'facilitator', 'coaching', 'agile coach', 'coach ágil', 'impedimentos', 'impediments', 'resolución de conflictos', 'conflict resolution', 'mejora continua', 'continuous improvement'] }
};

const req = (group, weight) => ({ ...group, weight });

export const ROLE_REQUIREMENTS = {
    FULL_STACK: [
        req(G.jsTs, 3), req(G.frontendFw, 3), req(G.backend, 3), req(G.database, 3),
        req(G.apis, 2), req(G.git, 2), req(G.devTesting, 2), req(G.cloud, 2),
        req(G.htmlCss, 1), req(G.cicd, 1), req(G.containers, 1), req(G.auth, 1), req(G.agile, 1)
    ],
    FRONTEND: [
        req(G.jsTs, 3), req(G.frontendFw, 3), req(G.htmlCss, 3),
        req(G.frontTesting, 2), req(G.git, 2), req(G.apis, 2), req(G.a11yResponsive, 2),
        req(G.stateMgmt, 1), req(G.webPerf, 1), req(G.buildTools, 1), req(G.design, 1), req(G.agile, 1)
    ],
    BACKEND: [
        req(G.backendLang, 3), req(G.sql, 3), req(G.apis, 3),
        req(G.backendFw, 2), req(G.auth, 2), req(G.devTesting, 2), req(G.git, 2), req(G.cloud, 2),
        req(G.containers, 1), req(G.cicd, 1), req(G.nosqlCache, 1), req(G.architecture, 1)
    ],
    DATA_ENGINEER: [
        req(G.dataLang, 3), req(G.sql, 3), req(G.etl, 3),
        req(G.bigData, 2), req(G.warehouse, 2), req(G.cloudProvider, 2),
        req(G.dataModeling, 1), req(G.dataQuality, 1), req(G.git, 1), req(G.containers, 1)
    ],
    CLOUD: [
        req(G.cloudProvider, 3), req(G.iac, 3),
        req(G.containers, 2), req(G.cicd, 2), req(G.networking, 2), req(G.linux, 2),
        req(G.monitoring, 1), req(G.cloudSecurity, 1), req(G.serverless, 1), req(G.finops, 1)
    ],
    MLOPS: [
        req(G.python, 3), req(G.mlFw, 3), req(G.mlDeploy, 3),
        req(G.containers, 2), req(G.cicd, 2), req(G.cloudProvider, 2),
        req(G.mlMonitoring, 1), req(G.etl, 1), req(G.git, 1)
    ],
    QA_AUTOMATION: [
        req(G.e2eTools, 3), req(G.qaLang, 3),
        req(G.apiTesting, 2), req(G.cicd, 2), req(G.git, 2), req(G.testDesign, 2),
        req(G.unitFw, 1), req(G.bdd, 1), req(G.perfTesting, 1), req(G.testMgmt, 1), req(G.agile, 1)
    ],
    QA_MANUAL: [
        req(G.testDesign, 3), req(G.testTypes, 3),
        req(G.bugReporting, 2), req(G.testMgmt, 2), req(G.agile, 2),
        req(G.apiTesting, 1), req(G.sql, 1), req(G.a11yResponsive, 1), req(G.mobile, 1)
    ],
    AI_ENGINEER: [
        req(G.fdeLang, 3), req(G.llmApis, 3), req(G.rag, 3),
        req(G.aiAgents, 2), req(G.llmEvals, 2), req(G.apis, 2), req(G.git, 2),
        req(G.backendFw, 1), req(G.cloud, 1), req(G.containers, 1), req(G.fineTuning, 1)
    ],
    CRM: [
        req(G.crmPlatforms, 3), req(G.crmCustomization, 3),
        req(G.crmProcesses, 2), req(G.integrations, 2), req(G.dataBasic, 2),
        req(G.crmCerts, 1), req(G.dataMigration, 1), req(G.stakeholders, 1), req(G.docTools, 1)
    ],
    SAP: [
        req(G.sapCore, 3), req(G.sapModules, 3),
        req(G.erpProcesses, 2), req(G.erpProjects, 2), req(G.sapTech, 2), req(G.stakeholders, 2),
        req(G.sapCerts, 1), req(G.uat, 1), req(G.sql, 1)
    ],
    PRODUCT_OWNER: [
        req(G.backlog, 3), req(G.scrum, 3),
        req(G.stakeholders, 2), req(G.strategy, 2), req(G.uat, 2),
        req(G.poCerts, 1), req(G.metrics, 1), req(G.discovery, 1), req(G.docTools, 1)
    ],
    PROJECT_MANAGER: [
        req(G.pmCore, 3), req(G.stakeholders, 3),
        req(G.pmBudget, 2), req(G.riskMgmt, 2), req(G.pmMethods, 2), req(G.pmTools, 2), req(G.statusReporting, 2),
        req(G.pmCerts, 1), req(G.dataBasic, 1)
    ],
    // ---------- Puestos en tendencia (dic 2026) ----------
    // ML Engineer entrena modelos; AI Engineer construye productos con LLMs.
    ML_ENGINEER: [
        req(G.python, 3), req(G.mlTraining, 3), req(G.mlDeploy, 2),
        req(G.dataScienceLibs, 2), req(G.sql, 2), req(G.git, 2), req(G.stats, 1),
        req(G.mlCompute, 1), req(G.bigData, 1), req(G.mlMonitoring, 1), req(G.containers, 1)
    ],
    AI_CONSULTANT: [
        req(G.aiStrategy, 3), req(G.consulting, 3),
        req(G.aiProductivity, 2), req(G.llmApis, 2), req(G.stakeholders, 2), req(G.aiGovernance, 2),
        req(G.processModeling, 1), req(G.metrics, 1), req(G.pmCore, 1)
    ],
    SOLUTIONS_ENGINEER: [
        req(G.presales, 3), req(G.integrations, 3),
        req(G.customerFacing, 2), req(G.cloud, 2), req(G.fdeLang, 2), req(G.onsite, 2),
        req(G.auth, 1), req(G.architecture, 1), req(G.crmPlatforms, 1), req(G.appliedAi, 1)
    ],
    SOFTWARE_ARCHITECT: [
        req(G.archDesign, 3), req(G.architecture, 3),
        req(G.scalability, 2), req(G.cloudProvider, 2), req(G.backendLang, 2), req(G.database, 2), req(G.techLeadership, 2),
        req(G.threatModeling, 1), req(G.iac, 1), req(G.monitoring, 1), req(G.engPractices, 1)
    ],
    TECH_LEAD: [
        req(G.techLeadership, 3), req(G.peopleDev, 3),
        req(G.engPractices, 2), req(G.engDelivery, 2), req(G.backendLang, 2), req(G.architecture, 2),
        req(G.agile, 1), req(G.stakeholders, 1), req(G.cicd, 1)
    ],
    PLATFORM_ENGINEER: [
        req(G.platformDev, 3), req(G.orchestration, 3),
        req(G.iac, 2), req(G.cicd, 2), req(G.gitops, 2), req(G.cloudProvider, 2),
        req(G.monitoring, 1), req(G.devopsScripting, 1), req(G.containerSec, 1), req(G.finops, 1)
    ],
    ANALYTICS_ENGINEER: [
        req(G.analyticsEng, 3), req(G.sql, 3),
        req(G.dataModeling, 2), req(G.warehouse, 2), req(G.biTools, 2), req(G.git, 2),
        req(G.dataQuality, 1), req(G.etl, 1), req(G.python, 1), req(G.stakeholders, 1)
    ],
    // ---------- Videojuegos ----------
    GAME_DEV: [
        req(G.gameEngine, 3), req(G.gameLang, 3), req(G.gameplay, 3),
        req(G.gamePerf, 2), req(G.gamePortfolio, 2), req(G.gameVcs, 2), req(G.gamePlatforms, 2),
        req(G.multiplayer, 1), req(G.gameSdks, 1), req(G.gameUI, 1)
    ],
    GAME_QA: [
        req(G.gameTesting, 3), req(G.bugReporting, 3),
        req(G.testTypes, 2), req(G.gameCert, 2), req(G.compatTesting, 2), req(G.gameKnowledge, 2),
        req(G.gameLocalization, 1), req(G.gameAutomation, 1), req(G.gameEngine, 1), req(G.gamePlatforms, 1)
    ],
    GAME_DESIGNER: [
        req(G.gameDesign, 3), req(G.gdd, 3),
        req(G.levelDesign, 2), req(G.gameBalance, 2), req(G.gamePrototype, 2), req(G.gamePortfolio, 2),
        req(G.gameEngine, 1), req(G.playerMetrics, 1), req(G.narrative, 1), req(G.gameSdks, 1)
    ],
    TECH_ARTIST: [
        req(G.shaders, 3), req(G.gameEngine, 3),
        req(G.vfx, 2), req(G.assetOptimization, 2), req(G.taTools, 2), req(G.dcc, 2),
        req(G.gameRendering, 1), req(G.rigging, 1), req(G.gamePortfolio, 1)
    ],
    // ---------- Recursos Humanos ----------
    IT_RECRUITER: [
        req(G.recruiting, 3), req(G.itProfiles, 3),
        req(G.sourcing, 2), req(G.recruitingSoftware, 2), req(G.interviewing, 2), req(G.recruitingMetrics, 2),
        req(G.hiringManagers, 1), req(G.employerBranding, 1), req(G.onboarding, 1)
    ],
    HRBP: [
        req(G.hrGeneralist, 3), req(G.laborRelations, 3),
        req(G.performance, 2), req(G.climateCulture, 2), req(G.trainingDev, 2), req(G.hrMetrics, 2),
        req(G.hris, 1), req(G.compensation, 1), req(G.recruiting, 1), req(G.onboarding, 1)
    ],
    // ---------- Ciberseguridad ----------
    SOC_ANALYST: [
        req(G.siem, 3), req(G.alertTriage, 3), req(G.incident, 3),
        req(G.logSources, 2), req(G.netSec, 2), req(G.threatIntel, 2), req(G.osOffice, 2),
        req(G.secScripting, 1), req(G.socCerts, 1), req(G.cloudProvider, 1)
    ],
    PENTESTER: [
        req(G.pentest, 3), req(G.webAppSec, 3), req(G.netSec, 2),
        req(G.secScripting, 2), req(G.adAttacks, 2), req(G.secReporting, 2),
        req(G.offensiveCerts, 1), req(G.ctf, 1), req(G.cloudProvider, 1), req(G.apis, 1)
    ],
    APPSEC: [
        req(G.secureDev, 3), req(G.webAppSec, 3), req(G.cicd, 3),
        req(G.backendLang, 2), req(G.threatModeling, 2), req(G.auth, 2), req(G.containerSec, 2),
        req(G.git, 1), req(G.cloudSecurity, 1), req(G.secReporting, 1)
    ],
    CLOUD_SECURITY: [
        req(G.cloudProvider, 3), req(G.cloudSecurity, 3), req(G.cspm, 2),
        req(G.iac, 2), req(G.networking, 2), req(G.containerSec, 2), req(G.monitoring, 2),
        req(G.compliance, 1), req(G.incident, 1), req(G.cloudSecCerts, 1), req(G.secScripting, 1)
    ],
    GRC: [
        req(G.compliance, 3), req(G.riskMgmt, 3),
        req(G.secPolicies, 2), req(G.audits, 2), req(G.secBase, 2),
        req(G.grcCerts, 1), req(G.privacy, 1), req(G.docTools, 1), req(G.stakeholders, 1)
    ],
    PRODUCT_MANAGER: [
        req(G.strategy, 3), req(G.metrics, 3), req(G.discovery, 3),
        req(G.backlog, 2), req(G.agile, 2),
        req(G.design, 1), req(G.stakeholders, 1), req(G.dataBasic, 1), req(G.techLiteracy, 1)
    ],
    // SDET: más desarrollador que QA. Programar y construir el framework pesa más
    // que en QA Automation, y los tests tienen que correr en el pipeline.
    SDET: [
        req(G.qaLang, 3), req(G.testFramework, 3), req(G.e2eTools, 3), req(G.cicd, 3),
        req(G.apiTesting, 2), req(G.unitFw, 2), req(G.git, 2), req(G.containers, 2),
        req(G.contractMocks, 1), req(G.perfTesting, 1), req(G.cloud, 1), req(G.sql, 1)
    ],
    // Forward Deployed Engineer: programa en serio, pero embebido con el cliente.
    FDE: [
        req(G.fdeLang, 3), req(G.integrations, 3), req(G.customerFacing, 3),
        req(G.sql, 2), req(G.cloud, 2), req(G.appliedAi, 2), req(G.git, 2),
        req(G.containers, 1), req(G.onsite, 1), req(G.frontendFw, 1)
    ],
    MOBILE: [
        req(G.mobileFw, 3), req(G.mobileLang, 3),
        req(G.apis, 2), req(G.mobileNative, 2), req(G.git, 2), req(G.mobileTesting, 2),
        req(G.mobileStores, 1), req(G.stateMgmt, 1), req(G.cicd, 1), req(G.a11yResponsive, 1), req(G.agile, 1)
    ],
    FINTECH: [
        req(G.backendLang, 3), req(G.sql, 3), req(G.finDomain, 3),
        req(G.apis, 2), req(G.auth, 2), req(G.devTesting, 2), req(G.finCompliance, 2), req(G.git, 2),
        req(G.transactions, 1), req(G.cloud, 1), req(G.containers, 1), req(G.agile, 1)
    ],
    DEVOPS_SRE: [
        req(G.cicd, 3), req(G.orchestration, 3), req(G.cloudProvider, 3),
        req(G.iac, 2), req(G.monitoring, 2), req(G.linux, 2), req(G.devopsScripting, 2),
        req(G.sre, 1), req(G.gitops, 1), req(G.networking, 1), req(G.cloudSecurity, 1)
    ],
    DATA_ANALYST: [
        req(G.sql, 3), req(G.biTools, 3), req(G.spreadsheets, 2),
        req(G.dataViz, 2), req(G.metrics, 2), req(G.python, 2),
        req(G.stats, 1), req(G.warehouse, 1), req(G.stakeholders, 1)
    ],
    DATA_SCIENTIST: [
        req(G.python, 3), req(G.mlFw, 3), req(G.stats, 3),
        req(G.sql, 2), req(G.dataScienceLibs, 2), req(G.dataViz, 2),
        req(G.nlpLlm, 1), req(G.mlDeploy, 1), req(G.bigData, 1), req(G.git, 1)
    ],
    BUSINESS_ANALYST: [
        req(G.elicitation, 3), req(G.backlog, 3),
        req(G.processModeling, 2), req(G.stakeholders, 2), req(G.dataBasic, 2), req(G.agile, 2),
        req(G.uat, 1), req(G.docTools, 1), req(G.apis, 1)
    ],
    UX_UI: [
        req(G.designTools, 3), req(G.prototyping, 3), req(G.uxResearch, 3),
        req(G.designSystem, 2), req(G.a11yResponsive, 2), req(G.portfolio, 2),
        req(G.htmlCss, 1), req(G.metrics, 1), req(G.agile, 1)
    ],
    SCRUM_MASTER: [
        req(G.scrum, 3), req(G.facilitation, 3),
        req(G.agileFrameworks, 2), req(G.agileCerts, 2), req(G.agileMetrics, 2),
        req(G.docTools, 1), req(G.stakeholders, 1)
    ],
    IT_SUPPORT: [
        req(G.helpdesk, 3), req(G.osOffice, 3),
        req(G.identity, 2), req(G.networking, 2), req(G.itsm, 2),
        req(G.hardwareIT, 1), req(G.linux, 1), req(G.cloudProvider, 1)
    ]
};

/**
 * Habilidades blandas, con sinónimos en español y en inglés.
 * Se muestran como referencia: no suman al puntaje.
 */
export const SOFT_SKILLS = [
    { name: 'Comunicación', terms: ['comunicación', 'communication', 'comunicar', 'comunicativo', 'presentaciones', 'presentations'] },
    { name: 'Trabajo en equipo', terms: ['trabajo en equipo', 'teamwork', 'team player', 'colaboración', 'collaboration', 'colaborativo', 'colaboré', 'colaboro', 'colaborar', 'equipo', 'equipos', 'equipos multidisciplinarios', 'cross-functional', 'multidisciplinario'] },
    { name: 'Resolución de problemas', terms: ['resolución de problemas', 'problem solving', 'problem-solving', 'resolver problemas', 'solución de problemas'] },
    { name: 'Liderazgo', terms: ['liderazgo', 'leadership', 'lideré', 'líder', 'lead', 'mentoring', 'mentoría', 'mentor', 'coordiné', 'coordinación'] },
    { name: 'Adaptabilidad', terms: ['adaptabilidad', 'adaptability', 'flexibilidad', 'flexibility', 'adaptación'] },
    { name: 'Aprendizaje continuo', terms: ['aprendizaje continuo', 'continuous learning', 'autodidacta', 'self-taught', 'ganas de aprender', 'eager to learn'] },
    { name: 'Proactividad', terms: ['proactividad', 'proactivo', 'proactiva', 'proactive', 'iniciativa', 'initiative'] },
    { name: 'Pensamiento crítico', terms: ['pensamiento crítico', 'critical thinking', 'pensamiento analítico', 'analytical', 'analítico', 'analítica'] },
    { name: 'Organización', terms: ['organización', 'organizado', 'organized', 'gestión del tiempo', 'time management', 'planificación'] },
    { name: 'Empatía', terms: ['empatía', 'empathy', 'empático'] },
    { name: 'Creatividad', terms: ['creatividad', 'creativity', 'creativo', 'creative'] },
    { name: 'Orientación al cliente', terms: ['orientación al cliente', 'customer focus', 'atención al cliente', 'customer service', 'cliente', 'clientes'] }
];
