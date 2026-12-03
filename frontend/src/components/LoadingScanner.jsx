import React from 'react';
import { motion } from 'framer-motion';
import { ScanLine, Sparkles } from 'lucide-react';

export default function LoadingScanner({ message = 'Analyzing fruit with Google Gemini AI...' }) {
  return (
    <div className="glass-card relative overflow-hidden rounded-3xl p-8 text-center">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-500/60"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-full border-2 border-orange-500/60 border-t-transparent"
          />
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-orange-500 text-white shadow-glow-green">
            <Sparkles className="h-7 w-7 animate-pulse" />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-emerald-500">
          <ScanLine className="h-4 w-4" />
          <span>AI Vision Processing</span>
        </div>

        <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
          {message}
        </h3>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Validating image payload, querying multimodal Gemini model, and structuring botanical &
          nutritional metadata.
        </p>

        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-emerald-500 via-lime-400 to-orange-500"
          />
        </div>
      </div>
    </div>
  );
}
