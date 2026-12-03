import React from 'react';

export function hasWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export const FRUIT_EMOJI_FALLBACK = {
  apple: '🍎',
  banana: '🍌',
  mango: '🥭',
  orange: '🍊',
  grapes: '🍇',
  pineapple: '🍍',
  strawberry: '🍓',
  default: '🍏',
};

export function WebGLFallback({ fruitKey = 'default', title = 'Interactive 3D Preview' }) {
  const icon = FRUIT_EMOJI_FALLBACK[fruitKey] || FRUIT_EMOJI_FALLBACK.default;
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/15 via-transparent to-orange-500/15 p-6 text-center">
      <div className="animate-float-slow flex h-28 w-28 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10 text-6xl shadow-glow-green">
        {icon}
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</p>
      <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
        3D WebGL acceleration is unavailable on this device. Displaying optimized 2D visual fallback.
      </p>
    </div>
  );
}

export class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn('3D scene fallback activated:', error?.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <WebGLFallback
          fruitKey={this.props.fruitKey}
          title={this.props.fallbackTitle || '3D Fruit Visualizer'}
        />
      );
    }
    return this.props.children;
  }
}
