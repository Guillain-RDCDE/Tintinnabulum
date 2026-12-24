# Reference

[← Back to the README](../README.md) · [How it works](HOW-IT-WORKS.md)

---

## Worth trying

Open the sandbox and change one thing at a time.

| | |
|---|---|
| **Sound → Water** | The same events as drops in a cavity. Most of the kits are pure synthesis, with no audio files at all. |
| **Sound → Gongs** | Pair it with Earthquakes. Long, slow, inharmonic. |
| **Sound → Scale → pentatonic** | Notes snap to five. It stops sounding arbitrary and starts sounding composed. |
| **Sound → Restraint** | Space between notes. On a fast feed, only the most significant event in each gap sounds, and the rest are passed over. |
| **Coinbase** | Buys ring, sells pluck. The one feed where direction means something on its own. |
| **Several Wikipedias at once** | Pick them from the flag grid. Four together are denser than one, and more musical. |
| **Gallery** | Finished pieces in four rooms named for their light: dawn, daylight, dusk and night. One click sets the picture, the palette, the sound, the room, the finish, the paper, the frame, the pace and the living colour. A filter for calm or lively, and an exhibition mode that moves on every few minutes. Try **A drop in the glass**, then **Lanterns on the lake**. |
| **Create** | Every visualisation as a small tool. Space for a new variation, then change the inks, the texture and the frame, hear it, keep it, take it away as a picture or a video with its sound, or play it live. The variation's number is the picture. |
| **Paper** | Nine papers to print on, from cotton rag and cold-pressed watercolour to washi, black card and lime plaster, each a lit relief rather than a texture. Try **Gouache currents**, then **The mould at night**. |
| **Look** | Every visualisation on eight shelves, some with several sheets to choose from; the finishes, the papers and the palettes. The palette can drift by itself, follow the time of day, or follow the mood of the feed. |
| **Record** | Captures what you are hearing to an audio file. |
| **Untick "Large events sound low"** | Inverts the mapping. Large edits turn shrill. Worse, and instructive. |

The picture fills the window. Four tabs at the top -- **Gallery**, **Sound**,
**Picture**, **Data** -- open an inspector over it, so a change is made while
watching what it changes. A fifth, **Create**, puts a workbench in its place
(see below). A dock at the bottom plays and pauses, says what is
on, sets the volume, moves to the next work and offers a surprise. After a few
seconds untouched, all of it fades away. No setting exists twice.

| Key | |
|---|---|
| Space | Play or pause |
| Left, Right | The previous or next work |
| G | The gallery |
| 1 to 5 | The tabs |
| S | Surprise me |
| F | Full screen |
| Esc | Close the inspector |

---

A sonification engine with no dependencies.

Anything that reduces to **(magnitude, polarity, identity)** can be heard and
seen. Latencies. Commits. Build results. Queue depths. Sensor readings.

No build step. No bundler. No `npm install`. ES modules and `node:http`.

### The event contract

`magnitude` is the only required field.

| Field | Type | Meaning |
|---|---|---|
| `magnitude` | number | Size of the event. Drives pitch and radius. A negative value implies `polarity: -1`. |
| `polarity` | `1` / `-1` / `0` | Instrument choice: bell, pluck, neutral. |
| `id` | string | Stable identity. Seeds the on-screen position, so the same id always lands in the same place — an article edited twice pulses in one spot. |
| `category` | string | Colour and instrument override (`user`, `anon`, `bot`, `alert`, or your own). |
| `accent` | boolean | Rare, notable event: plays the swell, shows a banner, bypasses voice stealing. |
| `label` / `url` | string | Shown on hover; clicking the circle opens the url. |
| `ts` | number | Epoch ms, defaults to now. |
| `data` | any | Your original payload, passed through untouched. |

### Library use

```js
import { Sonifier, CanvasSink, wikipedia } from './src/index.js';

const son = new Sonifier({
  kit: 'synth',                       // or 'hatnote' for the sampled bells
  mapping: { mode: 'adaptive', scale: 'pentatonic', range: 27 },
  voices: { maxVoices: 16, maxPerSecond: 25 },
});

son.use(new CanvasSink('#canvas', { palette: 'bronze' }));
await son.unlock();                   // must be called from a click handler
son.connect(wikipedia({ langs: ['en', 'fr'] }));

son.emit({ magnitude: 512, id: 'anything', category: 'alert' });
```

### Musical rules

Five controls decide how a stream of numbers becomes music.

| Control | Effect |
|---|---|
| **Scale** | Nineteen of them: modes, pentatonics, blues, whole-tone, octatonic, the Japanese *hirajoshi*, *in-sen* and *kumoi*, and bare fourths, fifths and octaves. Pitches snap to the set, so nothing lands outside it. |
| **Key** | Transposes the whole thing. |
| **Humanise** | Up to ±2 semitones of wobble. Repeated values stop sounding mechanical. |
| **Tempo** | Events arrive whenever the world produces them, which is arrhythmic by definition. A tempo holds each note until the next quarter, eighth or sixteenth. The same data turns metrical. |
| **Restraint** | Space between notes. See below. |

```js
son.mapper.setScale('hirajoshi');
son.mapper.root = 5;          // transpose to F
son.mapper.jitter = 0.8;      // semitones of humanising
son.audio.setTempo(96, 8);    // eighth notes at 96bpm; 0 for free time
son.audio.setRestraint(700);  // ms between notes; 0 sounds everything
```

Quantising costs a little synchronisation. A note waits at most one
subdivision, so at a slow tempo the picture leads the sound.

### Where the sound comes from

An event's mark is placed by its identity — the same identity, through the
same function, wherever it is drawn. Its note is placed the same way, so a
mark on the left of the picture sounds from the left. On a wall with two
speakers that is the difference between a picture with music over it and a
room with something happening in it; the eye and the ear agree about where.

*Across the room* sets how wide: nothing at all, for one speaker or for
headphones a wide picture tires, up to the full width, for speakers set apart.
It is a bank of nine fixed positions rather than a panner per note — a busy
feed is thirty events a second, a node each would be a thousand a minute to
build and collect, and the ear cannot place a bell to within a ninth of a room
anyway.

### Restraint

Wikipedia produces a couple of edits a second. Each note is a bell with a
two-second decay, and the silence between them is filled by resonance. That is
most of why it is pleasant to listen to.

Point the same engine at a feed running thirty a second and there is no silence
left. Every note is masked by the next. The result is a texture, not a rhythm.

A rate cap does not fix this. The voice pool has one, and it spends its token
on whichever event happens to arrive while a token is free — so what comes out
is an arbitrary sample of the stream at a constant rate. Which is what
undifferentiated noise sounds like.

`setRestraint(ms)` chooses instead of thinning. Events arriving inside a gap are
held. When the gap elapses, the most significant of them sounds and the rest are
passed over. Accents outrank significance, because the point of marking an event
notable is that a burst of ordinary ones must not bury it.

The peaks survive. The filler does not. The rhythm becomes the shape of the
data rather than the shape of the network.

It costs latency: a note can wait one gap. The visuals are not held back, so at
a long gap the picture leads the sound.

### Pitch that calibrates itself

Most sonification code carries a constant tuned to one dataset, which makes it
useless for any other. The default `adaptive` mapping instead ranks each
magnitude against a rolling window of the last 500, so an unfamiliar source
finds its own range within about sixteen events.

The test suite pins down the difference. Given latencies clustered between 40
and 60 ms, a fixed logarithmic curve tuned for Wikipedia's byte counts collapses
into **one semitone**, while the adaptive mapping still spans the full **27**.
Use `log` or `linear` with an explicit `domain` when the range is known in
advance.

### Voice allocation

Under load, a note may steal the weakest sounding voice rather than being
dropped in arrival order, so a burst of small events never masks the one large
event inside it. `maxPerSecond` adds a token-bucket ceiling on top.

### Sources

Eight live feeds are built in. All public, all keyless, all reachable over TLS
from a static page.

| Feed | What you hear | Rate |
|---|---|---|
| `wikipedia({langs})` | Edits across 42 Wikipedia editions, pitched by bytes changed | busy |
| `bitcoin()` | Unconfirmed transactions, pitched by value. **The feed the idea began with:** Listen to Wikipedia was built after BitListen, which sonified exactly this | steady |
| `coinbase({product})` | Trades as they execute — **buys ring, sells pluck**, the one feed that supplies a meaningful polarity of its own | busy |
| `earthquakes()` | USGS seismic events. The only feed where *magnitude* is already the field's own word | a handful an hour |
| `bluesky()` | The public post firehose, pitched by post length | very busy |
| `github()` | Pushes, pull requests, releases and stars across GitHub | polled once a minute |
| `noaaAlerts()` | Active US severe-weather alerts, pitched by severity. Each carries the moment it was issued, so the replay keeps the shape of the day | a few hundred standing |
| `hackerNews()` | Front-page stories, pitched by score and comments. A new story always scores one, so the front page is used instead: it spans three orders of magnitude | slow |

Bluesky labels carry the size of a post rather than its text: an unfiltered
firehose is not something to put on someone's screen unasked. The full record
stays in `event.data`.

### Only people

`wikipedia({ onlyPeople: true })` lets the bell ring for people alone. It is
a property of this one feed — the judge lives in `src/sources/humanity.js`
and nothing else in the pipeline knows it exists — and it answers a question
that has no symmetric answer. An edit cannot be proven human; it can be shown
machine by any one of several signs. So the rule runs one way: **a bell rings
only when nothing betrays a machine**, and everything else goes to the `bot`
category, which the kits and palettes already treat as the breath under the
bells. A person lost to the breath costs the picture nothing; a robot ringing
would cost it everything.

Every edit gets a verdict and a reason, carried as `event.humanity` whether
the option is on or not:

| Verdict | Reason | What was seen |
|---|---|---|
| `machine` | `flag` | the edit carries Wikimedia's bot flag |
| `machine` | `group` | the account is in the wiki's `bot` group, or the `global-bot` group, flag or no flag |
| `machine` | `name` | a name a wiki requires of its robots (`…Bot`, `Bot…`, `robot`), or a Foundation maintenance account |
| `machine` | `cadence` | more than eight distinct pages in two minutes: no hand keeps that up |
| `machine` | `wikidata` | the whole wiki is machine work by construction |
| `unsure` | `tool` | a tool signed the summary — AWB, HotCat, Huggle, Twinkle, QuickStatements, "automatically" in several languages |
| `unsure` | `revert` | a revert, in several languages: a hand clicking, not writing |
| `unsure` | `unknown-account` / `unanswered` | the wiki has not vouched for the account, or did not answer |
| `human` | `no-account` | an IP address: nobody registers a robot without an account |
| `human` | `account` | the wiki was asked and the account is in no bot group |

The question to the wiki is one request per account never seen before
(`list=users` with groups, local and global, in one call), remembered for the
session. An edit from such an account is **held for up to 1.2 s** while the
wiki answers, then emitted with its final verdict; a wiki that does not
answer makes it `unsure`, never `human`. The second edit from that account is
not held at all.

What this cannot see, and the dossier should say: a person who pastes a
paragraph a machine wrote passes. Nobody detects that reliably, Wikipedia
included. The bell is for the act of publishing into the common memory, not
for the purity of the pen.

The sandbox has the switch under **Listen → Fine-tune → Only people**; a wall
takes `project.html?feed=wikipedia&people=1`.

And the generic adapters:

