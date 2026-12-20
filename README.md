https://sarfraj009.github.io/CodeAlpha_Music-Player-using-JavaScript/





# PulseDeck — Music Player (CodeAlpha · Task 4)

A modern, responsive **JavaScript Music Player** built with **semantic HTML5**, **CSS3**, and **vanilla JavaScript** — zero build step, works offline out of the box with built-in stereo synthesized tracks, and also lets you drag & drop your own local audio files.

## Features

- **Core Audio Controls:** Play, Pause, Next, and smart Previous (restarts track if > 3s played, otherwise goes to previous track) powered by the native HTML5 `<audio>` element.
- **Song Metadata:** Displays song title, artist, genre, track index, custom SVG album artwork with spinning vinyl disc animation, current timestamp, and total duration.
- **Interactive Progress Bar & Volume Control:** Smooth scrubbing/seeking slider with live timestamps, mute/unmute toggle with dynamic volume icon, and `localStorage`-persisted volume.
- **Bonus — Playlist & Autoplay:**
  - Interactive queue with live equalizer indicator, search filter (title / artist / genre), and **All / Favorites / YouTube** tabs.
  - **Autoplay switch** (ON by default) that automatically advances to the next track when a song finishes.
  - **Shuffle**, **Repeat** (`Off` / `All` / `One`), and **Playback Speed** (`0.75×` – `2×`).
  - **Add Local Audio & Royalty-Free Sources:** Click **Add Audio** or drag & drop `.mp3`, `.wav`, `.ogg`, `.m4a` files straight into the playlist, with quick links to free royalty-free MP3 libraries (Pixabay Music, Mixkit, Free Music Archive).
  - **Official YouTube Tab:** Curated official Bollywood YouTube embeds (streamed via `youtube-nocookie.com`) plus a form to paste and save any YouTube URL or video ID.
- **Live Audio Visualizer:** Real-time frequency bars driven by the Web Audio `AnalyserNode`.
- **Dark / Light Theme:** Persisted theme toggle with dynamic per-track ambient accent glow.
- **Accessibility & Shortcuts:** Keyboard shortcuts modal (`?` button), `role="toolbar"` roving keyboard focus, ARIA labels, live region announcements, Media Session API support, and `prefers-reduced-motion` respect.

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `N` / `P` | Next / Previous track |
| `→` / `←` | Seek forward / back 5 seconds |
| `↑` / `↓` | Volume up / down 5% |
| `M` | Mute / Unmute |
| `S` | Toggle Shuffle |
| `R` | Cycle Repeat (`off` / `all` / `one`) |
| `F` | Toggle Favorite |

## Built-in Offline Tracks

All 11 built-in tracks are synthesized client-side into stereo PCM WAV blobs loaded into `<audio>`, so there are zero external MP3 dependencies or broken links:
1. **Midnight Velvet** — Nayan Rao (Lo-Fi Chill)
2. **Monsoon Rooftop** — Aarav & Tara (Ambient Acoustic)
3. **Neon Highway** — Kabir Sen (Synthwave)
4. **Golden Hour Drift** — Meera Joshi (Sunset Jazz)
5. **Coastal Breeze** — Dev Malhotra (Tropical Chill)
6. **Starlit Piano** — Ananya Verma (Neoclassical)
7. **Raag Horizon** — Rohan Kulkarni (Indo-Ambient)
8. **Chai & Vinyl** — Kavya Nair (Desi Lo-Fi)
9. **Banaras Dusk** — Siddharth Bose (Classical Chill)
10. **Jaipur Sunset** — Isha Rathore (Acoustic Folk)
11. **Midnight Mumbai** — Vikram Desai (Electro Synth)

## Run Locally

Open [index.html](index.html) directly in any modern browser, or serve it with a static server (e.g. VS Code Live Server or `npx serve`).
