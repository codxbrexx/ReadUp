'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { GradedBook } from './books-data';

const CACHE = 'readup-offline-books-v1';
function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function bookPage(book: GradedBook) {
  const sections = book.chapters.map(
    (chapter, index) => `<section id="chapter-${index}">
    <h2>${escapeHtml(chapter.title)}</h2>${chapter.paragraphs.map((p) => '<p>' + escapeHtml(p) + '</p>').join('')}
    </section>`
  );
  const links = book.chapters.map(
    (chapter, i) => `<li><a href="#chapter-${i}">${escapeHtml(chapter.title)}</a></li>`
  );
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escapeHtml(book.title)}</title><style>body{font:1.2rem/1.65 Georgia,serif;max-width:65ch;margin:auto;padding:1rem}section{margin:3rem 0}</style>
    <main><h1>${escapeHtml(book.title)}</h1><p>${escapeHtml(book.author)}</p><nav aria-label="Chapters"><ol>${links.join('')}</ol></nav>
    ${sections.join('')}</main><script>
    const key = 'readup:offline-position:' + location.pathname;
    try {
      const previous = localStorage.getItem(key);
      if (!location.hash && previous && document.getElementById(previous)) document.getElementById(previous).scrollIntoView();
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          try { localStorage.setItem(key,entry.target.id); } catch {}
        }
      }, {rootMargin:'0px 0px -75% 0px'});
      document.querySelectorAll('section').forEach(section => observer.observe(section));
    } catch {}
    </script></html>`;
}

export function OfflineBook({ book }: { book: GradedBook }) {
  const path =
    '/offline/book/' + encodeURIComponent(book.id) + '/' + encodeURIComponent(book.version);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    window.caches
      ?.open(CACHE)
      .then((cache) => cache.match(path))
      .then((hit) => {
        if (active) setSaved(Boolean(hit));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [path]);
  const html = bookPage(book);
  async function change() {
    setBusy(true);
    try {
      const cache = await caches.open(CACHE);
      if (saved) {
        await cache.delete(path);
        setSaved(false);
        setMessage('Offline copy removed.');
      } else {
        const registration = await navigator.serviceWorker.register('/offline/reader-worker.js', {
          scope: '/offline/',
        });
        const worker = registration.installing ?? registration.waiting ?? registration.active;
        if (!worker) throw new Error();
        if (worker.state !== 'activated')
          await new Promise<void>((resolve, reject) => {
            function changed() {
              if (!worker || (worker.state !== 'activated' && worker.state !== 'redundant')) return;
              worker.removeEventListener('statechange', changed);
              if (worker.state === 'activated') resolve();
              else reject(new Error());
            }
            worker.addEventListener('statechange', changed);
            changed();
          });
        await cache.put(
          path,
          new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
        );
        setSaved(true);
        setMessage('Ready. Bookmark the offline reader to reopen it without a connection.');
      }
    } catch {
      setMessage(
        'This browser could not change the offline copy. Check available storage and retry.'
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-3 space-y-2">
      <Button variant="secondary" size="sm" disabled={busy} onClick={change}>
        {saved
          ? 'Remove offline copy'
          : `Download text pack (${Math.ceil(new Blob([html]).size / 1024)} KB)`}
      </Button>
      {saved && (
        <a href={path} className="ml-3 underline text-primary">
          Open offline reader
        </a>
      )}
      <p role="status" className="text-sm">
        {message}
      </p>
    </div>
  );
}
