export type Locale = 'en' | 'es';

export interface EducationEntry {
  year: string;
  title: string;
  institution: string;
  description: string;
  /** What this stage delivered, as one phrase (no final stop) for the hero. */
  headline?: string;
  narrative?: string;
  learnings?: string[];
  icon?: string;
  /** Set on a stage where Santiago founded something (not a job or a degree). */
  role?: 'founder';
}

export interface ProjectData {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'in-progress';
  statusColor: 'green' | 'yellow';
  technologies: string[];
  features: string[];
  links: {
    github?: string;
    /** Live site or demo. */
    demo?: string;
    /** Internal page that explains how it is built (for work whose code is private). */
    caseStudy?: string;
  };
  /** A screenshot shown on the project's plate (in /public/work). */
  media?: { src: string; alt: string };
  /** Set when Santiago founded the project, not only built it. */
  role?: 'founder';
}

export interface ServiceData {
  id: string;
  title: string;
  description: string;
  features: string[];
  technologies: string[];
}

export interface ProcessPhase {
  step: string;
  title: string;
  description: string;
}

export interface ContactMethod {
  type: 'email' | 'github' | 'linkedin';
  label: string;
  value: string;
  url: string;
}

export interface BioData {
  shortDescription: string;
  fullDescription: string;
  skills: Record<string, string[]>;
  tagline: string;
}

export interface PortfolioContent {
  about: {
    title: string;
    subtitle: string;
    description: string;
    bio: BioData;
    education: EducationEntry[];
    cvLink: string;
  };
  projects: ProjectData[];
  services: ServiceData[];
  contact: {
    title: string;
    subtitle: string;
    description: string;
    email: string;
    location: string;
    availability: string;
    channels: ContactMethod[];
  };
  process: ProcessPhase[];
}

