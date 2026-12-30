# Spanish v92 — playlist-file import (Dec 30, 2026)
- Songs > Your own songs: import .m3u/.m3u8/.pls playlist first (Android audio picker is a flat list, no paths).
- parsePlaylist/matchPlaylist in songs.js: EXTINF/PLS title+artist, auto-match selected MP3s/folder by filename then artist+title then title; matched/unmatched reported, non-playlist files ignored.
- Guidance in-app: Internal storage → iSyncr → Playlists; Music folder for doubleTwist/iTunes; picker ☰ → Internal storage; My Files to find exact name.
- Playlist title/artist fill in when ID3 tags missing. Audio/lyrics on device only, nothing committed.
- Tests 276/276. Native bundle regenerated (mobile/src/pwaHtml.ts v92).
