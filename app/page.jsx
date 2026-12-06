'use client';

import React from 'react';
import { AuthProvider } from '../src/context/AuthContext';
import { App as AppContent } from '../src/App';

export default function Home() {
  return (
    <AuthProvider>
      <nav aria-label="Site navigation" className="relative z-20 flex flex-wrap justify-center gap-x-5 gap-y-2 px-4 py-3 text-sm text-cyan-200">
        <a href="/guides" className="underline">Solar analysis guides</a>
        <a href="/guides/inspection-lab" className="underline">Practice lab</a>
        <a href="/privacy" className="underline">Privacy policy</a>
      </nav>
      <AppContent />
    </AuthProvider>
  );
}
