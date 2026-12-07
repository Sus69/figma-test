'use client';

import Script from 'next/script';
import { useEffect } from 'react';

import { STOP_MARKUP } from './signatureMarkup';

/* The section is the reference implementation, verbatim: same ids, same
   classes, same engine (public/ref/stop.js). */
export default function Signature() {
  useEffect(() => {
    const root = document.documentElement;
    const fallback = window.setTimeout(() => {
      if (!root.classList.contains('is-reveal')) root.classList.add('is-static');
    }, 3200);
    return () => {
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: STOP_MARKUP }} />
      <Script src='/ref/stop.js' strategy='afterInteractive' />
    </>
  );
}
