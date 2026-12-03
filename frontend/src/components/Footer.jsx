import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Database, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200/80 bg-white/60 backdrop-blur-lg dark:border-white/10 dark:bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-orange-500 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Fruit<span className="gradient-text-fruit">AI</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Design and Development of an AI-Based Fruit Classification Web Application Using
              Google Gemini API. Real-time multimodal computer vision with interactive 3D
              visualization.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Navigation
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/" className="transition hover:text-emerald-500">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/classify" className="transition hover:text-emerald-500">
                  Classify Fruit
                </Link>
              </li>
              <li>
                <Link to="/history" className="transition hover:text-emerald-500">
                  Classification History
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-emerald-500">
                  About & Architecture
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-emerald-500">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Internship Project Details
            </h4>
            <div className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <p>
                <span className="font-medium text-slate-800 dark:text-slate-200">Project Owner:</span>{' '}
                MAGULURI SRI ANJANEYULU
              </p>
              <div className="flex items-center gap-2 text-xs">
                <Cpu className="h-4 w-4 text-emerald-500" />
                <span>React + Three.js + Express + Google Gemini API</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Database className="h-4 w-4 text-orange-500" />
                <span>Persistent SQLite History · Zero Permanent Image Storage</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} FruitAI — AI-Based Fruit Classification Web Application.
          </p>
          <p>Built by MAGULURI SRI ANJANEYULU</p>
        </div>
      </div>
    </footer>
  );
}
