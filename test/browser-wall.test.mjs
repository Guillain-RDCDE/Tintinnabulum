// A wall on its own, in a browser: no network, closing time, a late recording.
//
// These need a server that can be taken away and brought back with something
// else on it, so they have one of their own rather than the ingest's: the site
// under a sub-path and told to be kept ten minutes, both as GitHub Pages
// serves it, because a copy that is right at the root of a server that forbids
// caching can still be wrong there.
//
//   npm run test:wall

import http from 'node:http';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tally, launchBrowser } from './harness.mjs';
import { exhibition, exhibitionAt } from '../src/exhibition.js';

const { ok, finish } = tally();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.TEST_PORT || 8797);
const MOUNT = '/Tintinnabulum/';
const SITE = `http://127.0.0.1:${PORT}${MOUNT}`;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.gz': 'application/gzip', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- the server ---------------------------------------------------------
const site = {
  published: {},   // path -> (text) => text: what a release changed
  mode: 'open',    // 'open', 'mute' (takes the request and never answers) or 'broken' (503)
  broken: new Set(), // paths answered with a 503
  after: {},       // path -> what happens once it has been sent
  cut: false,      // every request from now on is hung up on
  held: {},        // path -> a promise the answer waits for
  server: null,
  async up() {
    this.server = http.createServer(async (req, res) => {
      if (this.mode === 'mute') return;
      if (this.cut) return req.socket.destroy();
      if (this.mode === 'broken') return res.writeHead(503).end('down for maintenance');
      const path = new URL(req.url, SITE).pathname;
      let rel = path.startsWith(MOUNT) ? path.slice(MOUNT.length) : null;
      if (rel !== null && (rel === '' || rel.endsWith('/'))) rel += 'index.html';
      if (this.broken.has(rel)) return res.writeHead(503).end();
      if (this.after[rel]) res.on('finish', this.after[rel]);
      if (this.held[rel]) await this.held[rel];
      let body;
      try { body = await readFile(join(ROOT, rel)); } catch { return res.writeHead(404).end(); }
      if (this.published[rel]) body = Buffer.from(this.published[rel](body.toString()));
      const etag = '"' + createHash('sha1').update(body).digest('hex') + '"';
      const headers = { 'Content-Type': TYPES[extname(rel)] || 'application/octet-stream', 'Cache-Control': 'max-age=600', ETag: etag };
      if (req.headers['if-none-match'] === etag) return res.writeHead(304, headers).end();
      res.writeHead(200, headers).end(body);
    });
    await new Promise((r) => this.server.listen(PORT, '127.0.0.1', r));
  },
  async down() {
    const gone = new Promise((r) => this.server.close(r));
    this.server.closeAllConnections();
    await gone;
  },
};

const browser = await launchBrowser();
if (!browser) process.exit(0);
await site.up();
const errors = [];

/** A machine: its own storage, and in every page a tap on the speakers. */
async function machine({ clock = null, haste = 1 } = {}) {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await context.addInitScript((start) => {
    window.taps = [];
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...rest) {
      if (to instanceof AudioDestinationNode && this.context instanceof AudioContext) {
        const tap = this.context.createAnalyser();
        tap.fftSize = 8192;
        connect.call(this, tap);
        window.taps.push(tap);
      }
      return connect.call(this, to, ...rest);
    };
    /** The level at the speakers over `ms`, root mean square. */
    window.level = async (ms = 2000) => {
      const buf = new Float32Array(8192);
      let sum = 0;
      let n = 0;
      for (const end = performance.now() + ms; performance.now() < end;) {
        for (const tap of window.taps) {
          tap.getFloatTimeDomainData(buf);
          for (const v of buf) sum += v * v;
          n += buf.length;
        }
        await new Promise((r) => setTimeout(r, 100));
      }
      return n ? Math.sqrt(sum / n) : 0;
    };
    if (start === null) return;
    const Real = Date;
    let ahead = start - Real.now();
    window.jump = (ms) => { ahead += ms; };
    window.Date = class extends Real {
      constructor(...a) { if (a.length) super(...a); else super(Real.now() + ahead); }
      static now() { return Real.now() + ahead; }
    };
  }, clock);
  // A page whose stopwatch runs fast, for waits of minutes.
  if (haste > 1) await context.addInitScript((n) => { const real = performance.now.bind(performance); performance.now = () => real() * n; }, haste);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  return { context, page };
}

