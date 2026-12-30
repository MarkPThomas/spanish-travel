# Spanish v91 — local MP3 import (Dec 30, 2026)
- Batch import (multi-select + folder) in Songs > Your own songs.
- ID3v2.3/2.4 TIT2/TPE1/USLT + ID3v1 fallback (songs.js parseId3).
- Lyrics: embedded -> LRCLIB online lookup (synced LRC preferred) -> paste/edit + tap-sync. No sung-audio transcription (unreliable; future backend/Whisper).
- Audio+lyrics in IndexedDB spanish-songs-db; persistent-storage requested; plays offline/airplane. Per-song status list: audio stored, lyrics embedded/found/missing.
- Delete imported, edit title/artist/lyrics, storage MB shown. No audio/lyrics committed to repo; stored on device only.
- Tests 274/274. Native bundle regenerated (mobile/src/pwaHtml.ts v91); EAS build via workflow_dispatch.
