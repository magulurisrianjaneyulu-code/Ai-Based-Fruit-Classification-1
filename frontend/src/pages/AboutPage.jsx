import React from 'react';
import { motion } from 'framer-motion';
import {
  BrainCircuit,
  Cpu,
  Database,
  Eye,
  Layers,
  Server,
  ShieldCheck,
  Target,
} from 'lucide-react';

const CONCEPTS = [
  {
    icon: BrainCircuit,
    title: 'Artificial Intelligence',
    description:
      'Artificial Intelligence enables software systems to reason over complex patterns, understand context, and synthesize structured botanical knowledge from raw sensory input.',
  },
  {
    icon: Eye,
    title: 'Computer Vision',
    description:
      'Computer Vision extracts visual features—shape, peel texture, color gradients, stems, and surface patterns—to interpret real-world fruit photographs accurately.',
  },
  {
    icon: Layers,
    title: 'Image Classification',
    description:
      'Image classification maps visual input into semantic fruit categories while rejecting unclear or non-fruit imagery rather than fabricating predictions.',
  },
  {
    icon: Cpu,
    title: 'Google Gemini API',
    description:
      'Google Gemini multimodal models process visual tokens and instructions jointly, returning structured JSON with fruit names, botanical classes, traits, and nutrition.',
  },
];

const OBJECTIVES = [
  'Build an intuitive, responsive 3D full-stack web application for real-time fruit classification.',
  'Integrate Google Gemini multimodal API securely on the Express.js backend with environment-managed keys.',
  'Support both drag-and-drop image uploads and live webcam/mobile camera capture.',
  'Persist classification records in SQLite without retaining uploaded user images on disk.',
  'Visualize identified fruits interactively in 3D using Three.js and React Three Fiber.',
];

const ARCHITECTURE = [
  {
    step: 'Frontend Layer',
    tech: 'React 18 · Vite · Tailwind CSS · Three.js / R3F · Framer Motion',
    detail: 'Handles 3D scenes, camera capture, client validation, and dark/light UI.',
    icon: Layers,
  },
  {
    step: 'Backend API Layer',
    tech: 'Node.js · Express.js · Multer · Helmet · Rate Limiting',
    detail: 'Validates MIME types & binary headers in memory and orchestrates AI requests.',
    icon: Server,
  },
  {
    step: 'Multimodal AI Engine',
    tech: 'Google Gemini REST API · Retry Backoff · JSON Validator',
    detail: 'Analyzes base64 image payloads with timeouts and strict schema sanitization.',
    icon: Cpu,
  },
  {
    step: 'Persistence Layer',
    tech: 'SQLite (node:sqlite) · Parameterized Queries',
    detail: 'Stores classification metadata, timestamps, and contact submissions reliably.',
    icon: Database,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-3xl text-center"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-500">
          Internship Project Documentation
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          About Fruit<span className="gradient-text-fruit">AI</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          “Design and Development of an AI-Based Fruit Classification Web Application Using Google
          Gemini API” — developed by <strong className="text-slate-900 dark:text-white">MAGULURI SRI ANJANEYULU</strong>.
        </p>
      </motion.div>

      {/* Core AI Concepts */}
      <section className="grid gap-6 sm:grid-cols-2">
        {CONCEPTS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="glass-card rounded-3xl p-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-orange-500/20 text-emerald-500">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </section>

      {/* Objectives & Security */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
            <Target className="h-4 w-4" />
            Project Objectives
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Engineering Goals
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {OBJECTIVES.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-emerald-500 to-orange-500" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-500">
            <ShieldCheck className="h-4 w-4" />
            Security & Privacy
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Safe by Design
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <li>• Gemini API key stored strictly in server-side environment variables</li>
            <li>• Images held temporarily in memory buffers — never saved permanently</li>
            <li>• Strict MIME type, 10 MB limit, and binary magic-byte checks</li>
            <li>• Rate-limited REST endpoints and parameterized SQLite queries</li>
          </ul>
        </div>
      </section>

      {/* System Architecture */}
      <section>
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-500">
            System Design
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Application Architecture
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE.map((node) => {
            const Icon = node.icon;
            return (
              <div key={node.step} className="glass-card rounded-2xl p-5">
                <Icon className="h-6 w-6 text-orange-500" />
                <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  {node.step}
                </h3>
                <p className="mt-1 text-xs font-medium text-emerald-500">{node.tech}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {node.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
