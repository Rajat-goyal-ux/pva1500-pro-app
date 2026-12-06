'use client';

import { useRef } from 'react';
import Script from 'next/script';

const publisher = 'ca-pub-2090516545725907';

export function GuideAd({ slot }) {
  const requested = useRef(false);
  if (!/^\d+$/.test(slot ?? '')) return null;

  return (
    <aside aria-label="Advertisement" className="my-6 border-y border-slate-700 py-3">
      <p className="text-center text-xs text-slate-400">Advertisements</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={publisher}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisher}`}
        crossOrigin="anonymous"
        onReady={() => {
          if (requested.current) return;
          requested.current = true;
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }}
      />
    </aside>
  );
}
