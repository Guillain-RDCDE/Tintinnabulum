// The page's side of the wall's own copy: ask for it, or take it away.
//
// The copy itself, and the rule that the network always comes first, are in
// wall-sw.js. Only an exhibition calls keepOffline; nothing else in the site
// registers a worker.

const WORKER = new URL('wall-sw.js', import.meta.url).href;
const PAGE = new URL('project.html', import.meta.url).href;
const PREFIX = 'tintinnabulum-wall-';

/**
 * This address up to its `exhibition=1`. A scope is the beginning of an
 * address, so the worker sees this wall however it is told to hang, and not a
 * project.html that is no exhibition.
 */
const scopeOf = (search) => PAGE + (/^\?(?:.*?&)?exhibition=1(?=&|$)/.exec(search) || ['?exhibition=1'])[0];

/**
 * Keep a copy of this page, its modules and `files` for a reload with no
 * network. Called once the wall is up. A copy that could not be taken is asked
 * for again every `retry` ms, for as long as the page lives; a wall that is
 * running from the copy leaves it as it is, and is told so.
 *
 * @param {string[]} files          addresses of what the modules do not name
 * @param {(copy) => void} report   { files, bytes, missing }, { files, stays } or { error }, each time
 */
export async function keepOffline(files, report, { retry = 600_000 } = {}) {
  const workers = navigator.serviceWorker;
  // Browsers offer one over https and on localhost, and nowhere else.
  if (!workers) return report({ error: 'no service worker here: the address must be https or localhost' });
  let again = 0;
  const ask = async () => {
    clearTimeout(again);
    // Set before asking: a worker stopped half way never answers.
    again = setTimeout(ask, retry);
    try {
      // The worker's own file is never taken from the browser's cache either.
      await workers.register(WORKER, { scope: scopeOf(location.search), updateViaCache: 'none' });
      const { active } = await workers.ready;
      const line = new MessageChannel();
      line.port1.onmessage = (m) => {
        if (!m.data.error) clearTimeout(again);
        report(m.data);
      };
      active.postMessage({ type: 'keep', files }, [line.port2]);
    } catch (e) {
      report({ error: String((e && e.message) || e) });
    }
  };
  // A new worker may keep its copy in another shape, so it is asked as well.
  workers.addEventListener('controllerchange', ask);
  await ask();
}

/** Take the worker and its copy off this machine. */
export async function forgetOffline() {
  if (!navigator.serviceWorker) return;
  for (const found of await navigator.serviceWorker.getRegistrations()) {
    if (found.scope.startsWith(PAGE)) await found.unregister();
  }
  // After any copy still being written.
  await navigator.locks.request(PREFIX, async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX)) await caches.delete(name);
  });
}
