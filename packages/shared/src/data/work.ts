import { CASE_STUDIES } from './home.ts'
import type { Locale, WorkCaseStudy } from './types.ts'

export interface LocalizedWorkCaseStudy extends WorkCaseStudy {
  seoTitle: string
  seoDescription: string
  roleLabel: string
  stackLabel: string
  relatedSlugs: string[]
}

const FR_CONTENT: Record<string, {
  name: string
  tags: string
  year: string
  summary: string
  deliverables: string[]
  highlights: string[]
  linkLabel?: string
  overview: string[]
  facts: Array<{ label: string; value: string }>
}> = {
  'mossmed-ai': {
    name: 'MOSSMED-AI.COM : HealthBook AI (Moss Med AI)',
    tags: 'Full-Stack, Infrastructure Cloud, Plateforme',
    year: '2026',
    summary:
      'Conception et maintenance de HealthBook AI, une plateforme de santé numérique multi-portails reliant patients, médecins, hôpitaux, pharmacies et laboratoires — associant un frontend Next.js 16 App Router, un backend microservices NestJS, PostgreSQL sur AWS RDS et une infrastructure AWS Fargate gérée avec Terraform.',
    deliverables: [
      'Frontend multi-portails Next.js 16 (Patient, Médecin, Hôpital, Pharmacie, Laboratoire)',
      'Backend microservices 10 services NestJS + Prisma',
      'Architecture base de données multi-schémas PostgreSQL 16',
      'Infrastructure AWS Terraform (ECS Fargate, ECR, RDS, S3, API Gateway, SNS, Secrets Manager)',
      'Téléconsultations (Zoom SDK), facturation (Razorpay) & vérification OTP SMS',
    ],
    highlights: [
      'Architecture d’un frontend modulaire Next.js 16 + React 19 avec stores Zustand, portails chargés à la demande, Zoom Meeting SDK et tableaux de bord Recharts.',
      'Conception d’une topologie AWS Fargate + API Gateway VPC Link + Cloud Map en Terraform — supprimant les coûts fixes NAT Gateway et ALB tout en gardant RDS en sous-réseaux privés isolés.',
      'Mise en place de microservices NestJS à schémas isolés avec authentification JWT/refresh-cookie, injection AWS Secrets Manager, OTP Amazon SNS et téléversements S3 présignés.',
      'Développement de tableaux de bord cliniques et opérationnels multi-rôles pour les hôpitaux (12+ rôles) ainsi que des workflows Pharmacy PMS et Laboratoires.',
    ],
    linkLabel: 'Visiter MOSSMED-AI.COM',
    overview: [
      'HealthBook AI est un écosystème complet de gestion de santé construit autour de portails dédiés par rôle au sein d’une plateforme unifiée. Les patients réservent des rendez-vous, rejoignent des téléconsultations Zoom, règlent leurs factures via Razorpay et gèrent leurs dossiers médicaux chiffrés ; les médecins gèrent leurs plannings, réservations QR, ordonnances et espaces multi-hôpitaux ; et les hôpitaux pilotent soins infirmiers, services, urgences, facturation, assurance, RH, stocks et équipements. Des parcours dédiés couvrent également les pharmacies et laboratoires de diagnostic.',
      'Le frontend Next.js 16 communique en HTTPS avec une API HTTP Amazon API Gateway (api.mossmed-ai.com), qui route en privé via un VPC Link et AWS Cloud Map vers une tâche ARM64 AWS Fargate hébergeant 10 microservices NestJS conteneurisés. Chaque service possède son propre schéma Prisma isolé dans une instance privée Amazon RDS PostgreSQL 16, tandis que les documents médicaux et avatars sont téléversés directement vers Amazon S3 via des URL présignées à courte durée de vie.',
    ],
    facts: [
      { label: 'Produit', value: 'HealthBook AI (Moss Med AI)' },
      { label: 'Site en production', value: 'mossmed-ai.com' },
      { label: 'Frontend', value: 'Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Zustand, Recharts, Framer Motion, Zoom Meeting SDK' },
      { label: 'Backend', value: 'Monorepo microservices NestJS, Prisma ORM, PostgreSQL 16 (8 schémas isolés), auth JWT + refresh-cookie, Razorpay, Amazon SNS, URL présignées Amazon S3' },
      { label: 'Périmètre', value: 'Site vitrine + 5 portails santé (Patient, Médecin, Hôpital multi-rôles, Pharmacie & PMS, Laboratoire)' },
      { label: 'Déploiement', value: 'Terraform IaC sur AWS (us-east-1) — API Gateway HTTP v2, VPC Link, ECS Fargate ARM64, ECR, RDS PostgreSQL 16 privé, S3, ACM SSL, CloudWatch' },
      { label: 'Actif depuis', value: '2026' },
    ],
  },
  'moss-ai-mapper': {
    name: 'MOSS-AI-MAPPER.COM : MOSS AI Data Migration Studio (MOSS AI Mapper)',
    tags: 'Produit IA, Full-Stack, LangGraph',
    year: '2026',
    summary:
      'Conception et maintenance de MOSS AI Mapper, un studio de migration de bases de données assisté par IA associant un frontend React + TypeScript et un backend REST NestJS à un pipeline Python LangGraph propulsé par l’API OpenAI — automatisant le mapping de schémas, la détection de clés étrangères implicites, les transformations, la validation, les diagrammes ER et l’export multi-format.',
    deliverables: [
      'Frontend Migration Studio React.js + TypeScript + Tailwind CSS',
      'Backend API REST Node.js / NestJS',
      'Pipeline Python + LangGraph + OpenAI de mapping sémantique & validation',
      'Connectivité directe PostgreSQL / Neon & ingestion SQL/DDL, CSV, JSON, Excel',
      'Visionneuse ER interactive, glossaire métier & historique des migrations',
      'Staging AWS S3 & exports multi-formats (SQL, PDF, Excel)',
    ],
    highlights: [
      'Pipeline LangGraph + OpenAI (Python) : orchestration d’un workflow IA multi-étapes (ingestion → staging → analyse de schéma → mapping sémantique → règles de transformation → validation) enrichi par un glossaire métier.',
      'Migration Studio interactif (React + TypeScript + Tailwind CSS) : création et configuration de migrations, imports source/cible, aperçus DB en direct, exploration des schémas et glossaires, revue du mapping IA, diagrammes ER interactifs et rapports.',
      'Ingestion base de données, DDL & multi-formats : connexion directe PostgreSQL (y compris Neon PostgreSQL), parsing SQL/DDL et import de fichiers CSV/JSON/Excel.',
      'Moteur de validation & transformation pré-exécution : détection automatique des clés étrangères implicites, conflits de types, champs manquants et erreurs de contraintes, avec règles de conversion, découpage/fusion et valeurs par défaut.',
      'Staging cloud & export multi-format : utilisation d’AWS S3 pour les artefacts, avec exports en scripts SQL exécutables, feuilles Excel et rapports d’audit PDF.',
    ],
    linkLabel: 'Visiter MOSS-AI-MAPPER.COM',
    overview: [
      'MOSS AI Mapper (MOSS AI Data Migration Studio) est une plateforme web full-stack conçue pour automatiser les migrations complexes de bases de données legacy vers des architectures modernes. Les équipes peuvent se connecter directement à des bases PostgreSQL source et cible ou importer des schémas et jeux de données (SQL/DDL, CSV, JSON, Excel) accompagnés d’un glossaire métier, prévisualiser les tables et configurer leurs migrations depuis un espace unique.',
      'Sous le capot, le frontend React + TypeScript communique avec une API REST Node.js / NestJS qui coordonne le staging sur AWS S3 et pilote un workflow IA Python + LangGraph propulsé par l’API OpenAI. Le pipeline analyse les schémas, exécute un appariement sémantique des colonnes, découvre les clés étrangères implicites et génère des règles de transformation. Avant exécution, un moteur de validation signale les conflits de types et contraintes, tandis que les équipes inspectent les diagrammes ER interactifs et exportent plans et scripts en SQL, PDF ou Excel.',
    ],
    facts: [
      { label: 'Produit', value: 'MOSS AI Data Migration Studio (MOSS AI Mapper)' },
      { label: 'Site en production', value: 'moss-ai-mapper.com' },
      { label: 'Frontend', value: 'React.js, TypeScript, Tailwind CSS (studio de migration, aperçu DB, schémas & glossaire, diagrammes ER interactifs, rapports, historique)' },
      { label: 'Backend', value: 'Python, API REST' },
      { label: 'IA & Orchestration', value: 'Python, orchestration LangGraph, OpenAI LLM API (mapping sémantique, détection FK implicites, transformations, moteur de validation)' },
      { label: 'Base de données & Données', value: 'PostgreSQL, Neon PostgreSQL, connexion DB directe, parsing SQL/DDL, ingestion CSV / JSON / Excel, glossaire métier' },
      { label: 'Stockage & Déploiement', value: 'AWS S3 (staging & récupération de fichiers), déploiement cloud' },
      { label: 'Périmètre', value: 'Ingestion de schémas legacy de bout en bout, mapping sémantique IA, validation & transformations, visualisation ER et export SQL/PDF/Excel' },
      { label: 'Actif depuis', value: '2026' },
    ],
  },
  'dermatological-ai': {
    name: 'Dermatological-Detection-AI : Classificateur d’Images Cutanées',
    tags: 'Prototype IA, Vision par ordinateur, Flask',
    year: '2026',
    summary:
      'Prototype web Python et Flask classifiant des images cutanées téléversées parmi neuf catégories à l’aide d’un modèle TensorFlow/Keras VGG19 — conçu comme démonstrateur éducatif et source d’information, non comme outil de diagnostic médical.',
    deliverables: [
      'Backend web Flask & route de prédiction /upload',
      'Modèle TensorFlow / Keras VGG19 à 9 classes (.h5)',
      'Pipeline de prétraitement 256×256 Pillow & NumPy',
      'Notebook d’entraînement (augmentation zoom/cisaillement/miroir, pandas, Matplotlib)',
      'Interface HTML / CSS / Bootstrap 5.3.2 & pages d’information cutanée',
    ],
    highlights: [
      'Apprentissage par transfert VGG19 (TensorFlow / Keras) : couche softmax à 9 classes ajoutée sur un extracteur VGG19 pré-entraîné sur ImageNet (gelé), sauvegardé en .h5.',
      'Prétraitement d’images (Pillow & NumPy) : redimensionnement automatique en 256×256 et prétraitement VGG19 sur les images envoyées à la route Flask /upload.',
      'Entraînement et augmentation : dossiers d’entraînement et de validation avec zoom, cisaillement et retournements horizontaux, plus pandas et Matplotlib pour l’analyse et la visualisation.',
      'Interface Flask légère : templates HTML, CSS, Bootstrap 5.3.2 (CDN) et JavaScript léger pour l’upload, l’affichage du label prédit et les pages informatives.',
    ],
    overview: [
      'Dermatological-Detection-AI est un prototype web éducatif destiné à illustrer la classification d’images cutanées assistée par IA et à fournir des informations de santé cutanée — et non à poser un diagnostic médical fiable. L’utilisateur téléverse une photo depuis une interface HTML, CSS, Bootstrap 5.3.2 et JavaScript, accompagnée de pages informatives.',
      'Lors de l’envoi vers la route Flask /upload, Pillow et NumPy redimensionnent l’image en 256×256 et appliquent le prétraitement VGG19 avant l’inférence via le modèle TensorFlow/Keras .h5. Le notebook d’entraînement utilise VGG19 pré-entraîné sur ImageNet comme extracteur figé avec une couche softmax à 9 classes. L’application retourne la classe au score le plus élevé parmi neuf catégories : kératose actinique, dermatite atopique, kératose bénigne, dermatofibrome, mélanome, nævus mélanocytaire, carcinome épidermoïde, teigne/candidose et lésions vasculaires.',
    ],
    facts: [
      { label: 'Produit', value: 'Dermatological-Detection-AI (Prototype éducatif — non un outil de diagnostic médical)' },
      { label: 'Frontend', value: 'Templates HTML, CSS, JavaScript navigateur, Bootstrap 5.3.2 (CDN)' },
      { label: 'Backend', value: 'Python, Flask (route d’upload et prédiction /upload)' },
      { label: 'IA / Modèle', value: 'TensorFlow & Keras (modèle .h5), extracteur VGG19 ImageNet figé + couche softmax 9 classes' },
      { label: 'Image & Données', value: 'Pillow & NumPy (256×256 + prétraitement VGG19), pandas & Matplotlib dans le notebook' },
      { label: 'Catégories (9)', value: 'Kératose actinique, dermatite atopique, kératose bénigne, dermatofibrome, mélanome, nævus mélanocytaire, carcinome épidermoïde, teigne/candidose, lésions vasculaires' },
      { label: 'Entraînement', value: 'Dossiers train/validation avec augmentation zoom, cisaillement et retournements horizontaux' },
    ],
  },
}

