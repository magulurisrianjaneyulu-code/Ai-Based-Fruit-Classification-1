import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Ambient3DBackground from './three/Ambient3DBackground';
import HomePage from './pages/HomePage';
import ClassifyPage from './pages/ClassifyPage';
import ResultPage from './pages/ResultPage';
import HistoryPage from './pages/HistoryPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('fruitai-theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('fruitai-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <div
          className={`relative flex min-h-screen min-h-[100dvh] flex-col transition-colors duration-300 ${
            isDark ? 'mesh-bg-dark text-slate-100' : 'mesh-bg-light text-slate-900'
          }`}
        >
          <Ambient3DBackground isDark={isDark} />
          <div className="relative z-10 flex min-h-screen min-h-[100dvh] flex-col">
            <Navbar isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage isDark={isDark} />} />
                <Route path="/classify" element={<ClassifyPage />} />
                <Route path="/result" element={<ResultPage isDark={isDark} />} />
                <Route path="/result/:id" element={<ResultPage isDark={isDark} />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}
