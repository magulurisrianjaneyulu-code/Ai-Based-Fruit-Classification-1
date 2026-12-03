import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Mail, MessageSquare, Send, User } from 'lucide-react';
import { submitContactForm } from '../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusError, setStatusError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validateClient = () => {
    const errors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 100) {
      errors.name = 'Name must be between 2 and 100 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.email = 'Please provide a valid email address.';
    }
    if (message.length < 10 || message.length > 2000) {
      errors.message = 'Message must be between 10 and 2000 characters.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusError('');
    setSuccessMessage('');

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await submitContactForm({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      });
      setSuccessMessage(res.message || 'Message submitted successfully!');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      if (err.fields) {
        setFieldErrors(err.fields);
      }
      setStatusError(err.message || 'Unable to submit your message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3.5 py-1 text-xs font-semibold text-orange-500">
          <Mail className="h-3.5 w-3.5" />
          Get in Touch
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Contact Project Team
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-300">
          Have feedback, questions, or suggestions about FruitAI? Send a message directly to the
          backend SQLite store.
        </p>
      </motion.div>

      <div className="glass-card mt-8 rounded-3xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              <User className="h-4 w-4 text-emerald-500" />
              Full Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-rose-500">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              <Mail className="h-4 w-4 text-orange-500" />
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-rose-500">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              <MessageSquare className="h-4 w-4 text-emerald-500" />
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Write your question or feedback (minimum 10 characters)..."
              className="w-full rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
            {fieldErrors.message && (
              <p className="mt-1 text-xs text-rose-500">{fieldErrors.message}</p>
            )}
          </div>

          {statusError && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-500">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{statusError}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-600 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 px-6 py-3.5 text-sm font-semibold text-white shadow-glow-green transition hover:opacity-95 disabled:opacity-60 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
