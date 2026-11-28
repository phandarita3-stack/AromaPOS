'use client';

import dynamic from 'next/dynamic';

const AppContent = dynamic(
  () => import('@/App').then((mod) => mod.AppContent),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen w-screen flex flex-col items-center justify-center bg-white text-slate-800 font-sans select-none">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center animate-pulse text-emerald-600">
          <span className="text-xl">☕</span>
        </div>
        <p className="mt-4 text-xs font-mono text-slate-500">Loading Admin Portal...</p>
      </div>
    ),
  }
);

export default function AdminPage() {
  return <AppContent forcePos={true} initialTab="dashboard" />;
}