const isUp = (page, timeout = 20000) =>
  page.waitForFunction(() => window.projection && window.projection.slot !== null, null, { timeout }).then(() => true, () => false);
const isKept = (page) =>
  page.waitForFunction(() => window.projection.offline && window.projection.offline.files, null, { timeout: 30000 }).then(() => true, () => false);
/** Reload, and say whether the wall came back. A refused page is an answer here, not a crash. */
async function reload(page, timeout) {
  try { await page.reload({ waitUntil: 'commit' }); } catch { return false; }
  return isUp(page, timeout);
}
const workersAndCopies = (page) => page.evaluate(async () => ({
  scopes: (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope),
  copies: await caches.keys(),
}));

/** One part of the evening. Something thrown in it is one failure, and the next part still runs. */
async function part(name, run) {
  try { await run(); } catch (e) { ok(name + ' ran to its end', false, String(e && e.message).split('\n')[0]); }
}

const WALL = SITE + 'demo/project.html?exhibition=1&langs=zz&people=0&quiet=3&idle=off&fade=0&label=off';

// --- a reload without a network -------------------------------------------
await part('a reload without a network', async () => {
  const { context, page } = await machine();

  // Everybody else first: they must never meet the worker.
  await page.goto(SITE + 'demo/', { waitUntil: 'load' });
  await page.waitForFunction(() => window.son);
  await page.goto(SITE + 'demo/project.html?work=lanterns&feed=demo', { waitUntil: 'load' });
  await page.waitForFunction(() => window.projection && window.projection.seen);
  const visitor = await workersAndCopies(page);
  ok('the sandbox and an ordinary projection register no worker and keep nothing',
     !visitor.scopes.length && !visitor.copies.length, JSON.stringify(visitor));

  // Something of another project's on the same origin, which GitHub Pages shares.
  await page.evaluate(() => caches.open('someone-else'));

  await page.goto(WALL, { waitUntil: 'load' });
  await isUp(page);
  const took = await isKept(page);
  const copy = await page.evaluate(() => window.projection.offline);
  ok('an exhibition keeps a copy of itself, of a few megabytes and no more',
     took && Boolean(copy) && copy.files > 100 && copy.missing === 0 && copy.bytes < 12 * 1048576, JSON.stringify(copy));
  const stored = await workersAndCopies(page);
  ok('its worker sees that address and nothing else',
     stored.scopes.join() === SITE + 'demo/project.html?exhibition=1', JSON.stringify(stored));
  const unkept = await page.evaluate(async () => {
    const out = [];
    for (const { name } of performance.getEntriesByType('resource')) {
      if (new URL(name).origin === location.origin && !(await caches.match(name))) out.push(name);
    }
    return out;
  });
  ok('everything the page loaded from the site is in the copy', took && unkept.length === 0, unkept.slice(0, 4).join(' '));

  // The same machine, showing an ordinary projection next.
  const beside = await context.newPage();
  await beside.goto(SITE + 'demo/project.html?work=lanterns&feed=demo', { waitUntil: 'load' });
  ok('an ordinary projection on that machine is not the worker\'s', await beside.evaluate(() => !navigator.serviceWorker.controller));
  await beside.close();

  await site.down();
  const back = await reload(page);
  ok('with the server gone, a reload brings the wall back', back);
  if (back) {
    const sound = await page.waitForFunction(() => window.projection.sound.on, null, { timeout: 15000 }).then(() => true, () => false);
    ok('and its sound, on its own where the browser asks for no touch', sound);
    const seen = await page.waitForFunction(() => window.projection.onStandby && window.projection.seen, null, { timeout: 30000 }).then(() => true, () => false);
    ok('and the recorded day, played', seen, JSON.stringify(await page.evaluate(() => window.projection.journal.slice(-4).map((j) => j.what))));
    const bank = await page.evaluate(async () => {
      const { KITS } = await import('../src/index.js');
      const ctx = new OfflineAudioContext(1, 44100, 44100);
      const failed = [];
      let files = 0;
      for (const [name, kit] of Object.entries(KITS)) {
        for (const inst of Object.values(kit.make())) {
          await inst.load(ctx);
          files += (inst.urls || []).length;
          if (inst.ready === false || (inst.failures && inst.failures.length)) failed.push(`${name}: ${inst.name}`);
        }
      }
      return { files, failed };
    });
    ok('with every instrument, recorded notes and all', bank.failed.length === 0 && bank.files > 57, JSON.stringify(bank));
  }

  // A release. Same addresses, still inside the ten minutes the browser was
  // told it need not ask again.
  site.published['demo/project.html'] = (t) => t.replace('<title>', '<title>Second release, ');
  site.published['src/exhibition.js'] = (t) => t.replace('minutes each, a new', 'minutes each, second release, a new');
  const version = () => page.evaluate(async () => ({
    title: document.title.startsWith('Second release'),
    module: /second release/.test((await import('../src/index.js')).describeExhibition(window.projection.exhibition)),
  }));
  await site.up();
  let up = await reload(page);
  let is = up ? await version() : {};
  ok('a release is on the wall at the first reload after it, page and modules', up && is.title && is.module, JSON.stringify(is));
  await isKept(page);
  await site.down();
  up = await reload(page);
  is = up ? await version() : {};
  ok('and is what the copy holds from then on', up && is.title && is.module, JSON.stringify(is));

  // A release that does not run must not take the place of one that does.
  site.published['demo/project.js'] = (t) => t + '\nthrow new Error("a bad release");\nthis is not a module';
  await site.up();
  const bad = await reload(page, 3000);
  errors.length = 0;
  await site.down();
  up = await reload(page);
  ok('a release that cannot start never replaces the copy', !bad && up, JSON.stringify({ bad, up }));
  delete site.published['demo/project.js'];

  // A network that is there and says nothing, or says the wrong thing.
  site.mode = 'broken';
  await site.up();
  ok('a server answering only errors is no server', await reload(page));
  site.mode = 'mute';
  const from = Date.now();
  up = await reload(page, 30000);
  ok('a network that never answers is not waited for all night', up, `${((Date.now() - from) / 1000).toFixed(1)} s`);
  await site.down();
  site.mode = 'open';
  await site.up();

  // And out again.
  await page.goto(WALL + '&offline=0', { waitUntil: 'load' });
  await isUp(page);
  const gone = await page.waitForFunction(async () =>
    (await navigator.serviceWorker.getRegistrations()).length === 0 && (await caches.keys()).join() === 'someone-else',
  null, { timeout: 10000, polling: 200 }).then(() => true, () => false);
  ok('offline=0 takes the worker and the copy away, and nothing of anybody else\'s', gone, JSON.stringify(await workersAndCopies(page)));
  await site.down();
  ok('after which there is no copy to come back from', !(await reload(page, 3000)));
  await site.up();
  await context.close();
});

