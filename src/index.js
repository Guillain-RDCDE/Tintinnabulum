// Public surface.
export { Sonifier } from './core/sonifier.js';
export { normalize, unitPosition, rngFrom } from './core/event.js';
export { Mapper, SCALES, KEYS } from './core/mapper.js';
export { VoicePool } from './core/voices.js';
export { compile as compileExpression, check as checkExpression, FUNCTIONS as EXPR_FUNCTIONS, ExprError } from './core/expr.js';
export {
  compileProfile,
  validateProfile,
  profileFromQuery,
  ProfileError,
  MAPPING_VERSION,
  EVENT_VERSION,
  TARGET_FIELDS,
} from './core/profile.js';
export {
  compileSource,
  validateSource,
  resolveSecrets,
  secretsUsed,
  SourceError,
  SOURCE_VERSION,
} from './core/source.js';

export { AudioEngine } from './audio/engine.js';
export { AudioSink } from './audio/audio-sink.js';
export { Recorder } from './audio/recorder-sink.js';
export {
  Instrument,
  SampleInstrument,
  SynthInstrument,
  SYNTH_PRESETS,
  hatnoteKit,
  synthKit,
  KITS,
  KIT_NAMES,
  makeKit,
} from './audio/instruments.js';
export { Bed } from './audio/bed.js';
export { GranularInstrument } from './audio/granular.js';
export { SPACES, SPACE_NAMES, DEFAULT_SPACE, impulse } from './audio/space.js';
export { pluck, plucksHeldMB } from './audio/string.js';
export { strike, strikesHeldMB } from './audio/modal.js';
export { AMBIENCES, AMBIENCE_NAMES } from './audio/ambiences.js';
export { ChimeInstrument, CHORDS, chimeKit } from './audio/chime.js';
export { noiseBuffer, noiseSource } from './audio/noise.js';
export { drawKitArt, kitArtOf } from './visual/kit-art.js';
export { mosaicPool, swatchColour, poolSize } from './visual/mosaic.js';
export { qrMatrix, qrMatrixMasked, qrScores, drawQr } from './visual/qr.js';
export { drawSpaceArt, spaceArtOf } from './visual/space-art.js';
export { FINISHES, FINISH_ORDER, MATS, MAT_ORDER, applyFinish, drawMat, drawGrain } from './visual/finish.js';
export { WORKS, WORK_ROOMS, WORK_ROOM_NOTES, WORK_ENERGIES, worksIn, mediumOf, workSettings, WORK_PACE } from './works.js';
export { exhibition, exhibitionAt, roundLength, describeExhibition, wardrobeOf, seedOf, exhibitedDials } from './exhibition.js';
export { sheets, sheetNameOf } from './visual/scenes/sheets.js';
export { GROUNDS, GROUND_ORDER, applyGround, groundTone, prepareGround, groundReady, sheetOf, groundStats } from './visual/grounds.js';
export { defineScene, dialName, canonicalDials, DIAL_ALIASES, DIAL_ROLES, DIAL_UNITS, FEED_MODES, GLOBAL_SETTING_NAMES } from './visual/scenes/contract.js';
export { makeSceneApi } from './visual/scenes/api.js';
export {
  GRAIN_STRENGTH, GRAIN_ON, PACE_STEPS, grainAmount, grainStrength, paceStep, settingsOfWork, normalizeSettings,
  toMessage, fromMessage, toQuery, fromQuery, SHOW_KEYS, toStore, fromStore, migrateStore, toHash, fromHash,
} from './settings.js';
export { inkSet, rotateInks, inksOfPalette, paletteFromInks, paletteIsViolet, violetInksOf, variedParams, seedParams, defaultParams, dialVaries, choicesOf, isViolet, rngOf } from './visual/inks.js';
export { VIOLET } from './visual/color.js';
export { LIVING, LIVING_ORDER, driftNeighbours, driftColours, daylightColours, moodColours, lightOfHour, busyness } from './visual/living.js';

export { CanvasSink, DEFAULT_PALETTE, BLENDS } from './visual/canvas-sink.js';
export {
  SHAPES,
  SHAPE_NAMES,
  MIXED_POOL,
  DEFAULT_SHAPE,
  drawShape,
  isHollow,
} from './visual/shapes.js';
export {
  SCENES,
  SCENE_NAMES,
  DEFAULT_SCENE,
  registerScene,
  previewScene, animateScene, playScene,
  noise2,
  SCENE_SHELVES,
  shelfOf,
} from './visual/scenes/index.js';
export {
  PALETTES,
  PALETTE_KEYS,
  DEFAULT_PALETTE_NAME,
  resolvePalette,
  swatchOf,
  GROUND_BANDS,
  groundBandOf,
  PALETTE_FAMILIES,
  familyOf,
  isColourway,
  colourwaysOf,
  colourwayOf,
  colourwayDials,
  PALETTE_ALIASES,
  paletteNameOf,
} from './visual/palettes.js';

export {
  websocketSource,
  sseSource,
  pollSource,
  manualSource,
  randomSource,
  ingestSource,
  wikipedia,
  bitcoin,
  coinbase,
  earthquakes,
  bluesky,
  github,
  noaaAlerts,
  hackerNews,
  WIKIPEDIA_LANGUAGES,
  WIKIPEDIA_FLAG_CC,
  WIKIMON_PORTS,
  createHumanity,
  replaySource,
  loadRecording,
  lateSource,
  watchedSource,
} from './sources/index.js';
