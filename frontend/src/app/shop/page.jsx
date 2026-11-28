'use client';

import dynamic from 'next/dynamic';

const PublicEcommerceHome = dynamic(
  () => import('@/components/ecommerce/PublicEcommerceHome').then((mod) => mod.PublicEcommerceHome),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen w-screen flex flex-col items-center justify-center bg-white text-slate-800 font-sans">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center animate-pulse text-emerald-600">
          <span className="text-xl">☕</span>
        </div>
        <p className="mt-4 text-xs font-mono text-slate-500">Loading Aroma Coffee Storefront...</p>
      </div>
    ),
  }
);

export default function ShopPage() {
  return <PublicEcommerceHome onSwitchToPos={() => { window.location.href = '/pos'; }} />;
}