const SEO_DETAILS: Record<Locale, Record<string, {
  seoTitle: string
  seoDescription: string
  roleLabel: string
  stackLabel: string
  relatedSlugs: string[]
}>> = {
  en: {
    'mossmed-ai': {
      seoTitle: 'MOSSMED-AI.COM — HealthBook AI Platform | Lokesh Mendake',
      seoDescription: 'Case study: HealthBook AI (Moss Med AI), a multi-portal healthcare platform with Next.js 16, NestJS microservices, RDS PostgreSQL, and AWS Fargate Terraform.',
      roleLabel: 'Full-Stack Healthcare Platform & Cloud Infrastructure Engineering',
      stackLabel: 'Next.js 16 · NestJS · PostgreSQL · AWS Fargate · Terraform',
      relatedSlugs: ['moss-ai-mapper', 'dermatological-ai'],
    },
    'moss-ai-mapper': {
      seoTitle: 'MOSS-AI-MAPPER.COM — AI Migration Studio | Lokesh Mendake',
      seoDescription: 'Case study: MOSS AI Mapper pairs React, NestJS, Python LangGraph, OpenAI LLM, PostgreSQL and AWS S3 for AI-powered database migration and schema mapping.',
      roleLabel: 'AI-Powered Database Migration, Schema Mapping & LangGraph Workflow Engineering',
      stackLabel: 'React.js · TypeScript · Tailwind CSS · NestJS · Python · LangGraph · OpenAI LLM API · PostgreSQL · AWS S3',
      relatedSlugs: ['mossmed-ai', 'dermatological-ai'],
    },
    'dermatological-ai': {
      seoTitle: 'Dermatological AI — VGG19 Skin Classifier | Lokesh Mendake',
      seoDescription: 'Case study: Dermatological-Detection-AI, a Python Flask and TensorFlow/Keras VGG19 prototype classifying skin images across 9 categories for educational use.',
      roleLabel: 'AI-Assisted Skin-Image Classification Prototype & Flask Web Engineering',
      stackLabel: 'Python · Flask · TensorFlow / Keras · VGG19 · Pillow · NumPy · Bootstrap 5.3.2',
      relatedSlugs: ['mossmed-ai', 'moss-ai-mapper'],
    },
  },
  fr: {
    'mossmed-ai': {
      seoTitle: 'MOSSMED-AI.COM — Plateforme HealthBook AI | Lokesh Mendake',
      seoDescription: 'Étude de cas HealthBook AI (Moss Med AI) : plateforme santé multi-portails en Next.js 16, microservices NestJS, PostgreSQL RDS et AWS Fargate via Terraform.',
      roleLabel: 'Plateforme Santé Full-Stack & Infrastructure Cloud',
      stackLabel: 'Next.js 16 · NestJS · PostgreSQL · AWS Fargate · Terraform',
      relatedSlugs: ['moss-ai-mapper', 'dermatological-ai'],
    },
    'moss-ai-mapper': {
      seoTitle: 'MOSS-AI-MAPPER.COM — Studio Migration IA | Lokesh Mendake',
      seoDescription: 'Étude de cas MOSS AI Mapper : studio de migration de bases de données IA avec React, NestJS, Python LangGraph, OpenAI, PostgreSQL et AWS S3.',
      roleLabel: 'Migration de Bases de Données IA, Mapping de Schémas & Workflows LangGraph',
      stackLabel: 'React.js · TypeScript · Tailwind CSS · NestJS · Python · LangGraph · OpenAI LLM API · PostgreSQL · AWS S3',
      relatedSlugs: ['mossmed-ai', 'dermatological-ai'],
    },
    'dermatological-ai': {
      seoTitle: 'Dermatological AI — Classificateur VGG19 | Lokesh Mendake',
      seoDescription: 'Étude de cas Dermatological-Detection-AI : prototype Python Flask et TensorFlow/Keras VGG19 classifiant 9 catégories d’images cutanées à visée éducative.',
      roleLabel: 'Prototype de Classification d’Images Cutanées par IA & Flask',
      stackLabel: 'Python · Flask · TensorFlow / Keras · VGG19 · Pillow · NumPy · Bootstrap 5.3.2',
      relatedSlugs: ['mossmed-ai', 'moss-ai-mapper'],
    },
  },
}

export function getLocalizedProject(slug: string, locale: Locale): LocalizedWorkCaseStudy {
  const base = CASE_STUDIES[slug] || CASE_STUDIES['mossmed-ai']
  const seo = SEO_DETAILS[locale][base.slug] || SEO_DETAILS[locale]['mossmed-ai']
  if (locale === 'fr' && FR_CONTENT[base.slug]) {
    const fr = FR_CONTENT[base.slug]
    return {
      ...base,
      name: fr.name,
      tags: fr.tags,
      year: fr.year,
      summary: fr.summary,
      deliverables: fr.deliverables,
      highlights: fr.highlights,
      linkLabel: fr.linkLabel,
      overview: fr.overview,
      facts: fr.facts,
      ...seo,
    }
  }
  return {
    ...base,
    ...seo,
  }
}

export function getAllLocalizedProjects(locale: Locale): LocalizedWorkCaseStudy[] {
  return Object.keys(CASE_STUDIES).map((slug) => getLocalizedProject(slug, locale))
}