| Factory | Use |
|---|---|
| `wikipedia({langs, backend, onlyPeople})` | `'eventstreams'` (Wikimedia's own HTTPS SSE) or `'wikimon'` (adds `geo_ip`, `hashtags`, `mentions`); `onlyPeople` is described above |
| `sseSource({url, map})` | Any Server-Sent Events feed |
| `websocketSource({url, map})` | Any WebSocket, with exponential-backoff reconnect |
| `pollSource({url, interval, map})` | Any JSON endpoint, with de-duplication by id |
| `ingestSource({url})` | The bundled ingest server |
| `manualSource()` | Push events in by hand |
| `randomSource({rate})` | Synthetic traffic, for tuning without a network |

A source is any object with `{ name, start(emit), stop() }`, so writing your own
takes a dozen lines.

### Sending your own data

Run the ingest server, which also serves the page:

```bash
node server/ingest.mjs           # http://localhost:8080/demo/
```

```
POST /emit          {"magnitude": 1200, "id": "build-42"}     — or an array
GET  /emit?magnitude=42&id=quick-test                          — convenient from curl
GET  /events[?replay=20]                                       — SSE fan-out
GET  /stats
```

Query parameters name the target fields. A value beginning with `$.` is a path
into the posted body; anything else is a literal. That single rule is what
allows arbitrary JSON to be piped in without writing an adapter:

```bash
# request latency, straight from your own logs
curl -X POST "localhost:8080/emit?magnitude=\$.duration_ms&id=\$.route&category=\$.level" \
     -H 'Content-Type: application/json' \
     -d '{"route":"/api/users","duration_ms":312,"level":"warn"}'

# a repository's history: one note per commit, pitched by lines changed
git log --format='%H' -n 200 | while read sha; do
  n=$(git show --numstat --format= "$sha" | awk '{s+=$1+$2} END {print s+0}')
  curl -s -o /dev/null "localhost:8080/emit?magnitude=$n&id=$sha"
done
```

Fan-out uses Server-Sent Events rather than WebSocket: the browser only ever
consumes this stream, `EventSource` reconnects on its own, and SSE requires
nothing beyond `node:http`.

### Instruments

Implement `load(ctx)` and `play(ctx, dest, {semitone, velocity})` and you have a
new instrument.

The kits ship selectable at runtime. A few of them are places rather than instruments.

| Kit | Sound |
|---|---|
| **Bells** | The recorded celesta and clavichord — the original sound |
| **Synth bell** | An FM bell and a plucked string, generated |
| **Water** | Drops in a cavity; the rising pitch is what makes it read as water |
| **Music box** | Plucked metal tines, bright and short |
| **Marimba** | Tuned wooden bars, the least tiring over a long session |
| **Gongs** | Large, slow, deliberately inharmonic. Best with a sparse feed |
| **Glass** | Long and ringing; turns a busy feed into a wash |
| **Wind chimes** | Tubes rather than bars, with a long tail |
| **Earth / Water / Air / Fire chime** | Eight steel rods on one chord, struck two or three at a time by a single clapper. See below |
| **Steel pan** | Nearly harmonic partials, so it sings where a gong clangs |
| **Plucked strings** | Harp above, deep pizzicato below. The warmest of the set |
| **Dawn chorus** | Birdsong, built from swept whistles rather than recordings |
| **Night** | Crickets and low wind. The quietest thing here |

**Nearly all of them are pure synthesis: nothing to download, nothing to
license, and they work offline.** Only the celesta, the two birdsong banks and
the animal calls in the two ambiences are recordings, all public domain or CC0.

#### Chimes of eight rods

The small bamboo chimes are not a scale. They are eight steel rods brazed to a
plate inside a tube, tuned to one chord, with a clapper on a thread that
touches two or three of them on every swing — and everything that makes them
beautiful follows from that, so `chime.js` models the object rather than the
sound.

A rod clamped at one end bends at 1 : 6.27 : 17.55, and the upper modes are
quiet and brief: a bright instant, then a clean pitch that will not stop. It
vibrates in two planes at once, and no hand-brazed joint is symmetric, so the
two are a few cents apart — the slow beat between them is the whole shimmer of
these instruments, and taking it out leaves the note dead straight. One event
is one swing of the clapper rather than one note: two or three rods in quick
succession, each softer than the last, an arpeggio nobody played.

And it has eight notes. Whatever pitch the mapper asks for is folded into the
chime's own compass, an octave at a time, and snapped to the nearest rod — so
a chime cannot play a wrong note, and two of them in a room never disagree.
Because only eight pitches are ever rendered, the strike cache draws each one
once and every later swing is a buffer replay.

Four chords ship, tuned by ear against the engine: `earth` a wide major triad,
`water` a seventh over a fourth, `air` a major ninth pitched high where the
shimmer reads best, `fire` a major sixth with the fifth doubled. They are
`CHORDS` in `src/audio/chime.js`, and any eight semitones can take their place.

```js
import { ChimeInstrument, CHORDS, chimeKit } from './src/index.js';
new ChimeInstrument({ rods: CHORDS.water, baseFreq: 349.23, strikes: 3 });
```

- `SampleInstrument` plays recorded banks, resampled through `playbackRate`, so
  pitch is continuous rather than limited to the number of recorded notes.
- `SynthInstrument` needs no audio files. FM and subtractive engines, with a
  `sweep` parameter that bends the pitch during the attack — that bend is the
  entire difference between a water drop and a beep.

```js
son.setKit('water');            // or any name in KITS
```

`hatnoteKit()`, `synthKit()` and `makeKit(name)` return `{add, sub, accent}`
sets and are interchangeable at runtime; nothing is swapped in until it can
actually play. Sample banks resolve relative to the library itself, so the
project runs from any mount point.

### Synthesis engines

Five, and the preset table is the only thing that chooses between them.

| | |
|---|---|
| `fm` | An operator pair. Cheap, and the honest way to get the inharmonic clang of struck metal out of two oscillators. |
| `sub` | An oscillator through a filter. Everything pitched and ordinary. |
| `noise` | Filtered noise. Surf, fire, wind: things with no pitch at all. |
| `modal` | A struck body, as the sum of its modes. |
| `string` | Karplus-Strong. A real plucked string. |

**Modal** ([`src/audio/modal.js`](../src/audio/modal.js)) is what a bell, a bar
or a clay pot actually is: a set of frequencies belonging to the shape rather
than to a fundamental, each dying at its own rate. Write that down and it is

```
s(t) = Σ aᵢ · e^(−t/τᵢ) · sin(2π fᵢ t + φᵢ)
```

The ratios are measured properties of the objects. A tuned bell's tierce is a
**minor** third above its prime, which founders have tuned in since the
seventeenth century and is the whole reason a bell sounds like grief. A tubular
bell is a free-free bar: 1 : 2.76 : 5.40 : 8.93, nothing near a harmonic
series. A marimba bar has its underside cut in an arch to pull the second and
third modes to exactly four and ten times the first, which is why a marimba
sings where a xylophone knocks.

The obvious Web Audio implementation — a noise burst through a bank of high-Q
bandpass filters — was tried first and **does not work**, which is worth
recording because it looks right. A biquad rings for about `Q / (π f)` seconds,
so a three-second bell at 300 Hz needs a Q near three thousand: past the API's
limit of a thousand, and unstable well before it. Measured, that version gave a
peak of 0.002 and a quarter-second ring where three and a half were asked for.
Summing the sinusoids directly is exact rather than an approximation of the
exact thing, and it can be cached.

**String** ([`src/audio/string.js`](../src/audio/string.js)) fills a buffer one
wavelength long with noise and reads it round, averaging each sample with the
one before. The noise is the pluck; the averaging is the string losing its high
partials first, which is what a real one does. Where along the string it was
plucked is a comb filter on the excitation and is most of the character —
near the bridge thin and bright, near the middle round.

It is rendered into a buffer rather than built from a `DelayNode` with
feedback, which is the obvious way and also does not work: a feedback loop
through a `DelayNode` is quantised to one render quantum in every browser, so
the shortest loop is 128 samples and the highest note about 340 Hz.

### Keeping the rendered notes

Both of those render a note into an `AudioBuffer`, so both cache. The first
version of that cache is the reason
[`src/audio/buffer-cache.js`](../src/audio/buffer-cache.js) exists as its own
file, because it got the two hardest things about a cache wrong at once and
they compounded.

It was bounded at **240 entries**, and each entry is about a megabyte of
`Float32Array`. Two hundred and forty megabytes is not a bound, it is a leak
with a ceiling. It was also keyed on frequency rounded to a twentieth of a
hertz — with an adaptive mapper, that is a fresh key per event, so it never
hit once: it only ever grew. Switching kit mid-session (Glacier to Airports)
built a second cache next to the first, and the audio thread went with it.

Both are fixed by the same file. Entries are keyed to an eighth of a semitone,
which is finer than the ear resolves on a struck body and coarse enough that a
run of events lands on the same key. The bound is **bytes, not entries**: the
oldest is evicted until the total is under budget, with one entry always kept
so a note longer than the whole budget still plays. Notes render at half the
context's sample rate — a plucked string and a bell have nothing above 11 kHz
worth keeping, and a `BufferSource` resamples on playback — which halves the
cost of every entry. Retained memory settles around 21 MB and stays there.

```js
strikesHeldMB();   // what the modal cache is holding
plucksHeldMB();    // and the string one
```

### How loud is each kit

Twenty-two kits written at different times were not the same loudness and were
not close. Measured through the real engine on one stream of events, Handbells
came out **forty-seven times quieter** than the Hatnote bells, and the Hatnote
bells peaked at 3.2 — clipping hard. Choosing a kit meant choosing the volume
too, and two of them could not be heard after it.

Each kit now carries a `level`, and none of them was chosen by ear:
[`tools/level-kits.mjs`](../tools/level-kits.mjs) plays every kit the same
seeded stream through the same engine, measures it, and writes the correction.

```bash
node tools/level-kits.mjs            # measure and print
node tools/level-kits.mjs --write    # measure and write the levels in
```

**Two constraints, and whichever binds wins.** Matching loudness alone was the
first attempt and it made things worse: RMS says nothing about crest factor, so
a kit of sharp transients — water drops, clay, a koto — has a low RMS and tall
peaks, and multiplying it up to the loudness target pushed twelve kits past
one. They were level with each other and clipping. A kit is brought to the
loudness target unless that would put its peaks over the ceiling, in which case
the ceiling decides, and a peaky kit ends up quieter than the target. That is
correct: it is what a peaky kit is.

The measured spread went from fourteen to one down to about three to one, with
nothing clipping. A kit added later starts at 1 and is measured with the rest.

### Nothing reaches the speakers past full scale

Everything sums into a master gain, and for a long time that gain went straight
to the speakers with nothing in between. Reported from use as *"a sort of
overdose of sound, saturation all at once, and then the sound gives up"*, and
the measurement is unambiguous. Through the real engine at the rate Bluesky
actually produces — thirty events a second, sixteen voices, a cathedral:

| | Before | After |
|---|---|---|
| Peak, synth | 25.1 | 1.00 |
| Hard-clipped samples, synth | 8.6% | 0.014% |
| Hard-clipped samples, gongs | 14.3% | 0.018% |

Two stages, because one is not enough. A **limiter** first: no knee, a ratio of
twenty, a two-millisecond attack, so it does nothing at all until the sum
exceeds the threshold. That alone still measured peaks of 3.5 — a two
millisecond attack lets the front of a transient through and a ratio of twenty
is not infinity. So a **soft clip** after it, a tanh curve sampled into a
`WaveShaper`, which cannot return a value outside full scale whatever it is
handed. Below about a third of full scale that curve is a straight wire, so
quiet material passes untouched: a sparse feed still measures a peak of 0.97
and nothing clipped.

The recorder taps the chain **after** both, or a recording would keep every
peak the limiter had just held back and clip where the speakers did not.

### The context is watched, because it can stop on its own

The other half of that report is the sound not coming back. A context can be
suspended while the tab is in front — an audio thread that misses its deadlines
often enough, a device taken away, an old machine simply giving up — and
nothing tells the page when it happens. Every two seconds the engine checks,
and resumes a context it finds stopped. `engine.recoveries` counts how often it
had to, and is exposed rather than hidden: a page that keeps recovering has a
real problem that a silent retry would bury.

### The room

Everything plays into a bus that goes two ways: straight through, and through a
convolver. The dry path is never touched — a reverb that lowers the direct
sound as it comes up moves the instrument away from you instead of putting a
room around it, and that is the commonest way to make one sound bad.

| | |
|---|---|
| **Dry** | No room at all. |
| **Room** | Small and soft, with the walls close enough to hear. |
| **Hall** | Long enough to notice, short enough to stay out of the way of the next note. |
| **Cathedral** | Five seconds of stone. Everything above two kilohertz is gone within one. |
| **Cistern** | Hard wet walls very close: the early reflections are nearly as loud as the sound. |
| **Plate** | A sheet of steel under tension, as the studios of the 1960s used. No early reflections at all, deliberately — there are no walls. |
| **Canyon** | Reflections far enough apart to be heard one at a time. |

```js
son.space = 'cathedral';
```

Each room card is one flat colour, like the kit cards. How long a room rings
is on the card in seconds, which says it better than any picture of it did:
see [the card grids](#the-kit-cards-and-the-room-cards).

The impulse responses are **built, not recorded**
([`src/audio/space.js`](../src/audio/space.js)), which for this purpose is not
a compromise: an impulse response is noise with an envelope on it plus a
handful of discrete early reflections, and both are two loops. Recordings would
be large files with awkward licences and this project ships neither.

Three things separate a room from a wash of noise, and all three are in there:
the **early reflections**, whose spacing tells the ear how big the place is;
**frequency-dependent decay**, because air absorbs treble faster than bass, so
a cathedral goes dark as it dies; and **two different channels**, because the
same noise in both ears is a sound inside your head rather than a space around
it.

They are normalised **by energy, not by peak**, and the difference is not
academic. Convolution sums the whole impulse, so a five-second tail has ten
times the energy of a half-second one at the same peak. The first version
normalised the peak and measured output peaks of 7.9 against a dry 0.48: every
room clipped, and the long ones clipped hardest, so the reverb got worse
exactly as the room got bigger.

### Granular

`GranularInstrument` ([`src/audio/granular.js`](../src/audio/granular.js)) cuts
a sample bank into fifty-millisecond grains and scatters them in time, pitch
and stereo position. It is the one technique that turns a small set of
recordings into an unbounded amount of sound, which is exactly this project's
constraint: twelve field recordings become a hedgerow rather than a queue of
birds.

The envelope matters more than anything else. A grain cut with hard edges is a
click at each end, and a cloud of clicks is not a texture — so each is faded in
over a third of its length and out over the rest. The grains are spread with a
bias towards the start, because a cloud spread evenly has no onset, and an
event with no onset is not heard as an event at all.

### Tunings

Thirteen of the scales are selections from the twelve equal semitones. Three
are not: **just**, **harmonic** and **bell** have degrees that are fractions of
a semitone, because they come from whole-number frequency ratios rather than
from dividing an octave into twelve equal parts. A degree may be a float and
always could be — the mapper only ever raises two to it.

Equal temperament is a compromise that lets a keyboard play in every key.
Nothing here changes key, so there is nothing to buy with it, and what it costs
is real: an equal-tempered major third is fourteen cents sharp of the 5:4 the
ear is listening for, and on a long-ringing bell that is a beat you can count.

### Palettes

Ninety-seven, selectable at runtime and stored as plain data in
[`src/visual/palettes.js`](../src/visual/palettes.js).

Ninety-seven swatches in a single grid is ninety-seven swatches: you read the first row,
decide it is a lot, and take the default. So they are offered **grouped, two
ways**, because there are two questions anybody actually asks of a palette.

**How light is the ground.** Derived from the colour, never declared, because a
measurement cannot fall out of step with the thing it measures the way a label
can. For a long time this was not a choice at all — of the first seventeen
palettes, two were on paper and fifteen shared a near-black spanning 0.118 to
0.268 in OKLab lightness, which is not a range but one colour with the hue
changed, offered fifteen times.

| Band | |
|---|---|
| **Paper** — 34 | Daylight, Papyrus, Chalk, Linen, Porcelain, Mint, Blush, Newsprint, Vellum, Ice, Seafoam, Shell, Oyster, Periwinkle, Straw, Rosewater, Celadon, Bone, Atelier, Salon, Citron, Confetti, Sorbet, Cabana, Awning, Orchard, Marquee, Kiosk, Guava, Iris, Lichen, Pigeon, Cobweb, Apricot |
| **Twilight** — 24 | Slate, Terracotta, Sage, Dusk, Moss, Denim, Ochre, Pewter, Brick, Suede, Olive, Lagoon, Mulberry, Storm, Cedar, Fern, Indigo, Rosewood, Basalt, Marsh, Copper, Harbour, Heather, Tundra |
| **Night** — 39 | Nocturne, Bronze, Aurora, Ember, Highlighter, Blueprint, Sakura, Nordic, Marine, Lacquer, Solar, Sunset, Neon, Rust, Monochrome, Cobalt, Oxblood, Ink, Abyss, Amber, Coal, Wasp, Regatta, Obsidian, Bottle, Carbon, Prussian, Wine, Espresso, Gunmetal, Deep water, Blackcurrant, Pinewood, Ironwork, Dark ochre, Midnight, Forge, Night slate, Night sea |

**What colour is it.** Declared, and deliberately so. Deriving it was tried and
is worse than it sounds: a rule reading the ground's hue calls every near-black
neutral, and a rule falling back to the marks called **Marine amber** — because
the commonest mark in this set is a gold, and the marks are systematised while
the grounds are not. A dominant is a judgement about what a palette looks like,
so it is written where somebody can disagree with it rather than inferred from
numbers that do not know.

| | |
|---|---|
| **Blue** — 23 | Nocturne, Blueprint, Nordic, Marine, Solar, Porcelain, Slate, Dusk, Cobalt, Ice, Denim, Periwinkle, Cabana, Regatta, Iris, Storm, Indigo, Harbour, Prussian, Gunmetal, Midnight, Night slate, Night sea |
| **Teal** — 4 | Aurora, Abyss, Lagoon, Deep water |
| **Green** — 13 | Sage, Mint, Moss, Seafoam, Celadon, Awning, Kiosk, Lichen, Olive, Fern, Marsh, Bottle, Pinewood |
| **Amber** — 17 | Bronze, Rust, Papyrus, Linen, Vellum, Ochre, Amber, Shell, Straw, Citron, Wasp, Orchard, Apricot, Cedar, Copper, Espresso, Dark ochre |
| **Red** — 12 | Ember, Lacquer, Terracotta, Oxblood, Blush, Brick, Rosewater, Mulberry, Rosewood, Wine, Blackcurrant, Forge |
| **Rose** — 6 | Highlighter, Sakura, Sunset, Neon, Guava, Heather |
| **Neutral** — 22 | Daylight, Monochrome, Chalk, Newsprint, Pewter, Ink, Coal, Oyster, Bone, Atelier, Salon, Confetti, Sorbet, Marquee, Suede, Pigeon, Cobweb, Basalt, Tundra, Obsidian, Carbon, Ironwork |

**The last forty were not chosen by eye.** A search took each ground and
returned the *quietest* quartet clearing the suite's two rules, which is the
opposite of what the first attempt did: maximising perceptual distance handed
every ground the same garish magenta-cyan-green-red. Distance is a floor, not a
goal. The hue wheel is walked as a list with the violet band removed, so
nothing can land in it.

The suite holds both groupings to the same standard: every palette must land in
a band, every palette must declare a dominant from the known list, and no
heading may stand over a single swatch.

**Violet has one definition.** `isViolet` (`src/visual/color.js`) is an OKLCH
hue between 290° and 341° with a chroma of at least 0.04: purples, mauves,
lilacs and violet magentas, and not crimsons, carmines, raspberries, corals,
pinks, slate blues or greys with a cool cast. The edges were set on named
colours, which the suite keeps. Everything that keeps violet out uses it: the
inks Create draws, the palettes it offers (`paletteIsViolet`, which also reads
a colourway's print), the hour's tint on a ground, and the interface's accent.
No palette is violet under it, and the suite has no list of exceptions: a
palette violet in any role or in its print fails, and `violetInksOf` names the
colours that make it so. The twenty-three that were violet when the rule became
one rule were recoloured, each violet moved out of the band towards the
palette's own colours. Ultraviolet, left with no violet in it, became
**Highlighter**; `ultraviolet` still resolves to it (`PALETTE_ALIASES`), and is
listed nowhere twice.

```js
new CanvasSink('#canvas', { palette: 'bronze' });
sink.setPalette('aurora');                    // circles already drawn recolour
sink.setPalette({ anon: '#00ffcc' });         // or override individual roles
sink.fadePalette('linen', 4000);              // or walk there over four seconds
```

`fadePalette` interpolates every role in OKLab
([`mixColors`](../src/visual/color.js)) and steps about five times a second.
That rate is deliberate: it is fast enough that the change reads as a drift
rather than a sequence of jumps, and slow enough that it costs nothing. A hard
`setPalette` during a walk cancels it, so a click always wins over a timer.

Adding one means adding an entry to that file. The test suite holds them to
measured standards rather than taste: label text must clear WCAG AA (4.5:1)
against its background, circles must remain visible at their 50 % fill opacity,
and the categories must be perceptually distinct — **CIELAB ΔE ≥ 22**, not
luminance contrast, because two colours can differ obviously to the eye while
sharing a luminance band. *Monochrome* is the deliberate exception, held to a
lightness floor instead, since its purpose is to remain readable without colour
vision.

#### Colourways

Four scenes were made from prints that came in colourways -- the tilted
floors and boards, the glyph specimens, the planet's rings, the screentone
boards -- and those colourways are palettes too (`tilted-harbour`,
`glyphs-steel`, `rings-saturn`, `screens-teal-yellow` and the rest). A
colourway palette is the palette its works were hung on (`on`) in every role,
so a mat, a sheet of paper or a label wears what it always wore, and carries
the colourway as `colors.print`, which only its own scene draws. The old dials
still name them -- `colours: 1` on a tilted floor is Harbour wherever it hangs
-- and a picture kept as dials gets its dial back from `colourwayDials()`. In
an exhibition a work hung in a colourway wears only its own, and no other work
is dressed in one.

### Letting it change on its own

Every palette but the one chosen is a palette nobody sees, because choosing one
is a decision and watching is not. Left to itself the piece walks through them at random, at
one of seven intervals from forty-five seconds to three hours — long enough at
the top end for a screen that is opened in the morning and closed at night.

The order is shuffled once per session rather than being the order they are
declared in. Down the list the neighbours are related — the ten papers sit
together — and a walk through those in order would read as a fault rather than
as a change. That shuffle is the whole of the random mode; the interval only
says how often it steps.

Each step is a `fadePalette`, not a `setPalette`. The difference is the whole
point of the feature: a cut announces itself and interrupts, and a four-second
walk in OKLab is something you notice having happened rather than something you
watch happen. The rest of the panel — the scene cards, the swatches — follows
once the walk has arrived, because repainting a hundred preview canvases five
times a second for a colour change nobody is looking at is not a thing to do.
A walk never comes straight back to where it started: the palette on show is
left out of the shuffle, so a step away is not followed by a step home.

**The visualisation rotates too, on its own interval.** Every scene but one is
a scene nobody sees, for the same reason. It is the same mechanism with one
difference, and the difference is how it arrives.

A palette can be *walked* to because colours interpolate. Two scenes cannot: a
Hilbert curve and a wave field have nothing in common to blend, and running
both at once to cross-fade them would cost two simulations a frame for the two
and a half seconds nobody is looking closely anyway. So a scene change **dips**:
the picture fades to the palette's own ground, the swap happens at the bottom
where there is nothing to see, and it comes back up. That is what a projection
does between pieces, and it is why a room does not read a change of programme
as an interruption.

```js
sink.fadeScene('wavefield', 2600);   // down, swap, back up
sink.sceneFading;                    // true while it is happening
```

The dip is applied last of all in the frame, after the labels and the readout,
so it takes those with it. Fading the marks and leaving the numbers burning
over the top is the difference between a change of programme and a glitch. A
click cancels a dip already running, the same way it cancels a palette walk.

The two rotations are independent, so an exhibition can hold one colour and
move through the visualisations, or the reverse.

### Colour variety

A palette names one colour per category. For a long time that meant a screen
carried four.

That is not what made it look flat. The commonest category in a live feed is
`user`, and in fifteen of the seventeen palettes `user` was a near-white. Most
of a running screen was white, whichever palette you chose. Every palette now
gives that category a real hue.

On top of that, each event takes its own shade of its category's colour.

```js
new CanvasSink('#canvas', { richness: 0.45, depth: true });
sink.setRichness(0);   // one exact colour per category
sink.setRichness(1);   // shades spread far enough to drift in hue
```

The variation is computed in OKLab, not HSL. Darken a teal in HSL and it slides
towards green, so one category would read as several
([`src/visual/color.js`](../src/visual/color.js)). Colours that fall outside the
gamut lose chroma rather than being clipped channel by channel, which is what
turns a dark ink into pure red.

Lightness varies first, hue last. Depth in a dense field comes from value.
Spreading hue early is how a visualisation turns into confetti.

`richness: 0` is an exact identity. It is the honest setting whenever colour is
meant to *identify* a category rather than decorate it.

`depth` adds a shallow gradient and an outline. The outline is the part that
matters: a pile of translucent marks with no edges averages into one pale wash.

### Keeping a burst from taking the machine

Feeds are not polite. Bluesky runs to a couple of thousand posts a minute, and
a backlogged poll can deliver a day at once. A surge has to cost frames, never
the tab.

```js
new CanvasSink('#canvas', { maxParticles: 800 });
sink.setMaxParticles(3000);   // longer history, more work per frame
sink.setMaxParticles(300);    // for a machine that is struggling
```

One number bounds everything that accumulates.

That was not always true. The marks were capped, but each scene also kept
collections of its own — falling drops, flow-field trails, spiral seeds,
skyline bars — behind private hard-coded limits. Raising the ceiling governed
the marks and nothing else. They now size against a shared budget
([`src/visual/scenes/budget.js`](../src/visual/scenes/budget.js)), by a factor per
scene: a trail costs sixty line segments, a spiral seed costs one disc.

Two collections had no ceiling at all, and neither depended on how many marks
were on screen.

- The banner queue was drawn newest-first and stopped at the first one still
  alive. On any feed with a steady trickle of accent events that one was always
  fresh, so the loop broke immediately and every stale banner behind it was
  never examined again. Expiry and drawing are now separate passes.
- The list of event timestamps behind the rate counter was trimmed inside the
  counter's own draw call, so switching the counter off left it growing by one
  entry per event for as long as the page stayed open.

The test suite floods the renderer with thousands of events per scene and
asserts that nothing exceeds its budget.

### Ambiences

Sixteen of the kits are instruments: one event, one note. Six are not.

**A bed only sounds while a source is connected.** It used to start the moment
audio was permitted, which put a page nobody had asked to do anything into a
five-second cathedral: arrive with an ambience remembered from a previous
visit, click anything at all, and the aerodrome was already running before
**Listen** had been pressed. An ambience is a way of hearing a feed, not
a screensaver, so `connect` starts the bed and `disconnect` stops it.

| | |
|---|---|
| **Seashore** | A swell that rises with the feed, waves breaking on the large events, foam on the small ones. A gull, rarely. |
| **Forest fire** | A rumble that grows, cracks on every event, a log giving way on the large ones, wind through the tops. |
| **Camargue night** | Crickets, a low warmth off the marsh, frogs on the events, reeds on the small ones. A heron, once in a long while. |

Three more are not places but pieces: ways of building music out of a rate,
with the feed as the performer. Nothing in them is triggered and nothing is
sequenced, and neither was the music they come from.

| | |
|---|---|
| **Cathedral** | A wall of low brass. Six sawtooth partials over a root of 41 Hz -- an octave below, the fifth, and up to the fourth harmonic -- through a filter low enough that at rest you hear the fundamental and almost nothing else. The crescendo is the filter opening, which is how a brass section actually gets louder and is why turning up a gain never sounds the same. A fifth two octaves above enters only when the feed is busy, and it is what turns the drone into a chord. |
| **Airports** | Five held notes on loops of 17.3, 20.9, 25.1, 31.7 and 37.3 seconds, after the tape pieces of 1978. No two lengths share a factor, so the combination has a period of hours and what you hear has almost certainly not been heard before. There is tape hiss, because every one of those loops was quarter-inch tape and without it the piece sounds like a synthesiser pretending. |
| **Glacier** | A sub at 32 Hz that you feel rather than hear, ice singing three octaves above it, and deliberately nothing in between: the gap is what makes the two ends sound far apart. |

The loop envelope is one oscillator, not a sequencer. A sine would swell and
fade symmetrically and every voice would sound like a hand on a fader, so the
envelope -- in over two seconds, out over ten -- is computed as a Fourier series
and handed to the oscillator as a `PeriodicWave`
([`src/audio/loop-wave.js`](../src/audio/loop-wave.js)). One node per voice, no
scheduling, and it runs for as long as the piece does.

Their event voices have attacks measured in **seconds** rather than
milliseconds. That is the only way a single event can join a piece that is
already sounding instead of interrupting it: anything under about half a second
reads as an onset, and an onset is an interruption.

An ambience reads the data **twice**, and that is the whole idea rather than a
costume over the old one.

- **The bed** answers *density*: how much is happening, measured over a rolling
  ten seconds. A quiet feed is a distant swell; a busy one is a sea getting up.
  Nothing about it is triggered — it runs continuously, and only its loudness
  and colour move, over seconds rather than instantly. A bed that jumped with
  the rate would be a volume control being turned; one that takes four seconds
  to answer is weather.
- **The voices** answer single *events*, exactly as an instrument kit does.

So the aggregate becomes texture and the individual event stays a detail inside
it. The bed is told about every event, including ones restraint or voice
stealing will not sound: a note that was dropped still happened, and the weather
should know.

**The animals are recordings; the weather is not.** Synthesis is convincing for
surf, fire and wind, because they are filtered noise and nothing else. It is
unconvincing for a gull, which is a resonant body with a vocal tract, and the
synthesised one was frankly unpleasant. So the gull, the frog and the heron are
real field recordings — a herring gull at Carolles, edible frogs in Poland, a
heron — all public domain or CC0, cut to the call and encoded small. Seven
clips, 76 kB in total, credited in [NOTICE](../NOTICE).

Crickets, surf and fire were available only under CC BY-SA, whose share-alike
term would attach to any adaptation. Those stay synthesised, which is the half
synthesis does well anyway.

This needed a third synthesis engine. Everything before it came from an
oscillator — which is why the old `breeze` is a detuned sawtooth under a filter,
a *pitched* approximation of wind. Surf, fire, rain and reeds are not pitched at
all; they are filtered noise ([`src/audio/noise.js`](../src/audio/noise.js)).
White, pink and brown buffers are generated once per context and looped, because
two seconds of noise is a few million random numbers and making one per note
would be heard as a stutter.

```js
son.setKit('shore');            // starts the bed with the kit
son.audio.bed.density;          // 0..1, what the sea currently thinks
son.setKit('bells');            // and silences it again
```

### Visualisations

A scene decides what a moment of data looks like. More than a hundred ship.
They sit on eight shelves named for what is on them -- *Painting*, *Paper and
print*, *Nature*, *Water*, *Night*, *Materials*, *Pattern* and *Forms and
numbers* -- each scene with one line saying what it feels like, and the
construction behind it one click away under **How it's made**. The first
arrangement had twelve shelves, several named for the mathematics ("Deep
structures", "Pattern and tile"), which is how the code is organised and not
how anybody looks; no shelf now holds more than twenty. The demonstrations
that are more interesting than beautiful (Ulam, Rule 30) are on the
last shelf.

Twenty-seven of them are constructions anyone can look up: nodal figures,
space-filling curves, aperiodic tilings, recursive packings, attractors,
automata, growths and physics. None of that is anyone's property
and none of it is engineering, so what each scene actually has to decide is the
part that belongs to this project -- which of the construction's parameters the
live data turns.

Five come from the canon of generative art:

| | |
|---|---|
| **Chladni** | The nodal lines of a vibrating plate, after Ernst Chladni, 1787 — sand settles where the plate is still. The literal image of sound, which is what this project is. Each event retunes the plate and the figure walks to its new shape. |
| **10 PRINT** | `PRINT CHR$(205.5+RND(1))` — one line of Commodore BASIC from 1982, and the maze it draws forever. Truchet's sibling: each event flips one tile. |
| **Substrate** | Cracks that travel until they meet another, then split off at right angles. After Jared Tarbell, 2003. The longer it runs the more it looks like a city nobody planned. |
| **Reaction** | Gray-Scott: two substances, one feeding on the other. Turing's 1952 account of how a uniform thing becomes a patterned one. Each event drops reagent in and the pattern eats outward. |
| **Wave field** | A grid of short strokes turned by a noise field, in the manner of the flow-field studies of the 1970s onward. Each event bends the field near where it lands, so the whole grid leans towards the news. |

They were chosen on one criterion. Truchet is the scene people stop on, and the
reason is that it **accumulates**: the picture is the history of the feed rather
than its present moment, so leaving it running produces something. A scene that
fades only ever shows the last few seconds.

Two of them paint through an offscreen canvas rather than stroking every frame —
a plate mode is a hundred thousand samples and a reaction grid is thirty
thousand cells, and neither can be redrawn sixty times a second in this budget.
They are computed when they change and blitted when they do not.

The others:

| Scene | What it draws |
|---|---|


#### One drawing machine

A figure that is a formula and a pen, and it predates the computer by a
century: a harmonograph is two pendulums and a pen, a Victorian parlour
instrument that draws while it slows and stops when the drawing is finished.
It sits with the demonstrations now; the shelf it used to share with a dozen
other polar curves was taken apart when those came off the wall.

| | |
|---|---|
| **Harmonograph** | Two pendulums per axis, swinging down. Most events push the pendulum; only one that has had time to develop is replaced. |

The choice that matters is not the formula, which is anybody's, but which of
its parameters the data turns.

#### Recursion, packing and tiling

The family the drawing machines are not: these have no natural length, and what
they draw at minute ten is not what they drew at minute one.

| | |
|---|---|
| **Hilbert curve** | David Hilbert, 1891: one unbroken line that reaches every cell of a grid and never crosses itself. An event's position becomes a distance along it, and that stretch lights up. |
| **Dragon curve** | Fold a strip of paper in half repeatedly, then open every crease to a right angle. Events pay out more of the strip, so a quiet feed leaves it half unfolded. |
| **Subdivision** | Every event splits the rectangle it lands in, across its longer side. Nothing decides where the lines go except the data. |
| **Circle packing** | Each event drops a circle where it landed and lets it grow until it touches another. What is left is the shape of the space nothing has used. |
| **Quasicrystal** | Plane waves at angles that share no common measure, so the interference never repeats. Shechtman, 1982, and a Nobel eight years after the ridicule. |


#### Eight more, from the same shelf

Attractors, automata, packings and one op-art piece. Every one of them is
something anyone can look up, which is the rule the whole section follows.

| | |
|---|---|
| **De Jong** | Peter de Jong's attractor. Four sines folded on themselves, and a hundredth of a change to any constant gives a different creature. |
| **Moire** | Two ring gratings with their centres apart. The fringes are in neither of them; the eye supplies them. Each event moves the second centre, and a few pixels swings the fringes across the card. |
| **Metaballs** | Jim Blinn, 1982. Fields that add, so two blobs merge before they touch. The colour is the field-weighted average, so the merge is a colour merge too. |
| **Apollonian gasket** | Circles packed into the gaps between circles. Apollonius posed it; Descartes gave the relation between four touching curvatures in 1643. An event fills the circle it landed in. |
| **Maze** | Recursive division: cut the room in two, leave one door, repeat. The oldest maze algorithm there is, and the only one whose output looks built rather than grown. |
| **Rule 30** | Wolfram's elementary automaton. Eight bits of rule, no randomness anywhere in it, and a column that passes randomness tests. Events flip cells in the live row. |
| **Boids** | Craig Reynolds, 1986: keep your distance, match your neighbours, head for the middle of them. Nothing in the code mentions a flock. It flies at the rate things arrive, and in a quiet room it hangs almost still. |
| **Interruptions** | Vera Molnar, 1968. A field of identical strokes with some removed; she called the removals the piece. Here the feed decides what is missing, so the holes are the data. |

#### Five that are run rather than drawn

These have a state and a rule, and the picture is wherever the rule has got to.

| | |
|---|---|
| **Life** | John Conway, 1970. Three neighbours and a cell is born, two or three and it survives. That is the whole rule, and it is Turing complete. Events drop a glider — the five-cell shape that walks across the board forever — and the generations come at the rate events do. |
| **Langton's ant** | Chris Langton, 1986. Turn, flip the square, step. Ten thousand steps of apparent chaos, and then it builds a diagonal highway and runs down it. Nobody has proved it always does. |
| **Random walk** | The drunkard's walk. Robert Brown watched pollen do this in 1827 and could not say why; Einstein explained it in 1905 and got the first good estimate of the size of an atom. |
| **Blue noise** | Mitchell's best-candidate, 1991: try a handful of positions and keep the one furthest from everything already placed. No clumps and no lattice, which is how a retina arranges its cones. |
| **Cellular noise** | Steven Worley, 1996. Distance to the nearest of a scatter of points, drawn as a height — a Voronoi diagram seen from the side, and the reason computer-generated stone and cracked mud look the way they do. |

#### Four tilings, fractals and figures

Constructions with a closed form. What the feed turns is a parameter, and the
figure follows within a frame.

| | |
|---|---|
| **Penrose tiling** | Roger Penrose, 1974: two rhombs that tile the plane and cannot do it periodically. The first proof that so few shapes could, and the reason quasicrystals were believed when Shechtman found them. |
| **Girih** | The strapwork of Islamic architecture. The craftsmen cutting these in the fifteenth century were building quasiperiodic patterns five hundred years before anyone in Europe proved they existed. |
| **Ulam spiral** | Stanisław Ulam, 1963, doodling through a dull lecture. The integers on a square spiral, and the primes fall on diagonals nobody has explained. |
| **Optical waves** | The op-art wave paintings of the 1960s: bands whose curvature changes across the canvas, so a flat surface appears to turn. |

#### Systems

Six that are run rather than drawn. A drawing machine traces a curve and stops;
these are simulations, and the feed is not choosing a picture from them but
disturbing something that then goes on by itself.

| | |
|---|---|
| **Coral** | Diffusion-limited aggregation, after Witten and Sander, 1981. A particle wanders until it touches what is there, and sticks. It is how frost, soot, copper and coral all grow, and the branching is not in the rule — it emerges because the tips reach the wanderers first. |
| **Attractor** | Clifford Pickover's map, iterated. Four numbers decide the whole of it, and events move them; the dust falls at the rate they arrive. |
| **Voronoi** | Every point takes the colour of the nearest event. The boundary is where the first and second nearest are equally far, so it needs no edge detection — it falls out of the distance. |
| **Burin** | The canvas engraved, with event density as the tone, drawn with a pen through the brush engine: two plates, one on show while the other is drawn over the tone as it is now, the same lines in the same places, and an event inks a few strokes where it lands at once. |

The sandpile topples in **sweeps over the whole grid** rather than from a work
queue, and that is not an optimisation. A queue is the obvious way and it is
unbounded: one avalanche pushes a cell for every topple, and a busy feed
measured twenty thousand entries against a ceiling of eight hundred. A sweep is
O(cells) and costs less — and because the pile is Abelian, toppling every ready
cell at once reaches exactly the same final state as toppling them one at a
time.

#### Painting

Eleven pictures in the spirit of twentieth-century painting. They are homages to
ways of painting, never copies of paintings, and the painters are named only in
the notes. Nobody living is imitated.

| | |
|---|---|
| **Nested squares** | After Josef Albers: squares inside squares, their centres a little low, in colours close enough to change one another. An event shifts one square's colour, slowly. |
| **Colour fields** | After Mark Rothko: soft-edged rectangles on a coloured ground, feathered by stacked glazes rather than a blur. Busy moments brighten a field. |
| **Paper cut-outs** | After Matisse's late cut-outs: scissor-cut fronds, each a single closed outline, turning slowly. |
| **Simultaneous discs** | After Sonia Delaunay: discs cut into rings and quarters. An event gives the nearest a push, spent in a second or two; left alone the discs barely turn. |
| **Night signs** | After Miró's *Constellations*: stars, crescents, eyes and spots strung on fine threads, one sign per event. |
| **Hanging mobile** | After Calder: a three-level balance of arms, each a damped pendulum. An event is a breath on one arm. |
| **Bauhaus** | Circles, bars, half-moons and triangles on a strict grid; an event swaps one cell. |
| **Woven cloth** | After Anni Albers: plain weave, the weft carrying the colour, rows added as if on a loom. |
| **Memphis** | Squiggles, confetti and terrazzo chips with black outlines. |
| **Quiet grid** | After Agnes Martin: hand-wavering pencil lines and bands of colour you feel more than see. |
| **Drip painting** | After Pollock: flicks of paint that loop, thin and spatter, piling up. |

#### Converging stripes

**Converging stripes** (`sheaf`, on the *Painting* shelf, in
[`graphic.js`](../src/visual/scenes/graphic.js)) is a sign painter's striping
pulled out of true: flat stripes that are rays from one vanishing point set on
the diagonal a few sheet widths beyond the top left corner, so they read as
parallel and are not -- shallow towards the top right, steep towards the foot,
and drawn together along the diagonal into a seam of hairlines. Above the seam
the stripes keep to a unit and its doubles; below it they are cut freely, with
a broad band now and then. The inks are the palette's ground and then `user`,
`anon`, `bot` and `alert`, as many as the **inks** dial asks for, the ground
most often and laid widest; each ink has a deeper and a lighter twin, and a
sheaf cut from one ink becomes seven depths of it. An event re-inks the stripe
it falls on, the new colour running out along the stripe both ways from the
point struck; a middling one re-inks a run a beat apart, and a large one cuts
its stripe into several, up to a ceiling. The picture is a sorted list of
wedges, so finding the stripe under an event is a search on its angle and a
frame is one filled path per stripe.

Nine works hang on it, one per striping, each in a palette read off a finished
print: **Wasp**, **Cabana**, **Awning**, **Regatta**, **Orchard**,
**Marquee**, **Suede**, **Kiosk** and **Guava**. Those palettes list their
inks in the order the sheaf takes them, so the colours a striping is known by
come first.

#### Screentones

**Screentones** (`screentone`, on the *Pattern* shelf, in
[`graphic.js`](../src/visual/scenes/graphic.js)) is a designer's board of cut
screentone: fine and coarse dot screens, broken rules, grids of black squares,
white spots, fields of short dashes, bands of crossed zigzags and of hatching,
a pair of soft figures made of blurred dashes, and one square of coloured paper
over all of it, upright or turned by the **turn** dial. The screens are black,
white and a few tints, as the sheets were sold, and the **tints** and
**square** dials choose them by name; their first option, *palette*, takes the
tints from the palette's categories and the square from its `default`
instead. Only the ground always comes from the palette. That is deliberate:
the tints on the reference boards are a pastel yellow, cyan and pink on pastel
grounds, the same lightness as the ground, and a palette that carried them as
categories could not keep its marks apart on its own ground.

Every event cuts a new swatch where it lands -- dashes for a small one, a
screen for a middling one, a band run out to the edge of the board for a
larger one, a figure for the largest -- in the clearest spot within reach of
where it fell, and the oldest swatch of the same family is peeled away, so the
board keeps its proportions however the feed runs. The square never moves.
Each swatch is printed once onto a canvas of its own, at most three a frame
however many arrive, and laid down whole every frame, revealed from the point
where it was cut; the regular screens are one tile repeated as a pattern, and
the figures' dashes are blurred by drawing only their shadows.

Seven works hang on it, on three new grounds -- **Iris**, **Lichen** and
**Pigeon** -- and on Bone and Newsprint, all on the **Stucco** paper in a
**black frame**.

#### Modular glyphs

**Modular glyphs** (`glyphs`, on the *Painting* shelf, in
[`graphic.js`](../src/visual/scenes/graphic.js)) is the specimen sheet of a
modular display face that was never cut as letters: lines of glyphs on a grid
of 8, 12 or 20 columns, each glyph a column of one to three modules -- flat
colour, a fade into another colour or into the ground, a staircase, slats
stepping down a diagonal, bars, a screen of fine rules, a disc, a dot, a half
disc, a quarter, an arch. Lines are three modules high and two in turn, with a
half-module gutter between them or set solid, inside a margin of a tenth of the
sheet. A black and a cream are always on the press with up to six colours; the
**colourway** dial names thirteen sheets, and its first option, *palette*,
takes the ground and the colours from the palette instead. The colourways are
the scene's own for the reason the screentone tints are: a mint, a lemon or a
saffron on cream sits at the cream's own lightness, which no palette's
categories may.

An event re-sets the glyph it falls on; a middling one re-sets its word, the
run of glyphs between two spaces, a beat apart; a large one sets the whole
line again with new widths. The sheet is printed once onto a buffer and only a
re-set glyph is drawn again, revealed downwards like a shutter, so a sheet of
six hundred modules costs a frame no more than the few being changed. Thirteen
works hang on it, one per colourway, named *Specimen*.

#### On the tilt

**On the tilt** (`tilted`, on the *Pattern* shelf, in
[`tilted.js`](../src/visual/scenes/tilted.js)) has two sheets that cover the
whole picture and lean through the **angle** dial. *Tiles* is a floor of
square tiles, each a flat colour, the floor turned and, with the **bend**
dial, laid as if on a great arc so the rows curve and the tiles open into
wedges, with white joints or none. Every event slides another colour across
the tile it falls on, a middling one across a small block, a large one along a
whole row. *Boards* is a pile of long boards at the sheet's angle, fanned with
the **fan** dial, now and then edged with a hairline of another colour; every
event lays one more board, longer the larger it is, and the pile is never
cleared. The colours are seven named colourways, or the palette's own, for
the reason the screentone tints are: a cream, a yellow or a pale grey sits
beside white, and a palette may not carry marks that close to its ground.
Both sheets are printed once onto a buffer and only what changes is drawn
again. Sixteen works hang on it, in a **white border**, the flat white margin
a print is trimmed with.

#### Sketchbook

**Sketchbook** (`sketchbook`, on the *Painting* shelf, in
[`brushed.js`](../src/visual/scenes/brushed.js)) draws the way a hand does,
with pencils that skip on the grain of the paper and watercolour that runs,
pools at its rim and lets the paper through. *Washes* lays a wash in the
event's colour where it lands, glazes a large one again, and now and then
rings one in pencil a little off the paint. *Hatching* hatches a shape in
graphite, soft graphite, coloured pencil or charcoal by the event's kind, all
at one hand's slant, and washes a large one first. *Landscape* opens on a sky
with its clouds left as paper, a sun and three hills, washed, inked along the
ridge and shaded under it; small events are birds, larger ones trees standing
on the hills, the largest another hill in front. The **pages** dial is how
many marks a page takes before it is turned. The paper is the palette's ground
if it is light and cream if not, so the scene suits light palettes and
reads well on the *cold-press* ground. Five works hang on it.

Every mark goes through [`brush.js`](../src/visual/brush.js), a port of
[p5.brush](https://github.com/acamposuribe/p5.brush) to Canvas 2D, usable by
any scene:

| | |
|---|---|
| **`new Paper(canvas, { scale, light })`** | A sheet to draw on. `scale` is the size of a brush unit in pixels; p5.brush's look is about a two-hundredth of the sheet's shorter side. `light` mixes as light rather than as paint, for a pale ink on a dark sheet. |
| **`paper.stroke(points, { colour, brush, weight, wobble })`** | A stroke along a path with one of the brushes in `BRUSHES`: `pen`, `rotring`, `2B`, `HB`, `2H`, `cpencil`, `charcoal`, `crayon`, `pastel`, `spray`, `marker`. It is a walk of small soft dots under a pressure curve drawn afresh for each stroke, gathered in a mask and mixed in by `paper.flush()`; dense graphite is darker. |
| **`paper.watercolourSteps(points, { colour, opacity, bleed, texture, border })`** | A watercolour fill, after Tyler Hobbs: the shape grown by midpoint displacement and laid as twenty translucent layers at three sizes, the paper rubbed out between them, the rim darkened where the layers end. A generator, a layer or a band of rows a step; `paper.watercolour()` lays it at once. |
| **`paper.wash(points, colour, opacity)`** | A flat wash, laid once. |
| **`paper.hatch(points, { dist, angle, rand, gradient }, pen)`** | Parallel strokes across a shape; `hatchLines()` gives the lines alone. |
| **`paper.engrave(path, tone, { colour, weight, seed })`** | An engraver's line drawn with a pen: swelling where `tone` is dark, lifting where it is light, laid in strokes a finger long. `engrave.js` hands its lines here when given a Paper, which is how the *Engraved* finish and *Burin* are drawn. A seed makes the line the same every time. |
| **`spectralMix(a, b, t)`** | Two colours mixed as paint, by Kubelka-Munk over thirty-eight bands after [spectral.js](https://github.com/rvanwijnen/spectral.js): blue and yellow make green. Every mark is mixed into the sheet this way. |
| **`drainJobs(jobs, steps)`** | Runs queued generators a few steps a frame, stopping after a heavy one, counted rather than timed so a seeded picture is the same on any machine. |

Besides the Sketchbook, *Wet on wet*, *Hatchwork*, *Burin* and the
*Engraved* finish are drawn through it. The port keeps p5.brush's brush
table, pressure model, fill growth and blend rules. It departs where a CPU needs it to: a wash's mask is a typed array
filled by scanline at a resolution tied to the brush, not a canvas, and the
mixes are remembered. Credits and licences are in [NOTICE](../NOTICE).

#### In the rings

**In the rings** (`rings`, on the *Night* shelf, in
[`rings.js`](../src/visual/scenes/rings.js)) is a patch of a planet's rings,
simulated rather than drawn: a few thousand grains of ice in a shearing box,
the frame that goes round with the ring, where Hill's equations leave three
things -- the shear that lets the inner grains overtake the outer, the
Coriolis turn that bends a free grain onto an epicycle, and the tide. The box
is periodic round the orbit and closed across it by copies of itself that
slide past at the speed of the shear, so a grain leaving the outer edge comes
back in at the inner one, moved along. Grains are hard spheres in six sizes on
a power law, and a collision loses speed the way ice at a hundred kelvin does,
after Bridges, Hatzes and Lin (1984): `eps = 0.32 (v / v_c)^-0.234`, capped
at one, so a harder hit keeps less of its speed -- the **how much a hit
loses** dial is `v_c`. With **how much they pull together** above zero the
sheet's own gravity, solved on a 64 by 32 grid by an FFT with the thin-sheet
kernel `-2 pi G / |k|`, gathers it into the long trailing wakes of the dense
rings.

Every event is a meteoroid striking the patch where it lands: the grains near
it are thrown outward and stained in the colour of its kind, and the shear
draws the stain out into a slanting streak that the wakes break up; a hard
collision flashes as a ring of light, the few hardest against how fast the
sheet is going at all. The ring turns at the rate things arrive and stains
fade as it turns, not as the clock runs, so a quiet feed leaves the picture
nearly still and keeps what the busy one left. *Patch* is the box from above,
each grain stamped from a lit sphere drawn once per colour and size.
*Replicas* draws it at half height among the copies that close it, their
seams dashed and sliding. *Exposure* holds the shutter open: every grain's
track since the last exposure is laid onto a plate that fades as the ring
turns, so the fast edges become streaks and the still middle dots and loops.
**Colour by** stains, or by heat -- how far each grain has been knocked off
its orbit, against the sheet as a whole. Six colourways besides the palette:
*saturn*, *ultraviolet*, *moonlit*, *ember*, *graphite* and *cyanotype*. Seven
works hang on it. The idea of watching this came from REBOUND's
shearing-sheet example; the scene shares no code with it (see
[NOTICE](../NOTICE)).

#### Nature and night

Nine places rather than patterns. Each paints its own sky or ground, since a
place has one, and still takes every colour from the palette.

| | |
|---|---|
| **Rain on the window** | The street out of focus behind the glass, painted at a quarter size and blown up -- it is meant to be soft -- with drops that each hold an upside-down image of it. |
| **Fireflies** | Each firefly blinks on its own rhythm; an event makes the ones nearby fall into step. |
| **Murmuration** | Up to three thousand starlings placed on a folding sheet and projected flat, so density comes from the sheet turning edge-on. An event is a falcon, and a wave of alarm crosses the flock. |
| **Sea glow** | Waves rolling in; the plankton lights where an event or a breaking wave stirs it. |
| **Light through leaves** | Pinhole images of the sun trembling on a path. Events are gusts. |
| **Northern lights** | Curtains of vertical rays, each ray a small gradient drawn once per colour and stretched: a gradient object per column cost eleven milliseconds a frame. |
| **Dunes at sunset** | Ridges as flat layers, paler with distance, rimmed where the low sun catches them. Three attempts at shading the slip faces read as blinds, fins and curtains, and were removed. |
| **City from the air** | Streets in sodium light laid out once per size and slid beneath the wing without a seam. Events are headlights. |
| **Distant fireworks** | Shells over a far shore, and the sky redrawn upside down in the bay, broken into ripples. |

#### Materials

| | |
|---|---|
| **Marbled paper** | Ebru. Drops are kept as outlines, not pixels: a new drop moves every older point from distance *d* to √(*d*² + *r*²), which is the rule for an incompressible film, and a comb drags points along a line. Both preserve area, as the real thing does. |
| **Floating ink** | Suminagashi: the same tray, alternating rings of ink and clear water. |
| **Lava lamp** | Blobs on a third-size mask, blurred and pushed through a steep contrast so neighbours join with a neck. The mask is composed over black: multiplied onto a clear pixel, the wax colour came out as a glowing frame. |
| **Spray paint** | A soft core, a halo of droplets thinning with distance, and the odd drip. |
| **Tesserae** | Stones laid in rows that follow the floor. Laid once, then only the stones an event touches are reset: re-laying four thousand every frame cost seventeen milliseconds. |
| **Torn paper** | Coloured sheets with ragged edges, the white core showing and a thin shadow under each. |
| **Frost** | Diffusion-limited aggregation. A particle wanders until it touches what is already frozen, and stays. Nothing decides the shape: a wanderer is likelier to meet a tip than to find a hollow, so what sticks out gathers more — which is why frost on a window is feathered. Walkers are released on a ring just outside the frozen edge, because a walk from the corner of a large picture almost never arrives, and in hundreds a frame: the first version released twenty-six and grew specks. |
| **Fracture** | A pane struck, and struck again. Cracks leave each blow in every direction, wander, fork where the stress divides, and stop dead on a crack already there — which is why a broken window is a map of the order it was struck in, and why the second blow makes the smaller pattern. One sheet is one material, so each blow's colour is pulled most of the way to the palette's ink. |

#### The sound itself

Everything else draws the events. These two draw what the events were turned
*into*, which closes the loop the project is built on: the data became a
sound, and the sound becomes the picture.

**Spectrogram** writes the sound down as it happens — one column of spectrum
per instant, scrolling, so a minute of listening is a minute of paper. The
axis is octaves rather than hertz: an analyser's spectrum is linear in
frequency and music is not, so on a linear axis everything anybody plays is
crushed into the bottom tenth of the picture. There is a floor under it too,
because an analyser's low bins sit near the top of the byte scale whenever
anything at all is playing, and without one the lower third is a solid block
with the structure invisible inside it.

**Groove** is a phonautograph: the sound cut as a spiral from the outside in,
the way it was written down before anybody could play it back. The stylus
travels at its own rate and the waveform pushes it sideways, so a loud passage
is a wide band and a quiet one a hairline. One disc is one cut, in one ink.

The renderer reads the engine once a frame — `new CanvasSink(el, { listen: ()
=> son.engine.analyser })` — and hands the scene a spectrum, a waveform and a
loudness. The analyser is made only when something asks for one, since it is a
transform every frame whether or not anybody looks, and it is given a wider
decibel window than the default, which clips. Where there is nothing to listen
to — a preview, an export, the sound switched off — both scenes fall back to a
spectrum imagined from the events, each a partial at the pitch it would have
sounded, so a card is never a blank rectangle.

#### Documents

Two that are objects before they are pictures.

**Manuscript** is a page in a script nobody can read. Asemic writing is writing
without language — the shapes, the rhythm, the way a line sits on a page — and
the eye reads all of that long before it notices there are no words. A glyph is
a few strokes over a three-by-five lattice, chosen by a generator seeded from
the event's own identity, so the same event always writes the same letter and
the page is a faithful transcription of a text in a language that does not
exist. Words end, lines wrap at the measure, the margin holds, and now and
then a letter is set in red.

**Collapse** is not a drawing but a solver: wave function collapse. Every cell
begins as every tile at once; the cell with the fewest possibilities left is
chosen, one of its tiles is picked, and the consequences travel outwards until
nothing more is forced. Twelve tiles, described by what each offers on its four
edges, and one rule — touching edges must agree — which is why what comes out
is continuous everywhere. Possibilities are a bitmask per cell, so propagation
is a queue and some bitwise ands; a contradiction clears a small neighbourhood
and lets it settle again rather than throwing the page away. Each event drops a
crossing into the grid and makes the solver find its way round it.

#### Water, air and night

| | |
|---|---|
| **Colour in water** | Drops of watercolour falling into a glass. Each drop is seventy parcels of pigment that sink, slow, spread from where the drop went in and are then taken by small curls of the water, laid down as soft discs that grow as they thin and multiplied onto the water, so where two clouds meet the colours mix. |
| **Wet on wet** | Watercolour touched onto wet paper through the brush engine: every touch is grown by midpoint displacement and laid as twenty translucent layers a few a frame, so it is seen spreading, its edge running further the wetter the paper and drying darker where the pigment gathers; washes mix as paint does. Every eight touches a film of clean water washes the sheet back a little, which is how it forgets. |
| **Falling petals** | Cherry blossom turning as it falls, with its shadow on the water below; it lands with a ring and drifts on a current made visible only by the petals. |
| **Water lilies** | A pond in broken strokes, colour chosen by where each stroke is so the reflected sky comes in patches rather than speckle; the water is repainted a little every frame, and events open flowers. |
| **Raked garden** | Straight raked lines broken wherever a stone's rings own the gravel, and rings kept only where they are nearer, in proportion, to their own stone than to any other -- which is how two sets of rings meet. Laid once, and again only while a new stone's rings are growing. |
| **Lanterns on the lake** | Lanterns rising, slower and smaller as they go, their light a broken wobbling column in the water. |
| **Jellyfish** | Bells that close quickly and open slowly, which is what moves them, trailing threads; an event sends a pulse through the nearest and makes it glow. |
| **Soap bubbles** | Iridescent skins in teal, gold and coral -- never a blue beside a red, where a gradient passes through violet -- that wobble and burst. |
| **Snow on the city** | Three depths of snow, the far one behind the buildings; lit windows switched by events, snow settling on the roofs over minutes. |
| **Digital rain** | Columns of characters falling down a black screen, and the title each event carries falling in a column of its own, letter by letter. Nothing is redrawn: each column writes one character as its head reaches a new row, onto a buffer darkened a little every frame, so a few hundred characters are written a second rather than thousands a frame. Green on black, or the palette's own colours. |
| **Paper forest** | Layers of paper trees, palest at the back, each casting a shadow on the one behind, swaying in the wind; events send a paper bird across. |

#### Sheets

A scene may have learned a second way of drawing -- a sheet of cells and a
stack of bands, a sentence and a screen of digits, a collage, a totem and a
pile of cut sheets. Those are sheets of one scene rather than scenes of their
own, assembled by `sheets()` in `scenes/sheets.js`: each sheet brings its own
`init`, `event`, `frame` and dials, and the scene gets one `figure` dial that
names them. That dial is a choice, not a slider. It carries `options`, it
rebuilds the scene, and a variation never moves it -- another sheet is another
picture, not a variation of this one. Every other dial is tagged with the
sheets it belongs to, so a panel shows only the dials of the sheet on view, and
a work that hangs on a second sheet says so in its `dials`.

```js
import { sheets } from './src/index.js';
grid: sheets({ label: 'Grid', note: '...', list: [OUTLINES, CURRENT] }),
SCENES.grid.params.figure.options;   // ['outlines', 'current']
SCENES.grid.params.fullness.sheets;  // ['current']
```

#### Dials

Nearly every scene declares its own controls -- more than three hundred dials
between them -- and the panel draws whatever it finds --
adding a visualisation with three sliders needs no interface change. A dial is
a range with a default; values are clamped, held per scene, and forgotten only
when you ask:

```js
sink.paramsOf('truchet');        // [{ name, label, min, max, step, value }, ...]
sink.setParam('weight', 0.28);   // clamped into range
sink.param('weight');            // 0.28
sink.resetParams('truchet');     // back to the declared defaults
```

A scene declares them beside its drawing code and reads them through `api`:

```js
registerScene('truchet', {
  params: {
    cell:   { label: 'Tile size', min: 18, max: 140, step: 2, default: 64, rebuild: true },
    weight: { label: 'Line weight', min: 0.04, max: 0.34, step: 0.01, default: 0.16 },
  },
  frame(ctx, api) { ctx.lineWidth = api.param('cell') * api.param('weight'); },
});
```

`rebuild: true` marks a dial that changes the structure rather than the
drawing -- a tile size is a different grid, not a different colour -- so
turning it re-runs `init`. Those commit when the slider is released; the rest
follow the finger.

The full set:

| Scene | What it draws |
|---|---|
| **Bloom** | The original: each event opens once and fades, with a shockwave in its own shape |
| **Constellation** | Events become stars and join to their neighbours; bursts draw themselves as clusters |
| **Flow field** | Each event releases a mote into a slowly turning noise field, and it draws where it drifts |
| **Ripples** | Concentric wavefronts that cross and interfere, gone in three seconds as on a pond |
| **Grid** | An ordered grid that each event knocks out of true, settling back — after Vera Molnár |
| **Truchet** | Quarter-arc tiles that flip as events land, so unbroken curves wander the field |

**Thumbnails are drawn, not stored.** Each card runs the real scene against
synthetic events for a hundred frames, which is what stops a card from ever
disagreeing with the canvas — a stored image would be stale the moment a
palette or a dial changed. That is affordable for a card you are looking at and
not for a panel full of them: painting all of them on load cost eleven seconds
before the page would respond, and the inspector starts closed, so not one of
those cards was on screen. Cards in a closed inspector, behind another tab or
scrolled out of sight are skipped, and painted when they come into view.

Three further rules make that affordable, and each of them was added after
something measurable went wrong.

**A card below the fold is not painted either.** Skipping the folded panels was
only half the doctrine: a hundred cards do not fit on a screen, and the ones under
it cost the same few hundred milliseconds each for a picture nobody is looking
at. The margin is one screen either way, so scrolling finds them drawn rather
than drawing them under the eye.

**No repaint may hold the main thread.** The cards are painted a few per frame
against a six-millisecond budget, and a newer repaint cancels an older one. As
one loop, a palette change was a single task of **2562 ms** — and a click
arriving inside that window is queued, not acted on. The button does not even
light up, so it reads as a click that did nothing and you click again. That is
the whole of a bug reported as "I have to double-click now": nothing was wrong
with the click handling, the page simply was not answering.

**One card may not take longer than 120 ms.** All but a handful draw in
under fifty and never approach it. A few are simulations — a Clifford attractor,
a burin field, a Chladni plate, a Gray-Scott reaction — and were costing
between 400 and 1749 ms each on their own, which no amount of scheduling can
hide. They stop early instead. That costs those few a less developed picture,
not a wrong one: the frames that ran are the scene's own. `previewScene` takes
`budgetMs: 0` to lift the ceiling.

**Adding one is adding an object** to
one of the families in [`src/visual/scenes/`](../src/visual/scenes), or registering it from
outside:

```js
import { registerScene } from './src/index.js';

registerScene('rain', {
  label: 'Rain',
  positional: false,             // marks are not at their event's position
  init(api)      { api.scene.drops = []; },
  event(p, api)  { api.scene.drops.push({ x: p.x, y: 0, v: p.r }); },
  frame(ctx, api) { /* draw with the Canvas 2D context */ },
});
```

`api` carries `{ w, h, palette, particles, shape, ringLife, now, dt, scene,
feed, buffers, depth, richness, darkGround, budget, sound, param, fill }`, built
by one factory (`makeSceneApi`, `scenes/api.js`) for the live canvas and for
every card, so the two cannot drift. Every scene reads the same particle model,
so lifetimes, hit-testing and the event contract stay in one place.

**The contract.** Every scene comes in through `defineScene`
(`scenes/contract.js`) -- the registry's own families and `registerScene`
alike -- and a scene that breaks it stops with every problem named. A dial
needs a label, a numeric range, a default inside it and a step that divides
it; a choice (`options`) has one name per position and says whether a
variation may move it (`vary`); and a dial may not take the name of a setting
of the whole picture (`GLOBAL_SETTING_NAMES`: `grain`, `depth`, `hold`, `pace`,
`fill`, `palette` and the rest). Optional, and checked when given: a dial's
`role` (`choice`, `count`, `size`, `amount`, `rate`, `time`, `angle`, `ratio`)
and `unit` (`px`, `ms`, `s`, `deg`, `x`, `fraction`, `items`, `steps`), and the
scene's `feed: { mode: 'push' | 'pull' }` -- push when it answers in `event`,
pull when it reads the marks in `frame`; said for it when it does not say.

Nineteen dials that once took a global name were renamed for what they are,
and their old names are aliases (`DIAL_ALIASES`): a work, a Create address, a
stored dial or a message to the wall that names `reaction.grain` is read as
`reaction.cell`, and no picture made with an old name changes.

| Scene | Old name | New name |
|---|---|---|
| reaction, quasicrystal, coral, voronoi | `grain` | `cell` |
| peals | `grain` | `dust` |
| reaction | `feed` | `feedRate` |
| attractor, dejong, drip | `hold` | `linger` |
| apollonian | `depth` | `circles` |
| penrose | `depth` | `subdivisions` |
| groove | `depth` | `cut` |
| grid, glyphs | `fill` | `fullness` |
| mondrian, packing | `fill` | `filled` |
| meshes | `fill` | `flat` |
| harmonograph | `ratio` | `frequency` |
| sheaf | `inks` | `inkCount` |

**The feed belongs to the runtime.** The rule the whole project rests on --
the amount of work a picture does comes from the feed -- used to be written
into each scene by hand: a drive kicked in `event` and let fall in `frame`.
Now the host (the canvas, a card, Create's bench) keeps one per running scene
(`scenes/feed.js`), kicks it on every event before the scene hears of it and
lets it fall before every frame, and the scene only reads it:

```js
frame(ctx, api) {
  const pace = api.feed.rate(0.05);   // 0.05 in silence, up to 1.05 under a busy feed
  s.clock += api.dt * pace;           // ages and lifetimes stay on api.now
}
```

`api.feed.drive` is the drive itself, `api.feed.quiet` the time since the last
arrival, and `api.feed.ambient(every, fn)` the hand that works only in
silence. A scene that answers harder or softer says so once, in its `feed`
(`{ kick: 0.28, decay: 1400 }`), or from `init` with `api.feed.configure()`
when one sheet answers differently from the others.

**On p5.js:** it is a friendly wrapper over the Canvas 2D API this already
uses, so importing it would cost about a megabyte and the offline guarantee
while buying no capability. What was missing was not a library but this
extension point.

### Two pictures at once

A second scene, laid over the first as a double exposure. It is the one
control here that multiplies rather than adds: every scene against every
other, seven ways of mixing them, from what is already written.

Both layers are **whole pictures of the same events** — they share the marks,
each drawing them its own way — and they are combined by a blend rather than
by one drawing into the other's gaps. That is the only arrangement that works
with the whole catalogue: most scenes fill their own ground opaquely, so a
second scene drawn underneath would simply be hidden, and one drawn on a
transparent ground would never fade its own trails, since fading is done by
washing the ground over them.

The second picture is drawn on a canvas of its own at the size of the first
and composited: `multiply` keeps whatever is dark in either, `screen` whatever
is light, `overlay` and `soft-light` bend one towards the other, `darken` and
`lighten` take the extreme at every point, and `difference` makes colours
neither picture had. Each layer keeps its own scene state, its own buffers and
its own dials, so the two never cross; the cost is a second render a frame,
which is what it sounds like.

```js
sink.setSecond('topo', { blend: 'multiply', mix: 0.7 });
```

### Finishes, frames and pace

A scene decides where the marks go. A **finish** decides what they are made of,
and works on the finished frame as a whole, so every finish applies to every
scene:

| | |
|---|---|
| **As drawn** | Nothing on top. |
| **Paper** | A fine grain and a soft vignette. |
| **Watercolour** | The picture bled into wet paper, then multiplied back sharp so the edges darken as drying pigment does. |
| **Ink wash** | One ink, diluted to greys, on rice paper. |
| **Risograph** | Two drums, two inks, a little out of register. Each plate is built from the picture's distance to its ground, split by colour, so a dark palette prints as well as a light one. |
| **Linocut** | Hard-edged ink with the gouge of the cut through it. |
| **Neon** | Only the marks glow, never the wall behind them, with a slow hum rather than a flicker. |
| **Stained glass** | The picture as light through coloured glass, held in lead. |
| **Embroidery** | Cross-stitch: the picture read back at one pixel per stitch, blown up without smoothing and cut to the shape of the crosses. One stroke call per stitch measured 464 ms a frame; this is two draws. |
| **Cyanotype** | The sun print, in Prussian blue. |
| **Chalk** | On a slate board, with the dust still on it. |
| **Gold leaf** | Marks in gold on black lacquer. |
| **Pointillism** | The picture rebuilt from dots of pure colour in two offset grids, the second pushed in saturation, for the eye to mix. Shrunk to a pixel a dot, blown up without smoothing and cut to the dots: no readback. |
| **Dither** | The picture in the palette's own inks and nothing else, as an early screen would show it: read back at a few pixels a cell, and each cell given the nearer of its two nearest inks, or the other where a 4 by 4 Bayer matrix says so. Mixing only the two nearest inks keeps the hue of every mark. |

Every finish takes its inks from the palette and leaves the drawing state as it
found it; the suite checks both, on a dark palette and a light one.

A **frame** (thin or gallery mat) is drawn over the edge of the picture, black on
a dark ground and paper-coloured on a light one; the **black frame** is a narrow
black moulding with no board, black whatever the picture, as a print shop
frames a poster; the **white border** is the flat white margin a print is
trimmed with. **Film grain** is a separate
switch. **Pace** runs the scene's clock at a quarter, a half, three quarters of
real time or faster: marks are born, age and fade on that clock, so a slow room
is genuinely slower rather than merely less busy.

```js
sink.setFinish('riso');
sink.setMat('gallery');
sink.setGrain(true);
sink.setPace(0.5);
```

#### Engraved

The others are printing: the picture is drawn, then a press is put over it.
This one is **engraving**. An engraving has no greys — every tone in it is
made by how thick a line is and how close it runs to its neighbour — so the
frame becomes a tone, and the tone is engraved by `engrave.js`: lines that
swell where the form turns away from the light, a second set crossing them in
the darkest passages only, and flick work between. The lines are drawn with a
pen through the brush engine ([`brush.js`](../src/visual/brush.js)) rather
than cut as polygons: each is laid in strokes a finger long, a little off the
slope of the last and thinner at both ends, its edge ragged with the grain, so
the plate reads as a hand at work rather than a ruling machine. Every line has
a seed of its own, so a plate drawn again over a changing picture changes
only where the picture did, and the tone is read between its cells rather
than from the nearest, so a curve is not drawn as a staircase.

The tone is measured from the picture rather than from the palette. The ground
on screen is textured, lit, and often printed on paper already, so measuring
against the nominal background called every pixel a mark and cut the whole
plate into tartan; the frame is asked instead, its commonest luminance is the
paper, and how far the rest departs from that is the picture. It is smoothed
first — an engraver draws the form, not the grain — and the quiet part of the
range is left uncut, because a plate that hatches every mid-tone is a rubbing.

Three things keep it affordable on a live picture. The tone is read once per
plate from a copy an eighth of the size: reading pixels back off a canvas the
graphics card is holding makes it finish everything it had queued, and on a
wall-sized frame a quarter-size read cost a hundred and seventy-five
milliseconds where an eighth-size one cost five. A plate is re-cut a few times
a second rather than every frame, since a mark takes seconds to fade. And a
re-cut is spread across frames, a couple of dozen lines at a time and the ink
mixed into the paper a band of rows at a time, with the last plate still
showing. The first plate is drawn whole, because a still has one call and has
to come back finished.

### Paper

A finish decides what the marks are made of. A **paper** decides what they sit
on, and it is most of the difference between a picture on a screen and a print
on a wall.

| | |
|---|---|
| **Cotton rag** | A heavy, warm-white rag paper with a fine fibre in it. |
| **Cold-pressed** | Watercolour paper with its tooth: colour catches on the high points and pools in the hollows. |
| **Hot-pressed** | Smooth, ironed watercolour paper; almost no tooth, every line crisp. |
| **Washi** | Kozo paper, cloudy where it is thin and thick, with long fibres and the odd fleck of bark. |
| **Kraft** | Brown wrapping paper, flecked and fibrous. |
| **Black paper** | Deep black card with a faint fibre that catches the light. |
| **Linen canvas** | A primed linen canvas, the weave a little irregular, as linen is. |
| **Lime plaster** | A wall of lime wash, clouded and trowelled. |
| **Stucco** | Rough render, the sand in it standing proud as dark flecks; it takes no colour of its own, so a pastel stays the pastel it was. |
| **Old paper** | Yellowed towards the edges and spotted with foxing. |

A sheet is not a photograph laid over the picture. Each is generated from a
height field -- fibres drawn and read back, tooth and weave from lattice noise,
trowel marks, foxing -- lit by a raking light from the upper left, and from an
albedo, the paper's own colour. The picture is laid into it: the paper's colour
through the marks where the picture is light, as it shows through any
translucent ink; the relief over everything, ink and paper alike, gentler on a
dark picture; and on black card the fibres catching the light.

The same pass prints rather than displays: nothing is pure black and nothing
pure white, because no ink is the first and no paper the second, and a fine
grain of colour rather than of grey lies over the whole.

A sheet is built once per session at a fixed size and scaled to cover any
canvas, and it is built in the background, eight milliseconds at a time, one
sheet after another: made at once it held the page for up to three quarters of
a second on a slow machine, which was felt as a click that did nothing. The
picture goes on without its paper for that moment and the paper arrives. An
export waits for it. The suite checks every paper on a light and a dark
picture, that the page is never held while one is made, and that the same
paper is the same sheet every time.

```js
sink.setGround('cotton');                 // or 'coldpress', 'washi', 'black', ... 'none'
await prepareGround('washi');             // build ahead, in the background
applyGround(ctx, 'aged', { palette });   // lay any canvas on a sheet
```

### Living colour

Palette rotation jumps from one scheme to another at intervals, which suits a
demonstration and not a room: every change is an event, and nobody wants events
from the wall. Living colour never changes anything at once. It computes, from
the chosen palette, the colours it should have now, and the canvas walks to
them a few times a second, so the change is continuous and at any moment
invisible.

| | |
|---|---|
| **Slow drift** | Out to one of the palettes nearest the chosen one -- the same dominant colour, a ground of about the same lightness -- and back, a few minutes each way. It always returns to the palette you chose. |
| **Time of day** | Tinted by the real hour: blue at night, rose at dawn, plain at midday, amber at the end of the afternoon. A tint that would turn a wine or rose ground violet is backed off, and failing that the night is a neutral slate. |
| **Mood of the feed** | Warmer as the feed gets busy and cooler as it quietens, from the rate over the last twenty seconds, eased, so a single burst warms the room a little rather than flashing it. |

The chosen palette stays the chosen one (`paletteName` does not move), marks
already on screen follow, and the projection window follows. The colour
functions are pure and tested without a canvas, including that no hour of the
day turns any ground violet.

```js
sink.setLiving('daylight');                 // or 'drift', 'mood', 'still'
sink.setLiving('daylight', { hour: 21 });   // a fixed hour, for a preview
daylightColours('papyrus', 19);             // what a palette looks like at seven
```

### Grown

Six scenes make their picture by growing it, from the part of generative art
that is judged as art rather than as demonstration. Each keeps its bulk --
agents, nodes, dots, a trail map -- in typed arrays of a fixed size, so none can
grow past its ceiling however much arrives.

| | |
|---|---|
| **Flow ribbons** | Ribbons laid along a flow field bent round each recent event. A ribbon's whole path is planned when it starts, walking the field both ways and reserving an occupancy grid as it goes, so ribbons pack closely and never cross; then it is revealed a step at a time, tapered, one in four striped. |
| **Differential growth** | A closed line: every node pulled to the midpoint of its neighbours, pushed from every node near it through a spatial grid, and an edge that stretches split in two. It folds into coral and lichen, grows where events land, and leaves its past shapes behind as rings. |
| **Slime mould** | Physarum, as Jeff Jones modelled it in 2010: thousands of agents sensing a trail ahead and to either side, turning to the strongest, laying trail of their own. Every event is food that keeps giving for a while, and the network of veins rewires itself between the sources. |
| **Stippled light** | Weighted Voronoi stippling, after Adrian Secord, 2002: dots moved again and again to the density-weighted centre of their own region, estimated by sampling against a tone grid so it runs live. The picture is spheres shaded as an engraver shades a ball, with their cast shadows; every event sets another down. |
| **Contour survey** | A survey map: contours by marching squares, every fifth heavier and in colour, and hachures across the slopes that turn from the light. One pass over the grid for every level at once. Events raise hills and sink hollows. |
| **Roots** | Space colonisation, after Runions, Lane and Prusinkiewicz, 2005: points of attraction pull on the nearest growing tip, tips grow towards what pulls them, and a point is consumed when reached. Events scatter attraction; the roots go out to find it. |

### The Gallery

A work is one finished combination -- scene, palette, kit, room, finish, paper,
frame, grain, pace and living colour, and the dials it turns away from where
the scene ships, which is how a work hangs on a scene's second sheet -- with a
title and a museum label. `workSettings(name, SCENES)` resolves all of it,
every dial of the scene included, and is what the Gallery, its cards, the bench
and the projected wall all hang: a wall that applied only a work's own dials
used to keep the previous work's sheet under the new work's label.

Works hang in four rooms named for their light: *Dawn*, *Daylight*, *Dusk* and
*Night*. The first version named its rooms after a country, a group of
painters, a time of day and a trade, which are four different kinds of thing,
and nobody could guess where to look. Light is the one question anybody can
answer about a picture before reading a word, and the practical one: a bright
room wants a light work and a dark room a dark one. The suite checks that the
labels do not lie -- every night work is on a dark ground, every dawn and
daylight work on a light one.

Each room is a row that scrolls sideways, says in a line what it holds and
hangs its first work large. A finger or a trackpad moves the row directly; with
a mouse, an arrow at either end moves it along, shown only when there is more
that way, with a fade at the edge that says the row goes on. A card comes alive under the pointer -- the scene
itself runs in it, through `animateScene`, the live counterpart of
`previewScene` -- and choosing one puts the work up full screen and starts it
playing. A
filter shows only the calm works or only the lively ones, and a room left empty
by it disappears rather than staying as a heading. **Exhibition mode** walks
through whatever is showing, one work every five minutes to every hour,
dipping through the ground between them rather than cutting.

Every card has a **Remix**, and so has the label of the work on show and the
dock (or the key **R**): it opens the work in Create exactly as it hangs --
its scene and dials, its palette as inks, its finish, paper, frame and
instrument -- on a variation number of its own, the same each time. Above the
rooms of works hangs a room called **Yours**: what was kept or hung in
Create, on this device, each card the picture as it was kept and alive under
the pointer like any other. A click plays one, the way a work is played, and
the dock and the label then give the title it was hung with; its Remix takes it
back to the bench, and **×** lets it go, here and on the bench alike.

Choosing a work is a click; everything it sets goes through the ordinary
controls, so it can still be changed and survives a reload. Which work is on
show is read back from the page rather than stored, so changing any one thing
by hand takes the label off.

```js
import { WORKS, WORK_ROOMS, WORK_ROOM_NOTES, worksIn } from './src/index.js';
WORKS.glass;   // { room: 'Dawn', energy: 'calm', title: 'A drop in the glass', scene: 'inkwater', ... }
```

The suite checks that every work names a scene, palette, kit, room, finish,
paper and frame that exist, and only dials its scene has, within their ranges,
so a rename fails loudly instead of quietly falling back.

### Create

The other four tabs set up how the world is heard and seen. **Create** is for
making something: every visualisation, more than a hundred of them, as a small
tool on a bench, one picture at a time. It is a tab rather than a page of its
own because the Gallery and the bench are one place, and the way between them
is always a picture. The bench opens on what was playing, or on the work or
piece whose **Remix** was pressed, its frame growing out of the card or the
wall it came from; it says where that was, and one click on that line goes
back there -- to the card in the Gallery, lit for a moment, or to the wall.
**Hang it** keeps what was made, under the title typed above it (or the one
offered: *The mould at night, remixed*), puts it on the feed -- the scene with
its dials, the colours, the texture, the instrument -- and starts listening; it
then hangs in the Gallery with yours. While the bench has the screen the live
picture rests rather than drawing unseen, and everything comes back as it was
when the bench is left.

**Events from** says what moves the picture. **The live feed**, the default, is
whatever the sandbox listens to, Wikipedia unless something else was chosen:
the picture develops from its number and then follows the feed, each real
event landing where its identity puts it, sized by how much it matters, and
-- heard -- sounding on the bench's instrument at the moment it happened. The
feed is started if it was not running, and the sandbox's own notes fall silent
meanwhile, so each event is heard once. **Its own rhythm** is a steady pulse
drawn from the number, at the tempo set, with the feed paused so two pieces
of music never play at once. The first version had only the second, and a
picture that was meant to be listening to Wikipedia ticked like a metronome.

**Start from scratch** shows every tool as a live card, numbered, on its shelf. Typing
filters, Enter opens the first, **Surprise me** opens one at random from what
is showing, and **From what was playing** takes the live picture onto the
bench again.

A tool opens on a **variation**: a number, from which the scene's dials and the
whole sequence of events are drawn. The number is the picture. **Space** draws
another, the arrow keys step back and forward through the ones already seen,
and the picture develops in a few frames -- the scene is run at speed through
seven seconds of simulated time, in chunks so a heavy one never freezes the
page -- and then carries on moving. Many scenes scatter with `Math.random`, so
while a variation is being drawn the scene's own calls to it are answered from
the variation's number; without that, a number would be a label rather than a
recipe.

Around the picture, the way a print workshop is laid out:

| | |
|---|---|
| **The dials** | The tool's own, varied with each number. A dial moves from where the scene ships towards one end or the other and never more than three quarters of the way, so a variation never switches one off. **Shuffle the dials** goes further; **As it ships** puts them back. |
| **Colour** | A ground and up to five inks, each editable, under the name of the palette they are, if they are one. **New colours** draws a set from a number in three moods -- a pale paper, a dark night, a strong ground -- with the violet band of the wheel removed and every ink kept well clear of the ground in lightness. **Rotate** makes the next ink the ground. Any palette can be taken as a starting point, except those with a violet in them, and a set can be saved. |
| **Texture** | The fourteen finishes, the ten papers, film grain and the mats. |
| **Frame** | Eight shapes, from 9:16 to 16:9. |
| **Motion and sound** | Where the events come from, how many a second on the picture's own rhythm, and **Hear it**: each event of the picture is one note from the chosen instrument, in a pentatonic scale, larger marks lower. It plays through the sandbox's own audio engine, so there is one volume and one permission to play sound. |
| **Yours** | **K** keeps the picture on screen, with a thumbnail and its title, on this device; a click brings it back exactly. The same pieces hang in the Gallery. |
| **Export** | The picture as a PNG at 1080, 2048 or 3200 pixels, developed again at that size from its number; or a video of it moving, with its sound if it is being heard. |

While the bench is open the whole state is in the address -- `#create/`, then
the tool, the number, the inks, the dials that were moved, finish, grain, mat
and frame -- so a link opens the same picture on another machine. For a day the
bench was a page of its own, `play.html`; that address now forwards here with
the picture intact. The suite checks that it does, and that stepping back through
the variations finds the same pictures again.

| Key | |
|---|---|
| Space | A new variation (a click on the picture does the same) |
| Left, Right | Step back and forward through the variations seen |
| P | Moving or still |
| H | Hear it |
| C, R | New colours, rotate them |
| D | Shuffle the dials |
| K | Keep |
| E | Download the picture |
| Esc | Back to all the tools; from there, back to listening |

Four scenes were added for it, from the vocabulary of posters and prints:
**Soft gradient** (wide radial clouds of colour that drift into one another),
**Whorl** (op-art stripes turned about each event by a twist that falls away
with distance), **Ben-Day dots** (the dot screen of cheap colour printing,
sized by a heat map of the recent events and written straight into pixels,
because five thousand dots traced as arcs cost thirty to seventy milliseconds a
frame without a graphics card) and **Rising rings** (counterchanged rings and
rays with a wave of colour running out through them for each event). And one
finish: **Dither**.

```js
import { playScene, inkSet, paletteFromInks, variedParams, SCENES } from './src/index.js';
const player = playScene(ctx, 'hatched', {
  w: 800, h: 1000, seed: 4242,
  palette: paletteFromInks(inkSet(7, 4)),
  params: variedParams(SCENES.hatched, 4242),
  onArrive: (p) => { /* one event, to be heard */ },
});
while (!player.develop(20)) {}   // fast-forward, in chunks
player.frame(16);                // then live
```

### The projection window

An exhibition puts the work on a projector and the controls on a laptop, which
are two screens. The dock carries the way there — the screen icon, or **P** —
and so does the Picture panel. It opens a second window that carries the
picture and nothing else: the controls in it fade after three seconds of
stillness, `f` is full screen, `c` clears.

Where the browser grants window management, that click does what a gallery
actually wants: the window opens **on the other screen, already fullscreen**.
Everywhere else the same click is an ordinary link with a target, which no
pop-up blocker can stop, and the window opens where the browser puts it. The
link is the fallback rather than the exception: a pop-up that is blocked
returns null and leaves the person with nothing.

It runs **its own renderer** rather than mirroring the first. A mirror would
mean copying a canvas between windows every frame -- slow, soft, and locked to
the source's aspect ratio. Forwarding the events instead means a 4:3 projector,
a portrait panel in a gallery and a 32:9 screen each get a composition made for
their own shape, and re-lay it out when the window changes. The marks also live
longer and run larger there, because a projection is watched from across a room.

The channel is a `BroadcastChannel`, so it needs no server and works from a
static host; it is same-origin, which is the whole intended scope. Events cross
it stripped of `data` -- the producer's original payload can be a kilobyte of
JSON per event and is of no use to a picture. Settings cross it too, so choosing
a palette on the laptop changes the wall, and a window that has just opened asks
for them rather than sitting on defaults.

#### One picture across two screens

Two screens side by side can show two pictures, which anybody can do, or one
picture, which is a different object. `wall=2&of=3` is the middle screen of
three: each panel lays the composition out for the **whole wall** and shows its
own share of it, so what lands at the seam is the middle of the picture rather
than two edges meeting.

It is done by telling the renderer it is wider than it is. `setTile(index, of)`
makes `this.w` the width of the wall and shifts the transform by this panel's
share; nothing else in the renderer knows. Marks are placed in wall coordinates
because that is what the width now is, a scene sizes its grids to the wall for
the same reason, and an event halfway through the data lands halfway across the
wall. The label appears on the first panel only — one card to a wall, as beside
a real diptych.

The screens should be the same size and in order, and each opens its own
address, on its own machine or in its own window. The Picture panel hands them
out, one line per screen.

#### The programme

Exhibition mode moves to another work every so many minutes, picked from
whatever the filter shows. That is a screensaver. A room that shows work has a
**programme**: these pieces, in this order, each for as long as it deserves,
from opening until closing and dark in between. The Gallery panel builds one —
add the work on show, set its minutes, reorder, and give the room its hours —
and the wall address carries the whole thing:

```
project.html?show=lanterns:20,coral:10,currents:30&open=10:00-18:00
```

Where the show has got to is **read from the clock**, not from when a window
happened to open, and that one decision buys three things: two screens in a
room started an hour apart hang the same work at the same moment with no
channel between them; a machine rebooted overnight comes back where the
programme is rather than at its first piece; and anybody can work out what will
be on the wall at four o'clock. It is arithmetic on a date and a list, in
`src/show.js`, checked in Node.

Outside its hours the picture goes down like the lights rather than being
covered by a black rectangle, and the canvas is cleared a few seconds later:
a still picture held for fourteen hours is how a panel learns a shape it keeps
for good. The sound goes with it -- the bed of an ambience, the notes still
ringing, anything a console next door goes on sending -- and comes back at
opening. The console can keep the same hours (*Run the programme on this
screen too*), for a room with only one screen in it; a click on the dark wakes
it for ten minutes, which is what somebody opening up early actually wants.

#### An exhibition

A programme is a list somebody wrote. An **exhibition** is what a room does
when nobody writes the list: the whole catalogue hangs in turn, a few minutes
each, in an order drawn from a number, and each time a work comes round it
wears a palette drawn from the ones that suit it -- those on its own ground,
so a night work stays a night work -- and a variation drawn fresh. The same
picture is never seen twice the same way, and nothing comes back before
everything has hung once. The sound changes more slowly than the picture: one
instrument is held across three works, then another, because a room where the
sound changed with every image would be a zapping and not a show. Between two
works the picture dips to its ground and comes back up (ten seconds, `fade`),
never a cut.

```
project.html?exhibition=1&full=1
```

That one word sets the room: every Wikipedia at once, people alone ringing
(see *Only people*), the sound on the wall itself, the recorded day to fall
back on, and the whole catalogue. Each can be said otherwise:

| | |
|---|---|
| `minutes=4` | per work, 2 to 10 |
| `hold=3` | works per instrument |
| `seed=tintinnabulum` | the draw; any word or number. Two screens on the same seed hang the same dress at the same moment |
| `fade=10` | seconds of dip between works; `0` cuts |
| `works=a,b,c` / `room=Night` | a hand-picked set, or one room of the Gallery |
| `feed=wikipedia&langs=all&people=1` | the defaults; `langs=en,fr` narrows, `people=0` lets everything ring |
| `sound=1&volume=0.7` | the instrument plays on the wall. **One touch** of the screen starts it (the browser allows no sound before a gesture), the same touch `full=1` uses |
| `standby=recordings/a-day.json.gz` | the recorded day; `off` for none |
| `quiet=90` | seconds of silence before the recording stands in |
| `reload=24` | hours of uptime after which the page reloads itself, between two works |
| `open=10:00-18:00` | the room's hours, as for a programme |
| `offline=0` | keep no copy for a day without a network, and take away one already kept |

Where in the exhibition we are is read from the clock, like a programme, so a
machine rebooted overnight comes back where the show is. The arithmetic is in
`src/exhibition.js`, checked in Node (`test/exhibition.test.mjs`).

**The recorded day.** A wall in a room outlives its network, and a piece whose
whole point is that every bell is a person writing cannot run for a day on
invented bells. So a day is recorded -- real edits, real titles, real sizes,
the real seconds between them, judged as the wall judges them -- and when the
live feed has said nothing for `quiet` seconds the recording takes over from
the time of day it is, at its own cadence, while the live feed is restarted
behind it; the moment the world speaks again the recording stops. A recording
shorter than a day is laid end to end. `npm run record -- --hours 24` writes
`demo/recordings/a-day.json` and its gzip, saving every few minutes as it
goes, so a recording cut short is still a recording; the page loads the gzip
and inflates it itself, and one that arrives after the silence has begun plays
from that moment. The watch is `watchedSource`, the player `replaySource` and
the patience `lateSource`, all in `src/sources/replay.js`.

**A reload without a network.** An exhibition keeps a copy of itself in the
browser: the page and its modules, every instrument's recorded notes, the
recorded day. It is a few megabytes, and has a ceiling. A service worker
(`demo/wall-sw.js`) hands it out only when the network has failed, answers with
an error, or has said nothing for ten seconds. Otherwise the network comes
first and is asked again each time, so a release is on the wall at the next
reload, not when some cache expires. A load is of one version throughout: if
the network goes while a release is loading, the page starts over from the
copy. The new copy is written beside the last, which goes only when the new one
is whole, and it is of the very files a wall has just come up on, so a release
that cannot start never takes the place of one that does.

An exhibition that has not come up, and to which nothing more has arrived for 45
seconds, reloads itself, then after twice that, and so on up to a quarter of an hour, trying the network and the
copy in turn. One that is up is never reloaded this way, closed for the night
or not.

Only an exhibition registers the worker, and its scope is that address up to
`exhibition=1`: the sandbox and an ordinary projection never meet it. Opening the address once with
`offline=0` removes the worker and the copy from that machine. It needs `https`
or `localhost`, and a recording named with `standby=` is copied only if it is on
the same site. Sound after a restart is the browser's to allow: a page that
reloads itself keeps the permission the touch gave it, but a browser that has
just been started asks for a touch again, unless it was launched to need none
(Chrome: `--autoplay-policy=no-user-gesture-required`).

**The journal.** What happened while nobody was in the room -- the start, each
hanging, the sound coming on, the world going quiet and coming back, the copy
taken, a reload -- is kept in the browser (`projection.journal` in the console, five hundred
lines at most) and printed as it happens.

#### The wall label

A gallery tells you what you are looking at. So does the wall: when the work
changes, a card appears in the corner -- the title, the medium in the same
words the Gallery uses, and a code. It holds long enough to be read twice and
fades; **i** brings it back.

The card is a card rather than text floating on the picture, because a label
over a busy painting is unreadable however it is shadowed and a gallery does
not shadow its labels, it puts them on paper. The plate takes the work's own
ground and the type its own ink, so the label belongs to the picture instead of
sitting on top of it.

The code opens `#work=<id>` in the sandbox, which hangs that work: a visitor
points a phone at the wall and walks away with the piece, *with its sound* --
the half a projection cannot carry. It is drawn rather than fetched, in
`src/visual/qr.js`: byte mode, correction level M, versions 1 to 10. Every
hosted code service is a request to somebody else's server at the moment
somebody is standing in front of the picture, and an image that fails to load
is a square of nothing under a title.

That encoder is checked against an encoder that is not itself. "It looks like a
QR code" is not a check -- a transposed format word and a mask chosen by the
wrong rule both leave something square and black and unreadable, and both were
in the first version. Every matrix it makes is compared, module for module,
with Python's `qrcode` package: all eight masks of each, over versions 1 to 10,
ASCII and UTF-8. See `test/qr.test.mjs`.

#### A wall of its own

A gallery will not leave a laptop it must not touch standing next to the
projector for three months. So the window also runs alone: the address is the
installation.

```
project.html?work=lanterns&feed=wikipedia&full=1
```

`work` hangs a work before the first event arrives, so nobody is ever looking
at a default; `feed` connects the window straight to the world, no console in
the room; `full=1` takes fullscreen on the first touch, since no browser grants
it unasked. A console opened later on the same machine still steers that
window, because the channel is still listening — but it does not get to
overrule the address on the way in. A window that has been told what to hang
does not ask the console what it thinks: asking meant the console answered
with the whole of its look a moment after the address had been obeyed, and a
wall opened on `?work=lanterns` ended up showing whatever the laptop in the
corner happened to be on. Only that unasked-for opening statement is refused;
a change made at the console still reaches it. The Picture panel keeps this
address up to date with whatever is showing and offers to copy it — that is
what a gallery bookmarks on the machine behind the screen.

And it does not stop. If nothing arrives for twenty seconds -- a feed changes
its API overnight, a router reboots, the console is closed -- the wall keeps
its own slow pulse, an event every few seconds, until the world comes back. It
is deliberately slower than any real feed, so a watched wall never mistakes one
for the other, and `idle=off` turns it off. A frozen screen does not read as a
quiet artwork; it reads as a broken television, and somebody has to come and
look at it.

### The kit cards and the room cards

One flat colour each, out of a pool the palette supplies
([`src/visual/mosaic.js`](../src/visual/mosaic.js)).

It took five tries to arrive somewhere this plain, and each one lost a
different argument.

| | Why it went |
|---|---|
| **Pictograms** | Accurate and flat. Eighteen side by side looked like a stationery catalogue. |
| **Engraved vignettes** | At a hundred and fifty pixels wide, a picture of a marimba is a smudge. |
| **Plates from an image model** | The same smudge, at the cost of an API key and a third party's terms. |
| **Gradients** | Tasteful, and dull. A picker nobody wants to touch has failed at the only job a picker has. |
| **Mosaics of eighteen blocks** | Twenty-two charts side by side are a quilt: no single card stands out. |

The pool is the palette's own four category colours at six values each, which
is twenty-four. **The grid walks it in order rather than picking by a hash of
the name**: a hash into twenty-four collides long before the twentieth card is
placed, and two kits sharing a colour is the one thing this grid must not do.
(The kits have since outgrown the pool by two, and the walk wraps: the last two
cards repeat the first two colours. A deeper pool is owed.) Walking in order is
also what makes the picker read as a colour chart rather than as so many
unrelated squares. The rooms start further along the pool and take every third
colour, so the two panels are not the same sequence one above the other.

`default` is left out of the pool on purpose: on every light palette it is the
ink, a near-black, and a chart with a black square in it stops looking like a
chart. Each colour is pushed clear of the ground, because a card at the
ground's own lightness is not a card, it is a hole.

```js
drawKitArt(ctx, 'gongs', { w, h, palette, index });
drawSpaceArt(ctx, SPACES.cathedral, { w, h, palette, index });
poolSize(palette);   // must be at least as large as the longest grid
```

### Shapes

Used by the **Bloom** scene, which draws one mark per event. Eight marks are
available, plus `mixed`,
which assigns one per event from its identity — so a given article keeps the
same shape as well as the same place on screen.

| | | | |
|---|---|---|---|
| **Circle** — area tracks size directly | **Star** — five points | **Sparkle** — four-point twinkle | **Diamond** |
| **Hexagon** | **Burst** — eight thin rays | **Ring** — hollow, stays readable when crowded | **Petal** — six rounded lobes |

```js
new CanvasSink('#canvas', { shape: 'star', starfield: true });
sink.setShape('mixed');
sink.setStarfield(true);
```

The shockwave that expands from each event takes the shape of the mark that
produced it. `starfield` adds a fixed, slowly breathing field of stars behind
everything, drawn from a stable seed so it never crawls.

Shapes are pure geometry in [`src/visual/shapes.js`](../src/visual/shapes.js): a
`draw(ctx, x, y, r, rot)` that builds a path, nothing more. The swatches in the
sandbox are drawn with the same function as the canvas, so a preview can never
drift from what you actually get.

### Settings

What a picture is set to is one object, Settings (`src/settings.js`): the
shape `workSettings()` resolves a work to -- scene, palette, kit, space,
finish, ground, mat, grain, living, pace, params -- with the rest of the look
beside it and the projection window's show underneath. In it `grain` is an
amount from 0 to 1 (a work's or the wall's grain switched on is 0.28 / 0.6)
and `pace` a multiplier, always. It is written down by one codec:
`toQuery`/`fromQuery` for a projection address, `toStore`/`fromStore` for what
the sandbox keeps in a browser (one record, `t:settings`), `toMessage`/
`fromMessage` for the console's message to a wall, and `toHash`/`fromHash`
for a Create address. Everything written before still reads as it did: the
Look panel's old per-control keys are read once in their old units and moved
into the record, an old Create address keeps its strength-valued `g` and its
old dial names, a projection address keeps every parameter it ever had, and a
message from an older console that sends the grain as a flag is read as on.

### Tests

```bash
npm test              # core logic and the ingest server, in Node
npm run test:browser  # headless Chromium, if playwright-core is installed
npm run test:wall     # a wall on its own: no network, closing time, a late recording
npm run check         # all of the above
npm run test:audio    # the two checks that depend on the audio device
npm run test:perf     # the two checks that measure the machine's timing
npm run test:feed     # every scene, every sheet and every work held to the feed rule
```

The browser suite verifies audio by rendering instruments through an
`OfflineAudioContext` and measuring peak amplitude, so a silent instrument
fails rather than passing quietly. Its cards are seeded, so two runs see the
same pictures. The checks that depend on the machine rather than the code --
whether a stopped audio context is brought back, whether the recorder captures
sound, how long a paper's build or a palette change holds the page -- are in
suites of their own, on their own exit codes, so a laptop whose sound card is
in an error state does not read as a broken picture. `test:wall` has a server
of its own, which it takes down, mutes and brings back with another release on
it, under a sub-path as GitHub Pages serves the site. All the browser suites
share `test/harness.mjs`.

The feed rule -- that a picture may move on its own but must do its work at
the rate things arrive -- is held in the main suite for every sheet of every
scene that has several and for everything on the Paper and print shelf; the
whole catalogue, with every work's own dials, is `tools/follows-the-feed.mjs`,
which `test:feed` runs with `--strict`.

The judge behind *Only people* (`test/humanity.test.mjs`) and the exhibition,
the recorded day and the watch (`test/exhibition.test.mjs`) are Node suites:
arithmetic and a fake clock, no browser. The main browser suite then checks
that the wall obeys them, including a silent feed stood in for by the
recording at `demo/recordings/a-day.json.gz`, written by `npm run record`
(`tools/record-day.mjs`).

### Layout

Everything public is re-exported from [`src/index.js`](../src/index.js), so the
files below can be split or renamed without breaking a caller.

```
spec/                   the published input standard: three JSON Schemas and a page
profiles/               shipped mapping profiles, one JSON document each
sources/                shipped source descriptors: where live data comes from
src/core/               event contract, adaptive mapper, voice allocator, Sonifier facade
  expr.js               the mapping expression language: closed, bounded, total
  profile.js            compiling and applying a mapping profile
  source.js             descriptors: transport, extraction, secrets
src/audio/
  engine.js             AudioContext, unlock, the iOS synchronous resume
  instrument.js         the note-playing contract
  sample-instrument.js  sampled banks, resampled by playback rate
  synth-instrument.js   FM and subtractive engines, vibrato, pitch bend
  presets.js            timbres as data
  kits.js               named kits, and makeKit for your own
  noise.js              white, pink and brown buffers, made once per context
  loop-wave.js          the repeating swell, as a Fourier series
  string.js             Karplus-Strong, rendered to a buffer
  modal.js              a struck body, as the sum of its modes
  chime.js              eight rods and one clapper: the chord-bound chimes
  granular.js           a recording taken apart and put back as a cloud
  space.js              the room: impulse responses, built not recorded
  buffer-cache.js       rendered notes, kept to a memory budget rather than a count
  bed.js                the continuous layer, driven by event density
  ambiences.js          the three places, described as layers
  instruments.js        the barrel the rest of the library imports
  audio-sink.js         routing events to voices
  recorder-sink.js      the recorder: what you are hearing, captured to a file
src/visual/
  canvas-sink.js        the canvas loop
  engrave.js            the burin: hatching, contour, stipple, white line;
                        given a Paper, drawn with a pen through brush.js
  brush.js              natural media after p5.brush: pencils, pens, watercolour
  mosaic.js             the colour pool the kit and room cards take from
  kit-art.js            the colour on each kit card
  living.js             living colour: drift, time of day, mood of the feed
  grounds.js            papers: sheets built in the background, the print pass
  inks.js               inks drawn from a number, never violet; palettes built
                        from inks; a scene's dials varied from a number
  finish.js             finishes, frames and film grain, on the finished frame
  space-art.js          the colour on each room card
  scenes/               the families: marks, fields, generative, geometry,
                        recursive, systems, fantasia (attractors, packings),
                        automata (things that are run), tilings, painters,
                        materials, nature, water, air, terminal, graphic,
                        grown, spread, written, heard, printed, papers,
                        drawn, worlds, ruled, plotted, stitched;
                        shared.js is what they all use (the seeded generator,
                        the quiet hand, the feed's clock), paint.js the
                        buffers, sheets.js assembles a scene from several
                        sheets, budget.js the ceilings; catalogue.js puts
                        them on shelves and says what each looks like
  palettes.js           colour schemes
  color.js              OKLab shading, gamut fitting, per-event variation;
                        isViolet, the one rule for what violet is
  shapes.js             mark geometry
src/works.js            finished pieces: a scene, a sound and a frame, titled
src/show.js             a programme: which work hangs, for how long, when the room is open
src/exhibition.js       an exhibition: the catalogue in a drawn order, each work dressed anew
src/sources/
  transports.js         WebSocket, SSE, poll, manual, random, ingest
  feeds.js              Bitcoin, Coinbase, earthquakes, Bluesky, GitHub, NOAA, HN
  wikimedia.js          Wikipedia and its editions
  humanity.js           who rang: a person or a machine, for the Wikipedia feed alone
  replay.js             a recorded day played at its own pace, and the watch that falls back on it
server/
  ingest.mjs            zero-dependency ingest, fan-out and static server
  runner.mjs            drives descriptors: fetch or listen, de-duplicate, pace
sounds/                 the original sampled banks, and:
  field/                real animal calls, public domain and CC0
test/
  harness.mjs           the tally, the server and the browser the suites share
  *.test.mjs            the Node suites; browser.test.mjs, browser-wall.test.mjs,
                        browser-audio.test.mjs and browser-perf.test.mjs need
                        headless Chromium
tools/
  render.mjs            the server, the browser, the arguments and the harness
                        page the tools share
  contact-sheet.mjs     every scene on one sheet, to look at them (--set figure=1
                        for another sheet)
  follows-the-feed.mjs  does the picture follow the feed, or run by itself?
                        --sheets, --works, --strict
  level-kits.mjs        measure every kit and write the loudness corrections
  audition.mjs          render a kit to a WAV, to hear it away from a browser
  make-social-preview.mjs  regenerate demo/social-preview.png, from the engine
demo/
  demo.js               the sandbox page
  shell.js              the tabs, the inspector, the dock, the keys, fading away
  project.html/.js      the projection window: the picture, full screen, alone; an exhibition, with sound and the recorded day
  offline.js            an exhibition's copy of itself: asked for, or taken away
  wall-sw.js            the worker that keeps that copy and answers when the network does not
  recordings/           a recorded day for the wall to fall back on (npm run record)
  studio.js             the Create tab: every scene as a small tool on a bench
  play.html             forwards the old playground address to the Create tab
  broadcast.js          forwarding events to that window
  connect.js            the "Your data" panel: the standard, without a server
  look.js               scenes, finishes, palettes, shapes, colour variety, the ceiling
  works.js              the Gallery: rooms by light, Yours, Remix, filter, exhibition mode, the label
  dom.js                picker, canvas sizing and caption helpers
  store.js              guarded local storage
  feed-catalog.js       what the sandbox can listen to, as data
test/                   core, server and browser checks
```