// --- closing time -----------------------------------------------------------
//
// On an instrument with a bed, because the bed is what used to go on all night,
// and with no feed, so that the bed is all there is to hear. The clock is put
// back afterwards rather than on, which opens the room on the instrument it
// closed on: the case where nothing changes, and the bed has to be asked for.
await part('closing time', async () => {
  const evening = new Date(2026, 5, 1, 17, 51);
  let seed = 1;
  while (exhibitionAt(exhibition({ seed, minutes: 10, hold: 12 }), evening).kit !== 'shore') seed++;
  const { context, page } = await machine({ clock: evening.getTime() });
  await page.goto(`${SITE}demo/project.html?exhibition=1&open=10:00-18:00&feed=&standby=off&offline=0&fade=0&minutes=10&hold=12&seed=${seed}`, { waitUntil: 'load' });
  await isUp(page);
  await page.mouse.click(100, 100);
  await page.waitForFunction(() => window.projection.sound.on && window.projection.sound.kit === 'shore', null, { timeout: 20000 });
  await sleep(5000);
  // Over a whole swell: the sea is not equally loud from one second to the next.
  const open = await page.evaluate(() => window.level(12000));
  ok('an open room hears the shore', open > 0.003, open.toFixed(5));

  await page.evaluate(() => window.jump(600000));
  await page.waitForFunction(() => window.projection.closed, null, { timeout: 15000 });
  await sleep(6000);
  const shut = await page.evaluate(() => window.level());
  ok('a closed one hears nothing at all', shut < 1e-6, shut.toExponential(2));
  await page.evaluate(async () => {
    // A console left running next door goes on sending events.
    const { normalize } = await import('../src/index.js');
    const line = new BroadcastChannel('tintinnabulum');
    for (let i = 0; i < 12; i++) {
      line.postMessage({ type: 'event', event: { ...normalize({ magnitude: 900, id: 'late-' + i }), map: { semitone: 3, velocity: 0.8, salience: 0.9 } } });
      await new Promise((r) => setTimeout(r, 50));
    }
    line.close();
  });
  const console_ = await page.evaluate(() => window.level());
  ok('whatever a console next door is playing', console_ < 1e-6, console_.toExponential(2));

  await page.evaluate(() => window.jump(-600000));
  await page.waitForFunction(() => !window.projection.closed, null, { timeout: 15000 });
  await sleep(5000);
  const again = await page.evaluate(() => ({ level: 0, kit: window.projection.sound.kit }));
  again.level = await page.evaluate(() => window.level(12000));
  ok('and at opening the shore is back', again.kit === 'shore' && again.level > open / 3 && again.level < open * 3, `${again.kit} ${again.level.toFixed(5)}`);
  await context.close();
});

