import { lazy } from 'react';

// Wraps React.lazy so a failed dynamic import (almost always a STALE chunk after
// a new deploy — the open tab's index references old hashed files that now 404)
// triggers a one-time full reload to fetch the fresh build, instead of crashing
// to a blank page. If it fails again shortly after, we let the error surface to
// the ErrorBoundary rather than reload-looping.
export function lazyWithRetry(factory) {
  return lazy(() =>
    factory().catch((err) => {
      const KEY = 'chunkReloadAt';
      const last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last > 10000) {
        sessionStorage.setItem(KEY, String(Date.now()));
        window.location.reload();
        return new Promise(() => {}); // keep suspended; the page is reloading
      }
      throw err;
    })
  );
}

export default lazyWithRetry;
