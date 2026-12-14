# Work Techno: context for continuing development

Work Techno is endless generative music for deep work. It is one self-contained `index.html` that synthesizes every sound live with the Web Audio API: no samples, no build step, no backend. The author is Pavlo Nadolynsky, who speaks Ukrainian. Reply to him in Ukrainian; all UI text, code and commits are in English.

- Repo: `git@github.com:pavlonadolynskyi/work-techno.git`, hosted with GitHub Pages.
- A copy also runs as a claude.ai artifact.
- Versions are git tags: `v1.0` (first upload), `v1.1`, `v1.2`, `v1.3`, `v1.4`, `v1.5`. The version shown in the footer (`.ver`) must match the tag.
- Each finished batch of changes gets a new tag and a line about it under "History and decisions".

## How to work here

- Open `index.html` directly in Chrome to try changes. There is nothing to build.
- After any change run `npm i` once in `tools/`, then `node tools/smoke.js`. It must print 37 lines with `bar 0 ok`. A `toDataURL` "Not implemented" error from jsdom is expected and harmless.
- For anything you can hear, use the Chrome tools in `tools/`, listed below.
  - Judge sound by rendering and measuring, not by reading code.
  - Do not trust Node Web Audio renders for FM voices; Chrome is the reference.
- Keep it a single file with no dependencies.
  - The only external code is butterchurn for MilkDrop: loaded lazily from jsDelivr, with SRI hashes.
  - Google Analytics is loaded only on the public site, and only after the visitor's consent.
- The user prefers a Pareto approach ("Pareto+": aim for 90/10), visible results, and short before/after audio samples.

## Code map (`index.html`)

All of it is one IIFE inside `<script>`. Find things by these names, not by line numbers.

**Data**
- `PRESETS`: the 37 styles. Fields:
  - `bpm`, `root`, `scale`, `energy`, `tone`
  - `kick{}`, `hat`, `bass` (style name), `acid`, `pad`, `stab`, `arp`, `hook`, `lead`
  - `arrange` (`"calm"` or club), `groove`, `breakSet`
  - `keys`, `vinyl`, `tape`, `bassLvl`, `wash`, `perform`, `gain`
  - Phonk only: `cow` (hook plays as a cowbell), `trap` (trap hats with 1/32 rolls)
- `LAYERS`: the 10 layer keys: kick, hat, bass, acid, stab, lead, arp, pad, perc, fx.
- Pattern banks: `SCALES`, `BREAKS`, `STABS`, `PROGS`, `JAZZ`, `KCOMP`, `CHORDS`, `RHY`, `GROOVES`, `MOODS`.

**Track generation**
- Each track = style + seed (10000–99999). `rng = mulberry32(seed)`, so everything is deterministic per seed.
- `genPatterns(vary)` picks:
  - mood (`MOODS`) and role (`applyRole`: melody / chords / arp / acid / tool / atmos);
  - DNA (`genDNA`: drums, kit, groove, fills, chord type, voice, hookPlan…);
  - tempo, energy and tone per seed.
