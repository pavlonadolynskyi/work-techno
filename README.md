# Work Techno

Endless generative music for deep work. 36 styles, synthesized live in your browser with the Web Audio API. No ads, no account, no samples, never the same track twice.

## What it does

- **36 styles**, from Deep Focus, Reading and Lo-Fi to Deep House, Tech House, Hard Acid, Jungle, Synthwave, Chiptune and Gabber.
- **Every track is new.** Each one gets its own mood, lead element, key, scale, chords, melody, bassline, drum kit and groove, chosen to contrast with the tracks before it. Tracks are named after their style and number, like *Jungle #25468*.
- **Arranged like a real track.** 8- and 16-bar phrases with fills, breakdowns, builds and drops, melodies that develop with variations and rests, and a groove with human accents and timing.
- **Tone and energy ride on their own.** Each track has its own filter and energy moves, like a DJ working the mixer. Switch Auto off to set them by hand.
- **See what you hear.** Every layer shows its live share of the mix; turn layers on and off.
- **Likes and a track list.** Like single tracks, see the tracks you played in a style, or all your liked tracks across styles. Hearts on styles keep favorites at the top.
- **Shareable tracks.** The link holds the style, track number, tempo, tone, energy and muted layers, so the person you send it to hears the same thing.
- **Visualizers.** A spectrum display, an Ambience feedback visualizer, and MilkDrop presets via [butterchurn](https://github.com/jberg/butterchurn).
- **Keys.** Media keys work (play/pause, next, previous). On the keyboard: Space, N, P, L.
- **Privacy.** Likes and settings stay in your browser. Visits are counted with Google Analytics only if you agree.

## Run it

It is a single HTML file. Open `index.html` in a modern browser, or serve the folder with any static host.

## Development

`tools/` holds the test and analysis tools (not needed to run the app): a headless smoke test of all 36 styles (`node tools/smoke.js`, needs `npm i` in `tools/`), offline renders in headless Chrome, per-layer analysis and a UI check. See `CLAUDE.md` for the full map of the code.

## Credits

- MilkDrop visualizer: [butterchurn](https://github.com/jberg/butterchurn) and [butterchurn-presets](https://github.com/jberg/butterchurn-presets) (MIT), loaded from jsDelivr only when you turn MilkDrop on.
- Fonts: Unbounded and JetBrains Mono from Google Fonts.

## License

MIT, see [LICENSE](LICENSE).