// --- a recording that comes late --------------------------------------------
await part('a recording that comes late', async () => {
  let send;
  site.held['demo/recordings/a-day.json.gz'] = new Promise((r) => { send = r; });
  const { context, page } = await machine();
  await page.goto(WALL + '&sound=0&offline=0', { waitUntil: 'commit' });
  await isUp(page);
  await page.waitForFunction(() => window.projection.onStandby, null, { timeout: 20000 });
  const before = await page.evaluate(() => ({ loaded: window.projection.standby, seen: window.projection.seen }));
  send();
  const played = await page.waitForFunction(() => window.projection.seen, null, { timeout: 25000 }).then(() => true, () => false);
  ok('a recording that arrives after the silence began is played', !before.loaded && !before.seen && played, JSON.stringify({ before, played }));
  await context.close();
});

// --- a network lost half way through a release ---------------------------------
//
// The release renames something one module takes from another, so that half of
// it beside half of the last one is a page that cannot start.
const rename = (t) => t.replaceAll('describeExhibition', 'describeTheShow');
const publish = () => { for (const f of ['demo/project.js', 'src/index.js', 'src/exhibition.js']) site.published[f] = rename; };
const calm = () => { site.published = {}; site.after = {}; site.cut = false; site.mode = 'open'; site.broken.clear(); };
const isNew = (page) => page.evaluate(async () => Boolean((await import('../src/index.js')).describeTheShow));
const QUIETLY = WALL + '&sound=0&standby=off';

for (const [how, lose] of [['is cut', () => { site.cut = true; }], ['falls silent', () => { site.mode = 'mute'; }]]) {
  await part(`a network that ${how}`, async () => {
    const { context, page } = await machine();
    await page.goto(QUIETLY, { waitUntil: 'load' });
    await isKept(page);
    publish();
    site.after['demo/project.js'] = lose;
    await page.reload({ waitUntil: 'commit' }).catch(() => {});
    const up = await isUp(page, 40000);
    ok(`a network that ${how} half way through a release leaves a wall, of the last version`, up && !(await isNew(page)));
    calm();
    publish();
    await reload(page);
    ok('and the release is up at the next reload', await isNew(page).catch(() => false));
    errors.length = 0;
    await context.close();
    calm();
  });
}

// --- a copy that cannot be finished, or should not be begun --------------------
for (const [how, broken] of [
  ['with no room left', () => Promise.reject(new DOMException('no room', 'QuotaExceededError'))],
  ['when the machine stops', () => new Promise(() => {})],
]) {
  await part(`a copy ${how}`, async () => {
    const { context, page } = await machine();
    await page.goto(QUIETLY, { waitUntil: 'load' });
    await isKept(page);
    await sleep(1500);
    const [worker] = context.serviceWorkers();
    await worker.evaluate((source) => {
      const put = Cache.prototype.put;
      const fail = (0, eval)(source);
      let n = 0;
      self.puts = () => n;
      Cache.prototype.put = function (...a) { return ++n > 30 ? fail() : put.apply(this, a); };
    }, `(${broken})`);
    publish();
    await reload(page);
    const fresh = await isNew(page);
    await sleep(3000);
    const puts = await worker.evaluate(() => self.puts());
    site.cut = true;
    const up = await reload(page);
    ok(`a copy that stops half written ${how} leaves the last one whole`,
       fresh && puts > 30 && up && !(await isNew(page)), JSON.stringify({ fresh, puts, up }));
    errors.length = 0;
    await context.close();
    calm();
  });
}

