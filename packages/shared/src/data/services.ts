import type { Locale } from './types.ts'
import type { FaqItem, HowToStepInput } from '../seo.ts'

export interface ServicesCopy {
  headings: {
    services: string
    work: string
    process: string
    stack: string
    faq: string
  }
  /** Direct-answer paragraphs shown under each question heading. */
  ledes: {
    services: string
    work: string
    process: string
    stack: string
  }
  processName: string
  processDescription: string
  processSteps: HowToStepInput[]
  faqs: FaqItem[]
}

export const SERVICES_COPY: Record<Locale, ServicesCopy> = {
  en: {
    headings: {
      services: 'Services',
      work: 'Selected Work',
      process: 'Process',
      stack: 'Stack',
      faq: 'FAQ',
    },
    ledes: {
      services: '',
      work: '',
      process: '',
      stack: '',
    },
    processName: 'How a full-stack web project works with Lokesh Mendake',
    processDescription:
      'The four steps used on every project, from first requirements to a documented production deployment.',
    processSteps: [
      {
        title: 'Discover',
        description: 'Lock down user flows and day-one scope.',
      },
      {
        title: 'Plan',
        description: 'Finalize stack, data model, APIs, and integrations.',
      },
      {
        title: 'Build',
        description: 'Ship tested features in small iterations with auth and validation baked in.',
      },
      {
        title: 'Deploy',
        description: 'Configure Windows/Docker hosting, automate CI/CD, and hand over docs.',
      },
    ],
    faqs: [
      {
        question: 'How much does a project cost?',
        answer:
          'The cost depends on scope: the number of user roles, integrations such as payments or AI, and whether hosting and deployment are included. I do not publish a fixed price list. Send your requirements through the free audit or email and I will reply with an estimate based on the features you need.',
      },
      {
        question: 'Do you handle hosting and deployment?',
        answer:
          'Yes. I deploy containerized apps on Windows VPS servers with Docker and Docker Compose, put Traefik or Caddy in front with automatic Let’s Encrypt HTTPS, and automate releases with GitHub Actions. MOSSMED-AI.COM runs on AWS Fargate via Terraform, and I hand over clear documentation after every project.',
      },
      {
        question: 'Can you add AI to an existing app?',
        answer:
          'Yes. I integrate OpenAI, Gemini, and Groq models with Python LangGraph pipelines into web apps for schema mapping, document parsing, and structured extraction. MOSS-AI-MAPPER.COM is an example: it maps legacy database schemas, detects implicit foreign keys, and validates every run before export.',
      },
      {
        question: 'What’s in the free audit?',
        answer:
          'Send a link to your website, web app, or REST API and I review frontend performance, authentication, CORS and CSP headers, and caching, then reply with concrete fixes. The audit form prepares an email draft that you review and send yourself, so nothing is submitted until you press Send.',
      },
      {
        question: 'Where are you based?',
        answer:
          'I am based in Nagpur, Maharashtra, India, and work as a freelance developer after completing my B.Tech in Artificial Intelligence & Data Science. You can reach me by email at lokeshmendke2003@gmail.com, on GitHub at github.com/lokeshnix, or on LinkedIn, or start with the free audit form to describe what you are building.',
      },
    ],
  },
  fr: {
    headings: {
      services: 'Quels services est-ce que je propose ?',
      work: 'Qu’est-ce que j’ai construit ?',
      process: 'Comment se déroule un projet ?',
      stack: 'Quelles technologies j’utilise ?',
      faq: 'Questions fréquentes',
    },
    ledes: {
      services:
        'Je propose trois services : le développement web full-stack, l’intégration d’IA et l’automatisation, et le DevOps et l’infrastructure. En bref, je construis l’application web, j’y connecte des fonctionnalités IA et je configure les serveurs Windows qui l’hébergent, pour qu’une seule personne suive le projet de la première esquisse à la mise en ligne.',
      work:
        'J’ai livré une plateforme de santé multi-portails en production (MOSSMED-AI.COM), un studio de migration de bases de données IA (MOSS-AI-MAPPER.COM), un prototype de classification d’images cutanées VGG19 (Dermatological-Detection-AI) et une infrastructure VPS auto-hébergée. Chaque étude de cas détaille la stack, les livrables et les points techniques clés.',
      process:
        'Chaque projet suit quatre étapes : découvrir, planifier, construire et déployer. Les besoins et les parcours utilisateurs viennent en premier, puis la stack et le schéma de base de données, puis de petites itérations testées, et enfin la configuration du serveur, le déploiement et la documentation.',
      stack:
        'Ma stack : React, Next.js et TypeScript pour l’interface, Node.js, Express et FastAPI pour les API, MongoDB, PostgreSQL et Cloud Firestore pour les données, et Docker, Windows, Traefik et Caddy pour l’infrastructure et le déploiement.',
    },
    processName: 'Comment se déroule un projet web full-stack avec Lokesh Mendake',
    processDescription:
      'Les quatre étapes suivies sur chaque projet, des premiers besoins jusqu’à un déploiement en production documenté.',
    processSteps: [
      {
        title: 'Découvrir',
        description:
          'Passer en revue les besoins et tracer les parcours utilisateurs. Nous définissons qui utilise le produit, ce que chacun doit pouvoir faire et ce qui doit fonctionner dès le premier jour. La première version reste ainsi assez petite pour être terminée et assez claire pour être testée.',
      },
      {
        title: 'Planifier',
        description:
          'Choisir la stack, le schéma de base de données et le plan de mise en œuvre. Je retiens des outils que vous pouvez maintenir, j’esquisse le modèle de données et l’API, et je liste les intégrations comme les paiements ou l’IA. Vous voyez le plan avant le début de la construction principale.',
      },
      {
        title: 'Construire',
        description:
          'Écrire et tester chaque module par petites itérations. Les fonctionnalités arrivent une par une : vous relisez un logiciel qui fonctionne au lieu d’attendre une grande révélation. La validation des entrées et l’authentification sont intégrées dès le départ.',
      },
      {
        title: 'Déployer',
        description:
          'Configurer le serveur, déployer et livrer la documentation. L’hébergement repose sur Docker et un VPS Windows avec HTTPS géré automatiquement, et les mises en production peuvent être automatisées avec GitHub Actions. Une documentation écrite facilite la maintenance.',
      },
    ],
    faqs: [
      {
        question: 'Que construit un développeur full-stack pour ses clients ?',
        answer:
          'Un développeur full-stack construit les deux faces d’un produit web : l’interface que voient les utilisateurs, et le serveur, l’API et la base de données derrière. Je réalise des applications avec React ou Next.js, des API REST avec Node.js, Express ou Python FastAPI, des bases MongoDB, PostgreSQL ou Cloud Firestore, puis je les déploie.',
      },
      {
        question: 'Combien coûte une application web full-stack ?',
        answer:
          'Le coût dépend du périmètre : nombre de rôles utilisateurs, intégrations comme les paiements ou l’IA, et inclusion ou non de l’hébergement et du déploiement. Je ne publie pas de grille de prix fixe. Envoyez vos besoins via l’audit gratuit ou mes coordonnées et je vous répondrai avec une estimation fondée sur les fonctionnalités réellement nécessaires.',
      },
      {
        question: 'Pouvez-vous héberger et déployer mon application sur un VPS ?',
        answer:
          'Oui. Je déploie des applications conteneurisées sur des VPS Windows avec Docker et Docker Compose, derrière Traefik ou Caddy avec HTTPS Let’s Encrypt automatique, et j’automatise les mises en production avec GitHub Actions. MOSSMED-AI.COM tourne sur AWS Fargate via Terraform, et je livre la documentation en fin de projet.',
      },
      {
        question: 'Pouvez-vous ajouter des fonctionnalités IA comme Gemini ou Groq à une application existante ?',
        answer:
          'Oui. J’intègre les modèles OpenAI, Gemini et Groq avec des pipelines Python LangGraph dans des applications web pour le mapping de schémas et l’extraction structurée. MOSS-AI-MAPPER.COM en est un exemple : il mappe des schémas legacy, détecte les clés étrangères implicites et valide chaque migration.',
      },
      {
        question: 'Que comprend l’audit web et système gratuit ?',
        answer:
          'Envoyez un lien vers votre site, application web ou API REST : j’analyse les performances frontend, l’authentification, les en-têtes CORS et CSP et la mise en cache, puis je vous réponds avec des correctifs précis. Le formulaire prépare un brouillon d’e-mail que vous relisez et envoyez vous-même : rien n’est transmis avant que vous appuyiez sur Envoyer.',
      },
      {
        question: 'Avec quelles technologies travaillez-vous ?',
        answer:
          'Ma stack principale : React, Next.js et TypeScript côté frontend, Node.js, Express et Python FastAPI côté backend, MongoDB, PostgreSQL et Cloud Firestore pour les données, et Docker, Windows, Traefik et Caddy pour l’infrastructure. J’utilise aussi les API Gemini et Groq pour ajouter des fonctionnalités IA aux applications.',
      },
      {
        question: 'Où êtes-vous basé et comment vous contacter ?',
        answer:
          'Je suis basé à Nagpur, dans le Maharashtra, en Inde, et je travaille en freelance après avoir obtenu mon B.Tech en Artificial Intelligence & Data Science. Vous pouvez m’écrire à lokeshmendke2003@gmail.com, me trouver sur GitHub (github.com/lokeshnix) ou LinkedIn, ou commencer par le formulaire d’audit gratuit pour décrire votre projet.',
      },
    ],
  },
}
