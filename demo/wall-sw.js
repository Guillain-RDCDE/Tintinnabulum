// The wall's own copy of itself: a service worker that answers only when the
// network does not.
//
// A wall that loses its network keeps playing, but a wall that is reloaded
// without one -- a power cut overnight, the page's own `reload` -- used to
// come back as the browser's error page. So an exhibition keeps a copy of what
// it needs: the page, its modules, the recorded notes and the recorded day.
//
// The network always comes first, and is asked again rather than trusted from
// the browser's own cache, so a wall reloaded with a network hangs what is
// published that minute. Three rules keep that from ever hanging a mixture:
//
//   A load is one version. Its page and modules all come from the network, or
//   all from one copy; a network lost half way through a release starts the
//   load over, from the copy.
//
//   A copy is of a version that has run here: the very files the network gave
//   a wall that then came up. A wall that is itself running from the copy
//   leaves it alone.
//
//   A copy is whole. It is written beside the last one, the page at the very
//   end, and only then is the last one deleted; one without its page is one
//   that was interrupted, and is never looked at.
//
// The scope is the address of an exhibition, up to its `exhibition=1` (see
// offline.js), so the sandbox and an ordinary projection never meet it, even
// on a machine that hangs one. `offline=0` takes the worker and the copy away.

// The number changes when the shape of the copy does, not at each release.
const PREFIX = 'tintinnabulum-wall-';
const COPY = PREFIX + 'v1-';
// One copy, in bytes; there are two for the moment it takes to change them. It
// is a few megabytes today, and an address naming a huge recording keeps the
// rest and leaves that out.
const MOST = 32 * 1048576;
// How long the network may say nothing at all, to any request, before it is
// taken for gone. A router that is up with nothing behind it does not refuse,
// it is silent; a slow line is slow, but it is not that.
const PATIENCE = 10000;

const PAGE = new URL('project.html', self.location.href).href;
const bare = (url) => url.split('#')[0];

// The loads of the page, by client: the copy each is served from, or what the
// network has given it so far. Kept in memory only: a load is over long before
// the browser puts an idle worker to sleep.
const loads = new Map();
// Addresses whose next load is to come from the copy without asking.
const fromCopy = new Set();

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// --- the copy -------------------------------------------------------------

/** The name of the copy to use: the latest that is whole, or none. */
async function current() {
  const names = (await caches.keys()).filter((n) => n.startsWith(COPY));
  names.sort((a, b) => Number(b.slice(COPY.length)) - Number(a.slice(COPY.length)));
  for (const name of names) if (await caches.match(PAGE, { cacheName: name })) return name;
  return null;
}

const kept = (name, url) => (name ? caches.match(url, { cacheName: name }) : undefined);

/**
 * A file as this worker hands it over, and not to be kept by anybody else. The
 * browser holds what a page loaded in memory, and on a reload would otherwise
 * use a module again without asking here, which hangs last week's module in
 * this week's page.
 */
const file = (body, from) => new Response(body, {
  headers: { 'Content-Type': from.headers.get('Content-Type') || 'application/octet-stream', 'Cache-Control': 'no-store' },
});

// --- the network ------------------------------------------------------------

// A request given up for the copy is also dropped (`quit`): left hanging, it
// would hold the line it is waiting on, and the next load would wait behind it.
let heard = 0; // when anything last came down the line, for any request

/** The network's answer. A body cut half way is a failure, not an answer. */
async function ask(request, quit = new AbortController()) {
  const res = await fetch(request, { cache: 'no-cache', signal: quit.signal });
  heard = performance.now();
  if (!res.ok || !res.body) return res;
  const parts = [];
  for (const reader = res.body.getReader(); ;) {
    const { done, value } = await reader.read();
    heard = performance.now();
    if (done) break;
    parts.push(value);
  }
  return file(new Blob(parts), res);
}

/** An answer, or null when the request failed or the line went silent. */
function soon(asked) {
  const from = performance.now();
  return new Promise((done) => {
    const look = setInterval(() => {
      if (performance.now() - Math.max(from, heard) > PATIENCE) finish(null);
    }, 500);
    const finish = (res) => {
      clearInterval(look);
      done(res);
    };
    asked.then(finish, () => finish(null));
  });
}

// --- answering ----------------------------------------------------------------

async function answerPage(request, id) {
  const load = { copy: null, files: new Map() };
  loads.set(id, load);
  // Loads that never came to anything are not worth remembering.
  if (loads.size > 8) loads.delete(loads.keys().next().value);

  const quit = new AbortController();
  let asked = null;
  let res = null;
  if (!fromCopy.delete(bare(request.url))) {
    asked = ask(request, quit);
    res = await soon(asked);
    if (res && res.ok) {
      load.files.set(PAGE, await res.clone().arrayBuffer());
      return res;
    }
    // A redirect is an answer: a site that has moved must be followed.
    if (res && res.type === 'opaqueredirect') return res;
  }
  const name = await current();
  const copy = await kept(name, PAGE);
  if (copy) {
    quit.abort();
    load.copy = name;
    return copy;
  }
  return res || asked || ask(request);
}

/** Notes and recordings, each on its own: the network's, or the one that was kept. */
async function answerFile(request) {
  const quit = new AbortController();
  const asked = ask(request, quit);
  const res = await soon(asked);
  if (res && res.ok) return res;
  const copy = await kept(await current(), request.url);
  if (copy) quit.abort();
  return copy || res || asked;
}