await part('a release nobody has run', async () => {
  const { context, page } = await machine();
  await page.goto(QUIETLY, { waitUntil: 'load' });
  await isKept(page);
  site.cut = true;
  await reload(page);
  await sleep(1000);
  // The network is back, with a release that cannot start, and the wall asks again.
  site.cut = false;
  site.published['demo/project.js'] = (t) => t + '\nthis is not a module';
  const answer = await page.evaluate(async () => {
    const line = new MessageChannel();
    const said = new Promise((r) => { line.port1.onmessage = (m) => r(m.data); });
    (await navigator.serviceWorker.ready).active.postMessage({ type: 'keep', files: [] }, [line.port2]);
    return said;
  });
  site.cut = true;
  const up = await reload(page);
  ok('a wall running from the copy does not replace it with a release it has not run', up, JSON.stringify(answer));
  errors.length = 0;
  await context.close();
  calm();
});

// --- a wall that did not come up ----------------------------------------------
await part('a wall that did not come up', async () => {
  // At its real pace once: no copy yet, and a module that does not come.
  const first = await machine();
  site.broken.add('src/index.js');
  const from = Date.now();
  await first.page.goto(QUIETLY, { waitUntil: 'commit' });
  await sleep(5000);
  site.broken.clear();
  const up = await isUp(first.page, 60000);
  const took = (Date.now() - from) / 1000;
  ok('a wall that did not come up reloads itself, and not in a hurry', up && took > 40, `${took.toFixed(1)} s`);
  await sleep(1500);
  ok('and once up it counts from the start again', await first.page.evaluate(() => sessionStorage.getItem('tintinnabulum.tries') === null));
  await first.context.close();

  const loadsIn = async (address, ms, page) => {
    let loads = 0;
    const count = () => { loads++; };
    page.on('framenavigated', count);
    await page.goto(SITE + address, { waitUntil: 'commit' });
    await sleep(ms);
    page.off('framenavigated', count);
    return loads;
  };
  const hasty = await machine({ haste: 20 });
  site.broken.add('src/index.js');
  const wall = await loadsIn('demo/project.html?exhibition=1&sound=0&standby=off', 20000, hasty.page);
  const visitor = await loadsIn('demo/project.html?work=lanterns', 10000, hasty.page);
  site.broken.clear();
  ok('each time waiting longer', wall >= 3 && wall <= 4, `${wall} loads in 400 s`);
  ok('while an ordinary projection that failed is left alone', visitor === 1, `${visitor}`);

  await hasty.page.evaluate(() => sessionStorage.clear());
  const works = await loadsIn('demo/project.html?exhibition=1&feed=demo&sound=0&standby=off&offline=0', 10000, hasty.page);
  ok('and so is a wall that works', works === 1 && await isUp(hasty.page), `${works}`);
  const hour = new Date().getHours();
  const at = (n) => String((hour + n) % 24).padStart(2, '0') + ':00';
  const shut = await loadsIn(`demo/project.html?exhibition=1&feed=demo&sound=0&standby=off&offline=0&open=${at(20)}-${at(22)}`, 10000, hasty.page);
  ok('and one that is closed for the night', shut === 1 && await hasty.page.evaluate(() => window.projection.closed), `${shut}`);
  await hasty.context.close();

  // A release that cannot start, network up: the copy, until there is a better one.
  const { context, page } = await machine({ haste: 20 });
  await page.goto(QUIETLY, { waitUntil: 'load' });
  await isKept(page);
  site.published['demo/project.js'] = (t) => t + '\nthis is not a module';
  await page.reload({ waitUntil: 'commit' });
  await sleep(500);
  ok('a release that cannot start gives way to the copy, by itself', await isUp(page, 20000));
  errors.length = 0;
  await context.close();
  calm();
});

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
await site.down();
finish('wall checks');
