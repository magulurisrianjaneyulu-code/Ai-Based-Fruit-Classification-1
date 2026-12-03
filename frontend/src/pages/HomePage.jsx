import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Zap,
} from 'lucide-react';
import HeroFruitScene from '../three/HeroFruitScene';
import FruitGalleryScene from '../three/FruitGalleryScene';
import { fetchHealth } from '../services/api';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Google Gemini Multimodal AI',
    description:
      'Real-time visual fruit recognition returning structured botanical categories, traits, and nutritional insights.',
    accent: 'text-emerald-500 bg-emerald-500/15',
  },
  {
    icon: Layers,
    title: 'Interactive 3D Fruit Engine',
    description:
      'Procedural Three.js & React Three Fiber models with studio lighting, shadows, and touch/mouse rotation.',
    accent: 'text-orange-500 bg-orange-500/15',
  },
  {
    icon: Camera,
    title: 'Live Webcam & Mobile Camera',
    description:
      'Capture fruit photos directly in the browser with front/rear camera switching and HTML5 Canvas snapshotting.',
    accent: 'text-lime-500 bg-lime-500/15',
  },
  {
    icon: Database,
    title: 'Persistent SQLite History',
    description:
      'Every verified fruit classification is saved locally with timestamps, search, fruit filters, and delete controls.',
    accent: 'text-emerald-400 bg-emerald-500/15',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy & Security First',
    description:
      'API credentials stay strictly server-side, uploads are validated via MIME & magic bytes, and images are not stored permanently.',
    accent: 'text-orange-400 bg-orange-500/15',
  },
  {
    icon: Zap,
    title: 'Resilient AI Pipeline',
    description:
      'Built-in request timeouts, exponential backoff retries on transient limits, and honest non-fruit handling.',
    accent: 'text-amber-500 bg-amber-500/15',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Upload or Capture',
    text: 'Drop a JPEG, PNG, or WebP fruit photo up to 10 MB, or snap one live with your device camera.',
    icon: UploadCloud,
  },
  {
    step: '02',
    title: 'Secure Backend Validation',
    text: 'Express.js + Multer verifies MIME types and binary file signatures in memory without permanent disk storage.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Gemini Vision Classification',
    text: 'Server-side Google Gemini multimodal AI analyzes the fruit and returns validated structured JSON.',
    icon: Cpu,
  },
  {
    step: '04',
    title: '3D Results & History',
    text: 'Inspect the matching 3D fruit model, nutritional breakdown, and saved SQLite history record.',
    icon: CheckCircle2,
  },
];

export default function HomePage({ isDark }) {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((data) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) setHealth({ status: 'offline', geminiConfigured: false });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-24 pb-10">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Powered by Google Gemini Multimodal AI & Three.js</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Discover Fruits with{' '}
              <span className="gradient-text-fruit">Artificial Intelligence</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Upload any fruit image or capture a live photo to identify fruits in real time using
              the Google Gemini Vision API — paired with interactive 3D fruit visualization,
              nutritional insights, and persistent history tracking.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/classify"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 px-6 py-3.5 text-sm font-semibold text-white shadow-glow-green transition hover:scale-[1.02] hover:opacity-95"
              >
                Start Classification
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#features"
                className="glass-card inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-emerald-400/50 dark:text-white"
              >
                Explore Features
              </a>
            </div>

            {/* Live Backend/AI Status Pill */}
            <div className="mt-7 flex flex-wrap items-center gap-3 text-xs">
              <div className="glass-card inline-flex items-center gap-2 rounded-xl px-3.5 py-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    health?.status === 'ok'
                      ? 'bg-emerald-500 shadow-[0_0_8px_#22c55e]'
                      : 'bg-amber-500'
                  }`}
                />
                <span className="text-slate-600 dark:text-slate-300">
                  Backend: {health?.status === 'ok' ? 'Connected' : 'Checking...'}
                </span>
              </div>

              {health && (
                <div className="glass-card inline-flex items-center gap-2 rounded-xl px-3.5 py-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      health.geminiConfigured ? 'bg-emerald-500' : 'bg-orange-500'
                    }`}
                  />
                  <span className="text-slate-600 dark:text-slate-300">
                    Gemini AI:{' '}
                    {health.geminiConfigured
                      ? `Ready (${health.geminiModel})`
                      : 'API Key Required (Server Env)'}
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="glass-card relative h-[410px] w-full overflow-hidden rounded-3xl shadow-2xl sm:h-[470px]">
              <HeroFruitScene isDark={isDark} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive 3D Fruit Gallery */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-500">
              Real-Time WebGL Models
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
              Interactive 3D Fruit Gallery
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
            Inspect procedural 3D apple, banana, mango, orange, grapes, pineapple, and strawberry
            models with real-time lighting and drag controls.
          </p>
        </div>

        <FruitGalleryScene isDark={isDark} />
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
            Platform Capabilities
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            Full-Stack AI Vision Meets Modern 3D Web
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            Engineered end-to-end for accuracy, visual polish, and strict credential security.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="glass-card group rounded-3xl p-6 transition hover:-translate-y-1 hover:border-emerald-400/40"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${feature.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-500">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
              From Image Capture to Structured AI Insights
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200/70 bg-white/50 p-5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-bold text-emerald-500/80">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-orange-500" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
