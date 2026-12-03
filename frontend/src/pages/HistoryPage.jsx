import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Calendar,
  Eye,
  Filter,
  History as HistoryIcon,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { clearAllHistory, deleteHistoryRecord, fetchHistory } from '../services/api';

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [allFruitNames, setAllFruitNames] = useState([]);
  const [search, setSearch] = useState('');
  const [fruitFilter, setFruitFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadHistory = useCallback(async (searchQuery, selectedFruit) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchHistory({ search: searchQuery, fruit: selectedFruit });
      const items = res.data || [];
      setRecords(items);

      if (!searchQuery && (!selectedFruit || selectedFruit === 'all')) {
        const uniqueNames = Array.from(new Set(items.map((i) => i.fruitName).filter(Boolean))).sort();
        setAllFruitNames(uniqueNames);
      }
    } catch (err) {
      setError(err.message || 'Failed to load classification history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadHistory(search, fruitFilter);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, fruitFilter, loadHistory]);

  const handleDeleteOne = async (id) => {
    setBusyId(id);
    try {
      await deleteHistoryRecord(id);
      setRecords((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || 'Unable to delete record.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClearAll = async () => {
    setLoading(true);
    try {
      await clearAllHistory();
      setRecords([]);
      setAllFruitNames([]);
      setConfirmClear(false);
    } catch (err) {
      setError(err.message || 'Unable to clear history.');
    } finally {
      setLoading(false);
    }
  };

  const fruitOptions = useMemo(() => {
    const combined = new Set([...allFruitNames, ...records.map((r) => r.fruitName).filter(Boolean)]);
    return Array.from(combined).sort();
  }, [allFruitNames, records]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
            <HistoryIcon className="h-3.5 w-3.5" />
            SQLite Persistent Storage
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            Classification History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Browse, search, filter, and manage previously identified fruits.
          </p>
        </div>

        {records.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/20"
          >
            <Trash2 className="h-4 w-4" />
            Clear History
          </button>
        )}
      </div>

      {/* Search and Filter Controls */}
      <div className="glass-card mt-6 grid gap-3 rounded-2xl p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by fruit name, category, or description..."
            className="w-full rounded-xl border border-slate-200/80 bg-white/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </div>

        <div className="relative sm:col-span-4">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={fruitFilter}
            onChange={(e) => setFruitFilter(e.target.value)}
            aria-label="Filter by fruit"
            className="w-full appearance-none rounded-xl border border-slate-200/80 bg-white/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/10 dark:bg-slate-900 dark:text-white"
          >
            <option value="all">All Fruits</option>
            {fruitOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Records List */}
      <div className="mt-6">
        {loading ? (
          <div className="glass-card rounded-3xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading classification records...
          </div>
        ) : records.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <Sparkles className="mx-auto h-10 w-10 text-emerald-500" />
            <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
              No Classification Records Found
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {search || fruitFilter !== 'all'
                ? 'Try clearing your search or fruit filter.'
                : 'Classify a fruit image to save your first record here.'}
            </p>
            <Link
              to="/classify"
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow-green"
            >
              Classify Fruit Now
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {records.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.04, 0.3) }}
                className="glass-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-emerald-400/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-500">
                        {item.category || 'Fruit'}
                      </span>
                      <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                        {item.fruitName}
                      </h3>
                    </div>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDeleteOne(item.id)}
                      title="Delete record"
                      className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-white/10">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(item.createdAt).toLocaleString()}
                  </span>

                  <Link
                    to={`/result/${item.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 transition hover:text-emerald-400"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View 3D Result
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-3xl p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Clear All Classification History?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This will permanently remove all saved fruit classification records from the SQLite
              database. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="glass-card rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