- `pickSeed` tries 14 candidate seeds and keeps the one that contrasts most with the last 3 tracks (`describe` / `contrast`). Lo-fi styles add contrast on kick, comping, progression and voice.
- Melody:
  - `genHook` (motif A, AA'AB over 4 bars) and `genHookB` (contrasting motif B);
  - `PLANS` and `planHook` choose a 16-bar phrase plan such as A, a, B, rest;
  - `hookForBlock` and `varyHook` make each repeat a little different;
  - club styles vary less than calm ones.
- `mutate(bar)`: within-track evolution every 8/16 bars (percussion, bass, breaks, chords, arp mode, phrase plans).

**Arrangement**
- `SECT` / `section`: club cycle is 64 bars (A0, B16, brk32, build40, drop48); calm cycle is 32 bars (main0, calmbrk24).
- `mixFor`: per-layer arrangement gain, plus "breathing" (`S.breath`; calm styles can rest the pad).
- `featBoost`: lifts the track's featured part:
  - arp ×4.5, stab ×2.5, lead ×2.5;
  - not applied to keys styles, Hard Acid, Chip, Gabber or Hardstyle;
  - Reading has its own values.

**Scheduler**
- `tick` runs in a Worker timer with 0.28 s lookahead and calls `scheduleStep(bar, step, t)` for 16th notes.
- `scheduleStep` handles:
  - phrase fills, the filter dip at the end of each 16 bars, delay throws;
  - `rideStep`: auto Tone/Energy, every quarter note.

**Voices**
- `kick hat clap perc bass acid stab rhodes hoover siren arp hookNote reese subroll crash …`
- `rhodes` is an FM electric piano for the lo-fi styles.
- `reese` is the sustained bass in Jungle, Liquid, UKG, Dubstep and Big Beat; it uses `p.bassLvl`.
- Phonk voices: `cowbell` (two squares at ratio 1.48 through a band-pass, on the `lead` layer, called from `hookNote` when `p.cow`), `bass808` (sine with a pitch click and glides, plus a hard-clipped copy shaped before the note envelope so notes decay, on `bass`; the scheduler plays one note on every kick, cut at the snare, with an optional pickup note; `genBass("808")` only sets pitch and glide per step), `trapHats` (8ths, extra 16ths, 1/32 rolls from `P.trap`), `phonkClap` (layered clap with a long reverb send; it also ducks the melodic bus). The cowbell (folded to MIDI 66–84, band-pass at 3× pitch) goes through a bit-crush shaper (`G.cowSh`); its delay send `G.cowD` sits after the layer toggle, the hats through a crunch shaper (`G.crSh`), the master gets parallel drive (`dist:.55`), a noise riser plays before every 8th bar. Phonk is in `FEATSKIP`: its cowbell level is set in `G.cowOut`, not by `featBoost`. `genRiff` writes the cowbell riff, `genTrap` the roll pattern. Phonk code paths draw extra random numbers only for Phonk, so the other styles are unchanged per seed.

**Audio graph (`initAudio`)**
- Per layer: `G.L[k]` (pre, metered) → `G.T[k]` (on/off toggle) → `G.A[k]` (arrangement × featBoost) → highpass → panner → buses.
- `G.M[k]` are K-weighted analysers on `G.L[k]` that feed the layer % meters.
- Master chain: sum → drive → DC blocker → tone lowpass (`G.tone`) → compressor → `agc` (auto loudness, target −11.5, per-style memory) → limiter → master → analyser → MediaStream/audio element.
- Media keys: Chrome gives no media session to an audio element fed by a MediaStream (it treats it like a call). `keepAlive` plays a looping 10 s silent WAV next to it; that element holds the session. Check it in `chrome://media-internals` → Audio Focus: the page must show as `Controllable`.
- `shaperCurve` uses an odd length (1025) so that 0 maps to 0. Keep it odd, otherwise you get a DC offset.

**Macros**
- `applyMacros` turns `S.tone` / `S.energy` / `S.tempo` into filter and level settings.
- `RIDE`, `genRide`, `rideVal`, `rideStep`: per-track automation keyframes over 4 cycles, eased between points. Tone can dip to max(0.12, base × 0.5).
- `setAuto(false)` gives manual control; moving a "Set by hand" slider also turns Auto off.

**UI and state**
- `selectPreset`, `loadVariation`, `nextTrack`, `prevTrack` (`S.hist` stack), `trackLoaded`:
  - stores `S.def`, `S.toneBase` / `S.enBase`;
  - rebuilds the ride;
  - adds the track to the per-style history.
- `syncUI`, `trackLabel()` → "Jungle #25468".
- The deck (`#expand`) opens on the first `start()`.

**Saved state**
- localStorage keys:
  - `techno.fav` (style hearts; CSS `order:-1` keeps them on top)
  - `techno.v1` (style, volume, layers)
  - `techno.consent` (GA consent)
- Style hearts are the only likes. Track likes and the track list were removed (v1.3, v1.4); old `techno.likes` / `techno.hist` data may still sit in visitors' localStorage, unused.

**Sharing**
- `trackHash` / `parseHash` / `applyLinkParams` use the form `#style-seed?bpm=&auto=0&tone=&energy=&off=a.b&v=GEN`.
- Bump `GEN` whenever a generator change makes old links sound different. Links with a lower `v` show a note.

**Analytics**
- `emit(name, detail)` dispatches a `wt:<name>` event and sends a gtag event.
- Events: play, style_select, next_track, favorite_style, share, tempo, auto_toggle, layer_toggle.
- `gaInit` runs only when `GA_ID` is a real ID, on https, not framed and not on claude.ai. Consent mode starts denied and a small bar asks once.

**Other**
- `setupMedia`: Media Session handlers. Next/previous change tracks; seekforward/seekbackward change styles. Artwork comes from `mediaArt`.
- Visualizers:
  - spectrum (`specBands`, `draw`);
  - Ambience (`AMB*`, canvas feedback);
  - MilkDrop (`MILK*`, butterchurn);
  - plus the car-stereo boot animation (`bootAnim`).

## Tools (`tools/`)

| Tool | What it does |
|---|---|
| `smoke.js` | jsdom run of all 37 styles (it fails if the count differs) plus next/prev and media handlers |
| `variety.js [index.html] N out.json` | fingerprints of N consecutive tracks per style (chords, comp, hook, bass, drum grids). Use it to check how different "next track" is |
| `build_harness.py index.html` → `out/t.html` | offline-render harness: seeded `Math.random`, `OfflineAudioContext`, clears localStorage |
| `render.mjs "style:nextCount[:off1~off2],..." seconds outdir` | renders mono WAVs in headless Chrome. `NOAGC=1` disables auto-leveling for stem measurements. Set `CHROME=` if Chrome is not in the default place |
| `build_stems_harness.py` + `stems.mjs` | 12-channel render with every layer tapped (K-weighted); writes per-second layer levels to JSON |
| `layers.py outdir` | summarizes stem JSONs into layer shares and flags |
| `metrics.py` | rms, crest, drone and movement metrics for a WAV |
| `ui.mjs` | drives the real page in headless Chrome: collapsed start, playing, meters, ride, share round-trip, mobile. Screenshots go to `tools/out/` |

Measuring tip: a layer's audible contribution is `rms(mix) - rms(mix without that layer)`. Featured parts should sit roughly 11–17 dB below the mix.

## History and decisions

- **v1.0**: first upload.
- **v1.1**:
  - lo-fi family (Lo-Fi, Chillhop, Late Night, Lounge, Sunday Morning);
  - more variety between lo-fi tracks;
  - clicking a style starts playback;
  - melodies develop (two motifs, phrase plans with rests);
  - Reading pad lowered, and calm styles let the pad breathe;
  - featured part lifted 8–11 dB in club styles (it was 18–28 dB under the mix);
  - reese bass 3–5 dB quieter with gaps;
  - DC fix.
- **v1.2**: feedback from Tim, a friend:
  - "Style #seed" track names;
  - player and controls above the style grid; the deck expands after the first play;
  - auto Tone/Energy rides (his idea: hold about 30 s, sweep low, hold, sweep high);
  - only Volume and Tempo ± stay as primary controls;
  - layer share % meters;
  - track likes, plus a playlist with "This style" / "Liked";
  - full share links with a version number;
  - keyboard shortcuts (N/P/L);
  - Google Analytics with consent.
- **v1.3**: removed the "This style" / "Liked" track list on the right (the style grid is full width now); media keys fixed with a looping silent audio element (`keepAlive`), checked in Chrome's Audio Focus.
- **v1.4**: "Copy link" is a share icon with a "Link copied" toast; track likes removed (button, L key, `like_track` event), style hearts stay; real GA4 ID `G-Y8246Z5X0W` set in `GA_ID`.
- **v1.5**: new style Phonk (37 styles): half-time beat with the snare on beat 3 (`BREAKS` 8-10), cowbell riff lead, distorted 808 bass with slides, trap hats with rolls, vinyl and tape; then tuned from a reference review (bit-crushed cowbell, layered reverb clap, sidechain pump, risers) and a stem/spectrogram review (808 on every kick and cut at the snare, notes that decay, brighter cowbell and top end, audible hats). `GEN` stays 2: the other styles render the same as in v1.4.

## Open items

- GA4: `GA_ID` is `G-Y8246Z5X0W` (web stream for the GitHub Pages site). Not yet checked: a visit in GA Realtime after the site is pushed. Do not use the GTM container `GTM-THJ9DQR6`; it is not wired in.
- Media keys: fixed in v1.3 for Chrome (session verified in `chrome://media-internals`). Not yet checked: a real key press by Pavlo or Tim, Safari, Firefox, and the claude.ai artifact (an iframe).
- Tim plans to share the app in his company's #music channel once these items land.
- Ideas not done yet:
  - ride intensity per style;
  - export a track as audio;
  - a "focus timer" mode;
  - Work Classical / Acoustic styles.