const same = (a, b) => {
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  return x.every((v, i) => v === y[i]);
};

/** Modules, all of one version. */
async function answerModule(request, id) {
  const { url } = request;
  const load = loads.get(id);
  // A page that was open before this worker was: nothing is known of it.
  if (!load) return fetch(request);
  if (load.copy) return (await kept(load.copy, url)) || Response.error();

  const quit = new AbortController();
  const asked = ask(request, quit);
  const res = await soon(asked);
  const body = res && res.ok ? await res.clone().arrayBuffer() : null;
  if (!load.copy) {
    if (body) {
      load.files.set(url, body);
      return res;
    }
    const name = await current();
    if (!name) return res || asked;
    quit.abort();
    // If all it has been given so far is what the copy holds, the load can go
    // on from the copy. If not, a release is half hung: start over.
    let alike = true;
    for (const [given, bytes] of load.files) {
      const old = await kept(name, given);
      alike = alike && Boolean(old) && same(bytes, await old.arrayBuffer());
    }
    if (!load.copy) {
      if (!alike) {
        startOver(load, id);
        return Response.error();
      }
      load.copy = name;
    }
  }
  return (await kept(load.copy, url)) || Response.error();
}

/** Load the page again, from the copy. If the browser will not, the page's own watch does. */
async function startOver(load, id) {
  if (load.over) return;
  load.over = true;
  const client = await self.clients.get(id);
  if (!client) return;
  fromCopy.add(bare(client.url));
  await client.navigate(client.url).catch(() => {});
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') e.respondWith(answerPage(request, e.resultingClientId));
  else if (request.destination === 'script') e.respondWith(answerModule(request, e.clientId));
  else e.respondWith(answerFile(request));
});

// --- taking the copy ----------------------------------------------------

// Every module is imported by a plain relative path, so the list of them is
// read from the modules rather than written down where it could go stale.
const IMPORT = /\b(?:from|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g;
const SCRIPT = /<script[^>]*\ssrc="([^"]+)"/g;

/** The page is up: keep the version it is running, with the files it named. */
async function takeCopy(files, id) {
  const last = await current();
  const load = loads.get(id);
  const ran = load && !load.copy ? load.files : new Map();
  loads.delete(id);
  if (last && !ran.has(PAGE)) return stays(last);

  const got = new Map();
  let bytes = 0;
  let missing = 0;
  const add = (url, body, from) => {
    if (bytes + body.byteLength > MOST) return false;
    bytes += body.byteLength;
    got.set(url, file(body, from));
    return true;
  };

  const seen = new Set([PAGE]);
  for (let wave = [PAGE]; wave.length;) {
    // With no copy to lose, a page that was open before this worker is copied
    // from the network. Otherwise only what ran will do.
    if (last && !wave.every((url) => ran.has(url))) return stays(last);
    const texts = await Promise.all(wave.map(async (url) => {
      const type = { headers: new Headers({ 'Content-Type': url === PAGE ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }) };
      let body = ran.get(url);
      if (!body) {
        const res = await soon(ask(url));
        if (!res || !res.ok) throw new Error(`${res ? res.status : 'no answer'} for ${url}`);
        body = await res.arrayBuffer();
      }
      if (!add(url, body, type)) throw new Error('the copy is too large');
      return new TextDecoder().decode(body);
    }));
    const next = [];
    texts.forEach((text, i) => {
      for (const [, path] of text.matchAll(wave[i] === PAGE ? SCRIPT : IMPORT)) {
        const url = new URL(path, wave[i]).href;
        if (!seen.has(url)) {
          seen.add(url);
          next.push(url);
        }
      }
    });
    wave = next;
  }
  // One at a time and in the order given, so what a limit leaves out is the end.
  for (const url of files) {
    if (seen.has(url) || new URL(url).origin !== self.location.origin) continue;
    seen.add(url);
    const res = await soon(ask(url));
    const from = res || (await kept(last, url));
    if (!from) throw new Error(`no answer for ${url}`);
    if (!from.ok || !add(url, await from.arrayBuffer(), from)) missing++;
  }

  // What an interrupted one left behind goes first, to make room.
  for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== last) await caches.delete(name);
  const name = COPY + (last ? Number(last.slice(COPY.length)) + 1 : 1);
  try {
    const cache = await caches.open(name);
    const page = got.get(PAGE);
    got.delete(PAGE);
    await Promise.all([...got].map(([url, res]) => cache.put(url, res)));
    await cache.put(PAGE, page);
  } catch (err) {
    await caches.delete(name);
    throw err;
  }
  if (last) await caches.delete(last);
  return { files: got.size + 1, bytes, missing };
}

const stays = async (name) => ({ files: (await (await caches.open(name)).keys()).length, stays: true });

self.addEventListener('message', (e) => {
  const { type, files } = e.data || {};
  if (!e.source) return;
  if (type === 'stuck') fromCopy.add(bare(e.source.url));
  // One at a time, whichever window or worker asks.
  if (type === 'keep') {
    e.waitUntil(navigator.locks.request(PREFIX, () => takeCopy(files || [], e.source.id)).then(
      (copy) => e.ports[0].postMessage(copy),
      (err) => e.ports[0].postMessage({ error: String((err && err.message) || err) }),
    ));
  }
});