const contentEN: PortfolioContent = {
  about: {
    title: 'About Me',
    subtitle: 'My educational and professional journey',
    description:
      'A combination of specialized technical training and passion for data that allows me to transform complex information into useful solutions.',
    bio: {
      shortDescription: 'Hello. I\'m Santi.\n\nMy journey started in 2020 learning networks and hardware. Today, in 2026, I work as a Data Scientist at Qaleon Solutions, building AI-powered data systems that process millions of records.\n\nI\'m a data scientist at Qaleon Solutions, where I build AI systems that validate documents, speed up databases and automate repetitive work for clients in several sectors, using Python and Docker. I came in from networks and hardware and stayed for data and AI. I also founded Makineo, a platform for Spain\'s electronic music scene.\n\nThe common thread across all of it: data, automation, and making complex systems work reliably.',
      fullDescription: 'I combine solid engineering foundations with hands-on specialization in AI and data science. At Qaleon I work across the full data stack: from raw ingestion and ETL orchestration to ML model deployment and RAG systems, always in production, always with real business impact.',
      tagline: 'Passionate about Data',
      skills: {
        'Languages': ['Python', 'SQL', 'TypeScript'],
        'Frameworks': ['FastAPI'],
        'Libraries': ['Pandas', 'Scikit-learn', 'LangChain', 'LangGraph'],
        'Tools & Databases': ['PostgreSQL', 'ClickHouse', 'Docker', 'Git', 'Apache Airflow', 'FAISS', 'Ollama'],
        'Specializations': ['Machine Learning', 'ETL Pipelines', 'RAG Systems', 'Vision Models', 'Data Analysis'],
      },
    },
    education: [
      {
        year: '2020-2021',
        title: 'Intermediate Degree in Microcomputer Systems and Networks',
        institution: 'IES Fernando Wirtz',
        description: 'Fundamentals in networks, hardware, and basic software.',
        icon: '📚',
        narrative: 'My first step in the tech world was understanding networks. The foundations I learned here became the base for everything that came after.',
        learnings: ['Networks & Connectivity', 'Hardware & Components', 'Operating Systems', 'Infrastructure Configuration'],
      },
      {
        year: '2021',
        title: 'Internal Technical Support and System Maintenance',
        institution: 'Qindel Group, A Coruña',
        description: 'Applied technical foundations in a professional environment.',
        icon: '🔧',
        narrative: 'This is where theory became practice. I applied everything I learned and discovered the reality of managing systems in production.',
        learnings: ['Technical Support', 'System Administration', 'Problem Solving', 'Real-world Troubleshooting'],
      },
      {
        year: '2022-2024',
        title: 'Higher Degree in Multiplatform Application Development',
        institution: 'CPR Afundación Abanca',
        description: 'Software development, programming, databases, and interface design.',
        icon: '🎨',
        narrative: 'This is where everything connected. I learned to build real systems: not just code, but architecture, databases, APIs, and interfaces.',
        learnings: ['Software Architecture', 'Database Design', 'API Development', 'User Interface Design', 'Full Stack Development'],
      },
      {
        year: '2024-2025',
        title: 'Specialization in Artificial Intelligence and Big Data',
        institution: 'IES Fernando Wirtz',
        description: 'Specialization in AI techniques, machine learning, and big data analysis.',
        icon: '🤖',
        narrative: 'Where my journey converges. Combining all my previous skills into AI and data science. Data pipelines, machine learning models, and modern analysis techniques.',
        learnings: ['Machine Learning', 'Deep Learning', 'Data Engineering', 'Big Data Processing', 'Predictive Modeling'],
      },
      {
        year: 'June 2025',
        title: 'Founder of Makineo',
        institution: 'Makineo',
        description: 'Founded a full-stack platform for the Spanish electronic music scene that lists 900+ upcoming experiences.',
        icon: '🎛️',
        role: 'founder',
        learnings: ['Nuxt', 'Vue', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Capacitor', 'Playwright'],
      },
      {
        year: '2025-2026',
        title: 'Data Scientist at Qaleon Solutions',
        institution: 'Qaleon Solutions - AI Consulting, Madrid',
        description: 'Multi-project role delivering solutions across several sectors, including a multinational client: 30,000+ documents and 20M+ data records processed. Owns the prior research, sourcing of the resources each solution needs, support and upkeep of the infrastructure, and ISO 27001 compliance. Built an automated document-validation system (OCR, embedder, LLM, Airflow) that went from about 500 documents a day by hand to 2,000+ an hour at 96% accuracy, and moved a database to ClickHouse, cutting queries from 40+ seconds to 1.5.',
        icon: '🚀',
        headline: 'Multi-project solutions for clients across several sectors, including a multinational: 30,000+ documents and 20M+ data records processed',
        narrative: 'From education to production. The main piece is an automated document-validation system. Before, one person validated about 500 documents a day by hand; now it runs 2,000+ an hour at 96% accuracy and people only review what the system doubts. It uses OCR to pull out text and context, an embedder, an LLM that validates the content and an Airflow ETL, with prompt caching to keep cost and latency down. The hard part was the data flow, the exceptions and a dynamic data model that handles different document types without losing real validation. I also decided on and carried out the move of a database to ClickHouse and, with query tuning, went from 40+ seconds to 1.5. Around it: RAG, vision models, agents with LangGraph and ISO 27001 compliance.',
        learnings: ['RAG System Development', 'Database Query Optimization', 'Vision Models for Detection & Classification', 'Sentiment Analysis', 'ETL Orchestration with Airflow', 'Docker Containerization', 'Production Environments', 'ISO 27001 Compliance', 'Infrastructure Support', 'Client Collaboration', 'AI Agents (LangGraph)', 'OCR + LLM Document Validation', 'Prompt Caching', 'ClickHouse Migration', 'Task Management at Scale'],
      },
    ],
    cvLink: '/cv/santiago-fernandez-cv-en.pdf',
  },

  projects: [
    {
      id: 'makineo',
      title: 'Makineo',
      description:
        'Full-stack platform for the Spanish electronic music scene. Lists 900+ upcoming experiences in 21 cities with a custom admin panel, AI-assisted scraping to ingest events, a FastAPI backend, a native mobile shell and an automated E2E test suite. Built to run cheap: low-cost embedders and cached, controlled queries.',
      status: 'completed',
      statusColor: 'green',
      technologies: ['Nuxt', 'Vue', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Capacitor', 'Playwright'],
      features: ['900+ upcoming experiences', 'AI-assisted event scraping, dedup and publishing', 'Built to run cheap: low-cost embedders, cached queries', 'Native mobile shell (Capacitor) + E2E tests'],
      links: {
        demo: 'https://makineo.es',
        caseStudy: '/makineo',
      },
      media: { src: '/work/makineo.jpg', alt: 'Makineo home page: the tagline, live counters and a wall of event posters' },
      role: 'founder',
    },
    {
      id: 'punch',
      title: 'Punch',
      description:
        'UI/UX reviewer: paste a URL, it opens the page in a real browser, measures SEO, accessibility, AI-search visibility and Web Vitals, and a vision model annotates the screenshot like a desk critic.',
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['Python', 'FastAPI', 'Nuxt 3', 'PostgreSQL', 'Redis', 'Playwright', 'Claude'],
      features: ['4 audit families: SEO, accessibility, GEO, tech', 'AI vision notes on full-page screenshots', 'WCAG contrast fixes with exact values', 'SSRF-hardened URL fetching'],
      links: {
        demo: 'https://punch.sfseoane.es',
      },
      media: { src: '/work/punch.jpg', alt: 'Punch showcase: a gallery of finished audits with their scores' },
    },
    {
      id: 'cuadroscan',
      title: 'CuadroScan',
      description:
        "Photo of a home's electrical panel in, REBT compliance review out. The AI only reads the photo; a deterministic rules engine decides, and every check cites its article and page of the regulation.",
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['Python', 'FastAPI', 'Claude', 'SVG'],
      features: ['Photo to confirmable inventory', 'Rules engine with BOE citations', 'Single-line diagram and printable report', 'Demo mode with 4 real panel photos, no API key needed'],
      links: {
        demo: 'https://cuadroscan.sfseoane.es',
      },
      media: { src: '/work/cuadroscan.jpg', alt: 'CuadroScan: result of a panel review with the single-line diagram and a non-compliance stamp' },
    },
    {
      id: 'planner',
      title: 'Planner',
      description:
        'Room planner in the browser: draw the room, type the furniture you own the way you would say it, and each piece lands in a sensible spot, then see it in 3D by night or day. It flags in red whatever collides, sticks out of the room or blocks the door. No account, works offline.',
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['TypeScript', 'Three.js', 'Vite', 'Vitest', 'Playwright'],
      features: ['82 pieces in 11 categories, plus any custom size', 'Furniture typed in plain words and placed automatically', 'Collision and door-swing checks before you buy', 'Plan shared inside the link; works offline, installable'],
      links: {
        demo: 'https://planner.sfseoane.es',
      },
      media: { src: '/work/planner.jpg', alt: 'Planner home page: the headline and a 3D model of an L-shaped room with a DJ booth, at night' },
    },
    {
      id: 'makineobeats',
      title: 'MakineoBeats',
      description:
        "Procedural electronic-music engine: patterns, own synthesis and mixing, with an optional ML layer. The same scene and seed always render the same audio. Each genre is a plug-in pack, so a new one needs no change to the core.",
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['Python', 'FastAPI', 'Audio synthesis', 'MIDI', 'Docker'],
      features: ['16 genres, each one a pack', 'Same scene and seed give the same audio, always', 'Own synthesis, no samples', 'CLI, API and web interface'],
      links: {
        demo: 'https://beats.makineo.es',
      },
      media: { src: '/work/makineobeats.jpg', alt: 'MakineoBeats web app: hero, a featured track and the genre picker' },
    },
    {
      id: 'chutabol',
      title: 'ChutaBol',
      description:
        "Satirical 5v5 football in 3D, in the browser: big-headed cartoon players, a parody Hyperbolic Superleague and a press that invents everything. Own deterministic engine and utility AI; a full match is playable from kick-off to the final whistle.",
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['TypeScript', 'Three.js', 'React Three Fiber', 'Vitest', 'Playwright'],
      features: ['10 parody franchises in one big-headed league', 'Own deterministic physics engine, fixed timestep', 'Utility-based AI, from Amateur to Legend', 'Keyboard and gamepad, remappable'],
      links: {
        demo: 'https://chutabol.sfseoane.es',
      },
      media: { src: '/work/chutabol.jpg', alt: 'ChutaBol main menu: the logo, the game modes and a news ticker' },
    },
    {
      id: 'smashit',
      title: 'Smashit',
      description:
        'First-person ping pong, one on one, free in the browser, with mouse and keyboard or with your finger. Story mode, tournaments, daily challenges, replays, a leaderboard and a shop with coins won by playing, no real money. Anyone can play against the machine; multiplayer is in testing and needs a password.',
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['TypeScript', 'Three.js', 'Vite', 'WebRTC', 'Node.js', 'SQLite', 'Docker', 'nginx'],
      features: ['6 rivals, each with their own style', 'Own deterministic physics engine', 'Open to everyone against the machine', 'WebRTC multiplayer in testing, with a password'],
      links: {
        demo: 'https://smashit.sfseoane.es',
      },
      media: { src: '/work/smashit.jpg', alt: 'Smashit match in first person: the paddle in hand, the ball coming over the net and the rival across the table' },
    },
  ],

  services: [
    {
      id: 'data-engineering',
      title: 'Data Engineering',
      description:
        'Design and construction of robust and scalable data pipelines. Extraction, transformation, and loading (ETL) of large volumes of information.',
      features: ['Automated data pipelines', 'Multi-source integration', 'Database optimization', 'Scalable architectures'],
      technologies: ['Apache Airflow', 'PostgreSQL', 'MongoDB', 'Docker'],
    },
    {
      id: 'python-dev',
      title: 'Python Development',
      description:
        'Development of robust and efficient Python applications. From automation scripts to complete web applications.',
      features: [
        'Web applications with Django/Flask',
        'Automation scripts',
        'RESTful APIs',
        'Microservices',
      ],
      technologies: ['Django', 'FastAPI', 'Flask', 'Pandas'],
    },
    {
      id: 'data-analysis',
      title: 'Data Analysis',
      description:
        'Deep data analysis to obtain valuable insights. Interactive visualizations and automated reports for decision making.',
      features: ['Advanced statistical analysis', 'Interactive dashboards', 'Predictive models', 'Automated reports'],
      technologies: ['Pandas', 'Matplotlib', 'Streamlit', 'Jupyter'],
    },
    {
      id: 'qa-testing',
      title: 'QA Testing',
      description: 'Software quality assurance through exhaustive testing. Test automation to ensure reliability.',
      features: ['Functional testing', 'Performance testing', 'Test automation', 'Bug documentation'],
      technologies: ['Selenium', 'PyTest', 'Postman', 'Jenkins'],
    },
  ],

  contact: {
    title: 'Contact Information',
    subtitle: 'Got repetitive work you want gone? Let\'s talk.',
    description: "I'm open to new roles and projects, especially where AI and automation can take real work off a team's plate. Write to me.",
    email: 'santifdezseo@gmail.com',
    location: 'Madrid, Spain',
    availability: 'Data Scientist @ Qaleon · Founder of Makineo',
    channels: [
      {
        type: 'email',
        label: 'Email',
        value: 'santifdezseo@gmail.com',
        url: 'mailto:santifdezseo@gmail.com',
      },
      {
        type: 'github',
        label: 'GitHub',
        value: 'github.com/santifdezz',
        url: 'https://github.com/santifdezz',
      },
      {
        type: 'linkedin',
        label: 'LinkedIn',
        value: 'linkedin.com/in/santifdezseo',
        url: 'https://linkedin.com/in/santifdezseo',
      },
    ],
  },

  process: [
    {
      step: '01',
      title: 'Analysis',
      description: 'Deep understanding of requirements',
    },
    {
      step: '02',
      title: 'Planning',
      description: 'Strategy and technical architecture',
    },
    {
      step: '03',
      title: 'Development',
      description: 'Implementation with best practices',
    },
    {
      step: '04',
      title: 'Delivery',
      description: 'Testing and complete documentation',
    },
  ],
};

const contentES: PortfolioContent = {
  about: {
    title: 'Sobre Mí',
    subtitle: 'Mi trayectoria educativa y profesional',
    description:
      'Una combinación de formación técnica especializada y pasión por los datos que me permite transformar información compleja en soluciones útiles.',
    bio: {
      shortDescription: 'Hola. Soy Santi.\n\nMi viaje comenzó en 2020 aprendiendo redes y hardware. Hoy, en 2026, trabajo como Data Scientist en Qaleon Solutions, construyendo sistemas de datos con IA que procesan millones de registros.\n\nSoy Data Scientist en Qaleon Solutions, donde construyo sistemas de IA que validan documentos, aceleran bases de datos y automatizan trabajo repetitivo para clientes de varios sectores, con Python y Docker. Llegué desde las redes y el hardware, y me quedé en los datos y la IA. Además fundé Makineo, la plataforma de la escena electrónica en España.\n\nEl hilo conductor de todo ello: datos, automatización, y hacer que sistemas complejos funcionen de forma fiable.',
      fullDescription: 'Combino fundamentos sólidos de ingeniería con especialización práctica en IA y ciencia de datos. En Qaleon trabajo en todo el stack de datos: desde ingesta y orquestación ETL hasta despliegue de modelos ML y sistemas RAG, siempre en producción, siempre con impacto real de negocio.',
      tagline: 'Apasionado por los datos',
      skills: {
        'Lenguajes': ['Python', 'SQL', 'TypeScript'],
        'Frameworks': ['FastAPI'],
        'Librerías': ['Pandas', 'Scikit-learn', 'LangChain', 'LangGraph'],
        'Herramientas y BD': ['PostgreSQL', 'ClickHouse', 'Docker', 'Git', 'Apache Airflow', 'FAISS', 'Ollama'],
        'Especializaciones': ['Machine Learning', 'Pipelines ETL', 'Sistemas RAG', 'Modelos de Visión', 'Análisis de Datos'],
      },
    },
    education: [
      {
        year: '2020-2021',
        title: 'Ciclo Medio de Sistemas MicroInformáticos y Redes',
        institution: 'IES Fernando Wirtz',
        description: 'Fundamentos en redes, hardware y software básico.',
        icon: '📚',
        narrative: 'Mi primer paso en el mundo tech fue entender las redes. Los fundamentos que aprendí aquí son la base de todo lo que vino después.',
        learnings: ['Redes y Conectividad', 'Hardware y Componentes', 'Sistemas Operativos', 'Configuración de Infraestructura'],
      },
      {
        year: '2021',
        title: 'Soporte Técnico Interno y Mantenimiento de Sistemas',
        institution: 'Qindel Group, A Coruña',
        description: 'Aplicación práctica de fundamentos técnicos en ambiente profesional.',
        icon: '🔧',
        narrative: 'Aquí la teoría se convirtió en práctica. Apliqué todo lo aprendido y descubrí la realidad de manejar sistemas en producción.',
        learnings: ['Soporte Técnico', 'Administración de Sistemas', 'Resolución de Problemas', 'Troubleshooting Real'],
      },
      {
        year: '2022-2024',
        title: 'Ciclo Superior de Desarrollo de Aplicaciones Multiplataforma',
        institution: 'CPR Afundación Abanca',
        description: 'Desarrollo de software, programación, bases de datos y diseño de interfaces.',
        icon: '🎨',
        narrative: 'Aquí todo conectó. Aprendí a construir sistemas reales: no solo código, sino arquitectura, bases de datos, APIs e interfaces.',
        learnings: ['Arquitectura de Software', 'Diseño de Bases de Datos', 'Desarrollo de APIs', 'Diseño de UI', 'Desarrollo Full Stack'],
      },
      {
        year: '2024-2025',
        title: 'Ciclo de Especialización en Inteligencia Artificial y Big Data',
        institution: 'IES Fernando Wirtz',
        description: 'Especialización en técnicas de IA, machine learning y análisis de big data.',
        icon: '🤖',
        narrative: 'Donde mi viaje converge. Combinando todas mis habilidades previas en IA y ciencia de datos. Pipelines, modelos ML y análisis moderno.',
        learnings: ['Machine Learning', 'Deep Learning', 'Data Engineering', 'Big Data Processing', 'Modelado Predictivo'],
      },
      {
        year: 'Junio 2025',
        title: 'Fundador de Makineo',
        institution: 'Makineo',
        description: 'Fundé una plataforma full-stack para la escena de música electrónica española que publica 900+ experiencias próximas.',
        icon: '🎛️',
        role: 'founder',
        learnings: ['Nuxt', 'Vue', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Capacitor', 'Playwright'],
      },
      {
        year: '2025-2026',
        title: 'Data Scientist en Qaleon Solutions',
        institution: 'Qaleon Solutions - Consultoría de IA, Madrid',
        description: 'Rol multiproyecto con soluciones para distintos sectores, incluido un cliente multinacional: 30.000+ documentos y 20M+ de datos procesados. Responsable de la investigación previa, la búsqueda de los recursos que necesita cada solución, el apoyo y mantenimiento de la infraestructura y el cumplimiento de ISO 27001. Construí un sistema automático de validación de documentos (OCR, embedder, LLM, Airflow) que pasó de unos 500 documentos al día a mano a más de 2.000 por hora con un 96% de acierto, y migré una base de datos a ClickHouse: las consultas bajaron de más de 40 segundos a 1,5.',
        icon: '🚀',
        headline: 'Soluciones multiproyecto para clientes de distintos sectores, incluida una multinacional: 30.000+ documentos y 20M+ de datos procesados',
        narrative: 'De la educación a producción. La pieza principal es un sistema automático de validación de documentos. Antes una persona validaba unos 500 al día a mano; ahora se validan más de 2.000 por hora con un 96% de acierto y la gente solo revisa lo que el sistema duda. Usa OCR para extraer texto y contexto, un embedder, un LLM que valida el contenido y un ETL en Airflow, con prompt caching para mantener coste y tiempos bajos. Lo difícil fue el flujo de datos, las excepciones y un modelo de datos dinámico que admite distintos tipos de documento sin perder validación real. También decidí y llevé a cabo la migración de una base de datos a ClickHouse y, con la optimización de consultas, pasamos de más de 40 segundos a 1,5. Alrededor: RAG, modelos de visión, agentes con LangGraph y cumplimiento de ISO 27001.',
        learnings: ['Desarrollo de Sistemas RAG', 'Optimización de Queries de BD', 'Modelos de Visión para Detección & Clasificación', 'Análisis de Sentimiento', 'Orquestación ETL con Airflow', 'Containerización Docker', 'Entornos de Producción', 'Cumplimiento ISO 27001', 'Mantenimiento de Infraestructura', 'Colaboración con Cliente', 'Agentes IA (LangGraph)', 'Validación de documentos con OCR + LLM', 'Prompt Caching', 'Migración a ClickHouse', 'Gestión de Tareas a Escala'],
      },
    ],
    cvLink: '/cv/santiago-fernandez-cv-es.pdf',
  },

  projects: [
    {
      id: 'makineo',
      title: 'Makineo',
      description:
        'Plataforma full-stack para la escena de música electrónica española. Publica 900+ experiencias próximas en 21 ciudades con panel de administración propio, scraping con IA para la ingesta de eventos, backend FastAPI, app móvil nativa y suite de tests E2E automatizados. Pensada para gastar poco: embedders baratos y consultas cacheadas y controladas.',
      status: 'completed',
      statusColor: 'green',
      technologies: ['Nuxt', 'Vue', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Capacitor', 'Playwright'],
      features: ['900+ experiencias próximas', 'Scraping con IA, deduplicación y publicación de eventos', 'Pensada para gastar poco: embedders baratos, consultas cacheadas', 'App móvil nativa (Capacitor) + tests E2E'],
      links: {
        demo: 'https://makineo.es',
        caseStudy: '/makineo',
      },
      media: { src: '/work/makineo.jpg', alt: 'Portada de Makineo: el lema, contadores en vivo y un muro de carteles de eventos' },
      role: 'founder',
    },
    {
      id: 'punch',
      title: 'Punch',
      description:
        'Revisor de UI/UX: pegas una URL, abre la página en un navegador real, mide SEO, accesibilidad, visibilidad en buscadores de IA y Web Vitals, y un modelo de visión anota la captura como un crítico de mesa.',
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['Python', 'FastAPI', 'Nuxt 3', 'PostgreSQL', 'Redis', 'Playwright', 'Claude'],
      features: ['4 familias de auditoría: SEO, accesibilidad, GEO, técnica', 'Notas de visión IA sobre capturas completas', 'Arreglos de contraste WCAG con valores exactos', 'Descarga de URLs protegida contra SSRF'],
      links: {
        demo: 'https://punch.sfseoane.es',
      },
      media: { src: '/work/punch.jpg', alt: 'Galería de Punch: auditorías ya hechas con su puntuación' },
    },
    {
      id: 'cuadroscan',
      title: 'CuadroScan',
      description:
        'Foto del cuadro eléctrico de una vivienda y revisión contra el REBT. La IA solo lee la foto; un motor de reglas determinista decide, y cada comprobación cita su artículo y página del reglamento.',
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['Python', 'FastAPI', 'Claude', 'SVG'],
      features: ['De la foto a un inventario confirmable', 'Motor de reglas con citas del BOE', 'Esquema unifilar e informe imprimible', 'Modo demo con 4 fotos reales de cuadros, sin clave de API'],
      links: {
        demo: 'https://cuadroscan.sfseoane.es',
      },
      media: { src: '/work/cuadroscan.jpg', alt: 'CuadroScan: resultado de la revisión de un cuadro con el esquema unifilar y un sello de no conforme' },
    },
    {
      id: 'planner',
      title: 'Planner',
      description:
        'Planificador de habitaciones en el navegador: dibujas el cuarto, escribes tus muebles como lo dirías y cada uno va a su sitio, y lo ves en 3D de noche o de día. Marca en rojo lo que choca, se sale de la habitación o no deja abrir la puerta. Sin cuenta y sin conexión.',
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['TypeScript', 'Three.js', 'Vite', 'Vitest', 'Playwright'],
      features: ['82 piezas en 11 categorías, y cualquiera a medida', 'Muebles escritos a mano y colocados solos', 'Avisa de choques y del barrido de la puerta antes de comprar', 'El plano va en el enlace; funciona sin conexión y se instala'],
      links: {
        demo: 'https://planner.sfseoane.es',
      },
      media: { src: '/work/planner.jpg', alt: 'Portada de Planner: el titular y la maqueta 3D de un cuarto en L con cabina DJ, de noche' },
    },
    {
      id: 'makineobeats',
      title: 'MakineoBeats',
      description:
        "Motor procedural de música electrónica: patrones, síntesis propia y mezcla, con una capa de ML opcional. La misma escena y la misma seed dan siempre el mismo audio. Cada género es un pack, así que añadir uno no toca el núcleo.",
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['Python', 'FastAPI', 'Síntesis de audio', 'MIDI', 'Docker'],
      features: ['16 géneros, cada uno es un pack', 'Misma escena y seed, mismo audio, siempre', 'Síntesis propia, sin samples', 'CLI, API e interfaz web'],
      links: {
        demo: 'https://beats.makineo.es',
      },
      media: { src: '/work/makineobeats.jpg', alt: 'Aplicación web de MakineoBeats: portada, un tema destacado y el selector de géneros' },
    },
    {
      id: 'chutabol',
      title: 'ChutaBol',
      description:
        "Fútbol satírico 5v5 en 3D, en el navegador: futbolistas cartoon cabezones, una Superliga Hiperbólica de parodia y una prensa que se lo inventa todo. Motor propio determinista e IA por utilidad; un partido completo se juega de principio a fin.",
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['TypeScript', 'Three.js', 'React Three Fiber', 'Vitest', 'Playwright'],
      features: ['10 franquicias de parodia en una liga cabezona', 'Motor de física propio y determinista, paso fijo', 'IA por utilidad, de Amateur a Leyenda', 'Teclado y mando, con teclas remapeables'],
      links: {
        demo: 'https://chutabol.sfseoane.es',
      },
      media: { src: '/work/chutabol.jpg', alt: 'Menú principal de ChutaBol: el logo, los modos de juego y un teletipo de noticias' },
    },
    {
      id: 'smashit',
      title: 'Smashit',
      description:
        'Ping pong en primera persona, uno contra uno y gratis en el navegador, con ratón y teclado o con el dedo. Modo historia, torneos, retos diarios, repeticiones, clasificación y una tienda con monedas ganadas jugando, sin dinero real. Contra la máquina juega cualquiera; el multijugador está en pruebas y va con contraseña.',
      status: 'in-progress',
      statusColor: 'yellow',
      technologies: ['TypeScript', 'Three.js', 'Vite', 'WebRTC', 'Node.js', 'SQLite', 'Docker', 'nginx'],
      features: ['6 rivales, cada uno con su estilo', 'Motor de física propio y determinista', 'Contra la máquina, abierto a todo el mundo', 'Multijugador WebRTC en pruebas, con contraseña'],
      links: {
        demo: 'https://smashit.sfseoane.es',
      },
      media: { src: '/work/smashit.jpg', alt: 'Partido de Smashit en primera persona: la pala en la mano, la pelota que cruza la red y el rival al otro lado de la mesa' },
    },
  ],

  services: [
    {
      id: 'data-engineering',
      title: 'Data Engineering',
      description:
        'Diseño y construcción de pipelines de datos robustos y escalables. Extracción, transformación y carga (ETL) de grandes volúmenes de información.',
      features: ['Pipelines de datos automatizados', 'Integración de múltiples fuentes', 'Optimización de bases de datos', 'Arquitecturas escalables'],
      technologies: ['Apache NIFI', 'PostgreSQL', 'MongoDB', 'Docker'],
    },
    {
      id: 'python-dev',
      title: 'Python Development',
      description:
        'Desarrollo de aplicaciones Python robustas y eficientes. Desde scripts de automatización hasta aplicaciones web completas.',
      features: ['Aplicaciones web con Django/Flask', 'Scripts de automatización', 'APIs RESTful', 'Microservicios'],
      technologies: ['Django', 'FastAPI', 'Flask', 'Pandas'],
    },
    {
      id: 'data-analysis',
      title: 'Data Analysis',
      description:
        'Análisis profundo de datos para obtener insights valiosos. Visualizaciones interactivas y reportes automatizados para la toma de decisiones.',
      features: ['Análisis estadístico avanzado', 'Dashboards interactivos', 'Modelos predictivos', 'Reportes automatizados'],
      technologies: ['Pandas', 'Matplotlib', 'Streamlit', 'Jupyter'],
    },
    {
      id: 'qa-testing',
      title: 'QA Testing',
      description:
        'Aseguramiento de la calidad del software mediante pruebas exhaustivas. Automatización de pruebas para garantizar la fiabilidad.',
      features: ['Pruebas funcionales', 'Pruebas de rendimiento', 'Automatización de tests', 'Documentación de bugs'],
      technologies: ['Selenium', 'PyTest', 'Postman', 'Jenkins'],
    },
  ],

  contact: {
    title: 'Información de contacto',
    subtitle: '¿Tareas repetitivas que quieres quitarte de encima? Hablemos.',
    description: 'Estoy abierto a nuevos puestos y proyectos, sobre todo donde la IA y la automatización puedan quitarle trabajo real a un equipo. Escríbeme.',
    email: 'santifdezseo@gmail.com',
    location: 'Madrid, España',
    availability: 'Data Scientist @ Qaleon · Fundador de Makineo',
    channels: [
      {
        type: 'email',
        label: 'Email',
        value: 'santifdezseo@gmail.com',
        url: 'mailto:santifdezseo@gmail.com',
      },
      {
        type: 'github',
        label: 'GitHub',
        value: 'github.com/santifdezz',
        url: 'https://github.com/santifdezz',
      },
      {
        type: 'linkedin',
        label: 'LinkedIn',
        value: 'linkedin.com/in/santifdezseo',
        url: 'https://linkedin.com/in/santifdezseo',
      },
    ],
  },

  process: [
    {
      step: '01',
      title: 'Análisis',
      description: 'Entendimiento profundo de requisitos',
    },
    {
      step: '02',
      title: 'Planificación',
      description: 'Estrategia y arquitectura técnica',
    },
    {
      step: '03',
      title: 'Desarrollo',
      description: 'Implementación con mejores prácticas',
    },
    {
      step: '04',
      title: 'Entrega',
      description: 'Testing y documentación completa',
    },
  ],
};

export function getPortfolioContent(locale: Locale): PortfolioContent {
  return locale === 'es' ? contentES : contentEN;
}

export function getProjectById(locale: Locale, projectId: string): ProjectData | undefined {
  return getPortfolioContent(locale).projects.find((p) => p.id === projectId);
}

export function getProjectsByTechnology(locale: Locale, tech: string): ProjectData[] {
  return getPortfolioContent(locale).projects.filter((p) =>
    p.technologies.some((t) => t.toLowerCase().includes(tech.toLowerCase())),
  );
}

export function getProjectsByStatus(locale: Locale, status: 'completed' | 'in-progress'): ProjectData[] {
  return getPortfolioContent(locale).projects.filter((p) => p.status === status);
}

export function getServiceById(locale: Locale, serviceId: string): ServiceData | undefined {
  return getPortfolioContent(locale).services.find((s) => s.id === serviceId);
}
