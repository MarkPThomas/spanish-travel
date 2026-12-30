# Spanish v93 — picker/import/lyrics/nav/mesh batch (Dec 30, 2026)
- Two import modes: by file (mp3/wav/m4a/mp4/ogg/flac/aac) and bulk playlist (.m3u/.m3u8/.pls filtered picker + Show-all-files */* fallback, JS validation, browse-not-search guidance, accumulating leaf-folder matches, dedupe already-in-library).
- Bulk zero per-song interaction: title ID3→EXTINF→filename, genre TCON, lyrics embedded→LRCLIB synced→plain→none, syllable-weighted timing estimate, MyMemory EN translation cached on-device.
- Lyrics: compact 1rem/1.45, 52vh resizable-vertical window (persisted), auto-follow, scroll-away pauses, Play re-pins, edit-timing nudge ±0.5s persisted. Display controls above box; vocals/play/ball/scoring below; mic vs type scoring toggle; toggle pressed states.
- Song library group filter (All/Mine/Built-in/general genre/artist/playlist, counts); origin tag = genre or Mine·imported; manual lookup links moved to import, LRCLIB auto only.
- Two-tier sticky nav: Study / Play & explore / Home & profile.
- Mesh: topic selector + breadcrumb above Categories/Hierarchy/Words, Fit inside graph window, resizable graph, label collision skip + halo, hint text. Contrast: mesh-word/persona surface fix both themes.
- Grammar: double-tap window 500→900ms + dblclick fallback + selection feedback; unlock feedback moved under choices.
- Tests 277/277. Native bundle regenerated v93.
