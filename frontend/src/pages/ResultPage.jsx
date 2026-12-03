import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Apple,
  ArrowLeft,
  CheckCircle2,
  HeartPulse,
  Info,
  ListChecks,
  RefreshCw,
  Sparkles,
  Utensils,
} from 'lucide-react';
import ResultFruitCanvas from '../three/ResultFruitCanvas';
import { fetchHistoryById } from '../services/api';

export default function ResultPage({ isDark }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const stateResult = location.state?.result || null;
  const imageDataUrl = location.state?.imageDataUrl || '';

  const [record, setRecord] = useState(stateResult);
  const [loading, setLoading] = useState(Boolean(id && !stateResult));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id || stateResult) return;
    setLoading(true);
    fetchHistoryById(id)
      .then((res) => {
        setRecord({ ...res.data, isFruit: true });
      })
      .catch((err) => {
        setError(err.message || 'Unable to load classification record.');
      })
      .finally(() => setLoading(false));
  }, [id, stateResult]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="glass-card mx-auto max-w-md rounded-3xl p-8">
          <Sparkles className="mx-auto h-8 w-8 animate-spin text-emerald-500" />
          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
            Loading classification details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-card rounded-3xl p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-orange-500" />
          <h2 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {error ? 'Record Unavailable' : 'No Classification Result Yet'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {error || 'Upload or capture a fruit image to view AI classification results.'}
          </p>
          <Link
            to="/classify"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-glow-green"
          >
            Go to Classify Fruit
          </Link>
        </div>
      </div>
    );
  }

  const isFruit = record.isFruit !== false && Boolean(record.fruitName);

  if (!isFruit) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-6 sm:p-8"
        >
          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            {imageDataUrl && (
              <div className="md:col-span-5">
                <img
                  src={imageDataUrl}
                  alt="Analyzed upload"
                  className="max-h-72 w-full rounded-2xl border border-slate-200/70 object-contain dark:border-white/10"
                />
              </div>
            )}
            <div className={imageDataUrl ? 'md:col-span-7' : 'md:col-span-12'}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-500">
                <AlertCircle className="h-3.5 w-3.5" />
                No Recognizable Fruit Detected
              </span>
              <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                Could Not Identify a Fruit
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {record.description ||
                  'The uploaded image does not clearly depict a fruit or was too unclear to classify reliably.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/classify')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-glow-green"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </button>
                <Link
                  to="/history"
                  className="glass-card inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  View History
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={id ? '/history' : '/classify'}
          className="glass-card inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400/50 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {id ? 'Back to History' : 'Back to Upload'}
        </Link>

        {record.createdAt && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Classified on {new Date(record.createdAt).toLocaleString()}
          </span>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6 sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: 3D Fruit Model + Uploaded Image */}
          <div className="space-y-4 lg:col-span-5">
            <ResultFruitCanvas fruitName={record.fruitName} isDark={isDark} />

            {imageDataUrl ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950/40 p-2 dark:border-white/10">
                <p className="mb-1.5 px-1 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Analyzed Input Image (Not Stored Permanently)
                </p>
                <img
                  src={imageDataUrl}
                  alt={record.fruitName}
                  className="max-h-52 w-full rounded-xl object-contain"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/70 bg-white/40 p-3 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                Original uploaded image is not retained on the server by default for user privacy.
              </div>
            )}
          </div>

          {/* Right Column: Structured AI Result Details */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Identified Fruit
                </span>
                <span className="rounded-full bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-500">
                  {record.category || 'Fruit'}
                </span>
                {typeof record.confidence === 'number' && (
                  <span className="rounded-full border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
                    Model Score: {Math.round(record.confidence * 100)}%
                  </span>
                )}
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                {record.fruitName}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                {record.description}
              </p>
            </div>

            {/* Characteristics & Common Uses */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
                  <ListChecks className="h-4 w-4" />
                  Characteristics
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                  {record.characteristics?.length > 0 ? (
                    record.characteristics.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-500">No characteristics listed.</li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-500">
                  <Utensils className="h-4 w-4" />
                  Common Uses
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                  {record.commonUses?.length > 0 ? (
                    record.commonUses.map((use, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                        <span>{use}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-slate-500">Fresh consumption & culinary preparation.</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Nutritional Information */}
            <div className="rounded-2xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
                <Apple className="h-4 w-4" />
                Nutritional Information (Approximate)
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Calories: </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {record.nutrition?.calories || 'Varies by cultivar'}
                  </span>
                </div>
              </div>
              {record.nutrition?.vitamins?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {record.nutrition.vitamins.map((vit, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300"
                    >
                      {vit}
                    </span>
                  ))}
                </div>
              )}
              <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Nutritional values are approximate AI-generated estimates per 100g and vary by
                cultivar, ripeness, and portion size.
              </p>
            </div>

            {/* Health Information with Disclaimer */}
            {record.healthInfo && (
              <div className="rounded-2xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-500">
                  <HeartPulse className="h-4 w-4" />
                  Health & Wellness Notes
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {record.healthInfo}
                </p>
                <p className="mt-2 text-[11px] italic text-slate-500 dark:text-slate-400">
                  Disclaimer: Health notes are provided for general educational purposes only and do
                  not constitute medical or dietary advice.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/classify')}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-glow-green transition hover:opacity-95"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
              <Link
                to="/classify"
                className="glass-card inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-400/50 dark:text-white"
              >
                <Sparkles className="h-4 w-4 text-emerald-500" />
                Identify Another Fruit
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
