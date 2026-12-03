import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  FileImage,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import CameraCapture from '../components/CameraCapture';
import LoadingScanner from '../components/LoadingScanner';
import { classifyFruitImage, fetchHealth } from '../services/api';
import { prepareFruitImageFile } from '../utils/imageOptimizer';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ClassifyPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [mode, setMode] = useState('upload'); // 'upload' | 'camera'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState('');
  const [isClassifying, setIsClassifying] = useState(false);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline', geminiConfigured: false }));
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validateAndSetFile = async (file) => {
    setValidationError('');
    setApiError('');

    if (!file) return;

    try {
      const preparedFile = await prepareFruitImageFile(file);

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      const nextUrl = URL.createObjectURL(preparedFile);
      setSelectedFile(preparedFile);
      setPreviewUrl(nextUrl);
    } catch (err) {
      setValidationError(err?.message || 'Unable to process the selected image file.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleClearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setValidationError('');
    setApiError('');
  };

  const handleCameraCapture = (file) => {
    validateAndSetFile(file);
    setMode('upload');
  };

  const handleIdentify = async () => {
    if (!selectedFile) {
      setValidationError('Please upload or capture a fruit image first.');
      return;
    }

    setApiError('');
    setIsClassifying(true);

    try {
      const response = await classifyFruitImage(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        navigate('/result', {
          state: {
            result: response.data,
            imageDataUrl: typeof reader.result === 'string' ? reader.result : '',
          },
        });
      };
      reader.onerror = () => {
        navigate('/result', {
          state: {
            result: response.data,
            imageDataUrl: '',
          },
        });
      };
      reader.readAsDataURL(selectedFile);
    } catch (err) {
      setApiError(err.message || 'Classification failed. Please try again.');
      setIsClassifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-500">
          <Sparkles className="h-3.5 w-3.5" />
          Real-Time Multimodal Fruit Recognition
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Classify a Fruit Image
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Upload a photo from your device or use your live camera. Supported formats: JPEG, PNG,
          WebP up to 10 MB.
        </p>
      </motion.div>

      {/* Honest Gemini Configuration Banner */}
      {health && !health.geminiConfigured && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <p className="font-semibold">Google Gemini API Key Not Configured</p>
            <p className="mt-1 text-xs leading-relaxed opacity-90">
              {health.status === 'offline'
                ? 'Backend API is currently unreachable. On localhost, start the backend server; on Vercel, verify your deployment logs.'
                : 'Add your GEMINI_API_KEY in backend/.env (localhost) or Vercel Environment Variables to enable live AI fruit classification. No fake or mock results will be generated.'}
            </p>
          </div>
        </div>
      )}

      <div className="mt-8">
        {isClassifying ? (
          <LoadingScanner />
        ) : (
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            {/* Mode Switcher */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setMode('upload')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    mode === 'upload'
                      ? 'bg-gradient-to-r from-emerald-500 to-orange-500 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <UploadCloud className="h-4 w-4" />
                  Upload Image
                </button>
                <button
                  type="button"
                  onClick={() => setMode('camera')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    mode === 'camera'
                      ? 'bg-gradient-to-r from-emerald-500 to-orange-500 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Camera className="h-4 w-4" />
                  Live Camera
                </button>
              </div>

              <span className="text-xs text-slate-500 dark:text-slate-400">
                Max 10 MB · JPEG, PNG, WebP
              </span>
            </div>

            {mode === 'camera' ? (
              <CameraCapture
                onCapture={handleCameraCapture}
                onError={(msg) => setValidationError(msg)}
              />
            ) : !previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-300/90 hover:border-emerald-400 hover:bg-emerald-500/5 dark:border-white/15'
                }`}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-orange-500/20 text-emerald-500">
                  <UploadCloud className="h-8 w-8" />
                </div>
                <p className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Drag & drop a fruit image here
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  or click to browse files from your computer or mobile gallery
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                  <FileImage className="h-3.5 w-3.5 text-orange-500" />
                  JPEG, PNG, WebP · Up to 10 MB
                </span>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-12 md:items-center">
                <div className="md:col-span-7">
                  <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950/80 dark:border-white/10">
                    <img
                      src={previewUrl}
                      alt="Uploaded fruit preview"
                      className="max-h-[380px] w-full object-contain"
                    />
                  </div>
                </div>

                <div className="space-y-4 md:col-span-5">
                  <div className="rounded-2xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
                      Selected Image
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {selectedFile?.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {selectedFile?.type} · {formatBytes(selectedFile?.size)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={handleIdentify}
                      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 px-5 py-3.5 text-sm font-semibold text-white shadow-glow-green transition hover:opacity-95"
                    >
                      <Sparkles className="h-4 w-4" />
                      Identify Fruit
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="glass-card inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400/50 dark:text-slate-200"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Replace
                      </button>

                      <button
                        type="button"
                        onClick={handleClearImage}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {validationError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {apiError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-600 dark:text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">AI Classification Error</p>
                  <p className="mt-0.5 text-xs opacity-90">{apiError}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
