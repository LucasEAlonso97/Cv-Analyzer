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
    techLiteracy: { name: 'Base técnica', terms: ['API', 'APIs', 'IA', 'AI', 'inteligencia artificial', 'arquitectura', 'técnico', 'technical', 'desarrollo', 'development', 'SaaS'] }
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
    CYBERSECURITY: [
        req(G.secBase, 3), req(G.pentest, 2), req(G.siem, 2), req(G.netSec, 2),
        req(G.compliance, 2), req(G.secScripting, 2),
        req(G.incident, 1), req(G.cloudSecurity, 1), req(G.cloudProvider, 1)
    ],
    PRODUCT_MANAGER: [
        req(G.strategy, 3), req(G.metrics, 3), req(G.discovery, 3),
        req(G.backlog, 2), req(G.agile, 2),
        req(G.design, 1), req(G.stakeholders, 1), req(G.dataBasic, 1), req(G.techLiteracy, 1)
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
