import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SONGS, timedLines, songDuration, lineAtTime, positionAtTime,
  scoreKaraoke, karaokePoints, parseLyrics, applyTapSync, validSong,
  lyricLookupLinks, parseId3, parseLrc, lyricsToLines,
  lrclibUrl, parseLrclib, importedSong } from "../songs.js";
test("built-in songs are traditional/public-domain with translations", () => {
  assert.ok(SONGS.length >= 8);
  for (const s of SONGS) { assert.ok(validSong(s), s.id);
    assert.match(s.origin, /Traditional|public domain/i, s.id);
    assert.ok(s.lines.every(l => l.en && l.dur > 0), s.id); }
});
test("timing: line/word position for bouncing ball", () => {
  const s = SONGS[0]; const ls = timedLines(s);
  assert.equal(ls[0].start, 0); assert.equal(ls[1].start, ls[0].dur);
  assert.equal(songDuration(s), ls[ls.length-1].end);
  assert.equal(lineAtTime(s, 0), 0); assert.equal(lineAtTime(s, ls[1].start + .1), 1);
  assert.deepEqual(positionAtTime(s, 0), { line: 0, word: 0, done: false });
  assert.equal(positionAtTime(s, 9999).done, true);
  const mid = positionAtTime(s, ls[0].start + ls[0].dur * .9);
  assert.ok(mid.word > 0);
});
test("karaoke scoring: recall, missed words, no-vocal bonus", () => {
  const s = SONGS[1];
  const full = s.lines.map(l => l.es).join(" ");
  assert.equal(scoreKaraoke(s, full).score, 1);
  const half = scoreKaraoke(s, s.lines[0].es);
  assert.ok(half.score > 0 && half.score < 0.6 && half.missed.length > 0);
  assert.equal(scoreKaraoke(s, "").score, 0);
  assert.ok(karaokePoints(s, 1, { vocals: false }) > karaokePoints(s, 1, { vocals: true }));
});
test("own song: parse lyrics + tap-sync timings", () => {
  const parsed = parseLyrics("Primera línea\n\nSegunda línea\nTercera", "Mine");
  assert.equal(parsed.lines.length, 3); assert.ok(validSong(parsed));
  const synced = applyTapSync(parsed, [2, 6.5]);
  assert.equal(synced.lines[0].start, 2); assert.equal(synced.lines[0].dur, 4.5);
  assert.equal(synced.lines[2].start, 10.5);
  assert.equal(lineAtTime(synced, 7), 1);
});
test("lyric lookup links out to Genius/Musixmatch/Letras", () => {
  const links = lyricLookupLinks("Cielito lindo");
  assert.deepEqual(links.map(l => l.site), ["Genius", "Musixmatch", "Letras"]);
  assert.match(links[0].url, /^https:\/\/genius\.com\/search\?q=Cielito%20lindo$/);
  assert.match(links[1].url, /musixmatch\.com\/search\/Cielito%20lindo$/);
  assert.match(links[2].url, /letras\.com\/\?q=Cielito%20lindo$/);
  assert.deepEqual(lyricLookupLinks(""), []);
});
test("songs UI wiring v91", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const id of ["view-songs","song-select","song-vocals","song-novocals",
    "song-highlight","song-hide","song-lyrics","btn-song-play","btn-song-mic",
    "custom-song-audio","custom-song-lyrics","btn-song-tap","song-lookup"])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /v93</); assert.match(sw, /spanish-app-v93/);
  assert.match(sw, /"songs\.js"/);
  assert.match(app, /scoreKaraoke/); assert.match(app, /lyricLookupLinks/);
  assert.match(app, /awardStudy\(\{points:pts/);
});

test("imported MP3: ID3v2.3 title/artist/USLT + ID3v1 fallback", () => {
  const frame=(id,payload)=>{const b=new Uint8Array(10+payload.length);
    b.set([...id].map(c=>c.charCodeAt(0))); b[7]=payload.length; b.set(payload,10); return b;};
  const text=(t)=>new Uint8Array([3,...new TextEncoder().encode(t)]);
  const uslt=new Uint8Array([3,101,110,103,0,...new TextEncoder().encode("Primera línea\nSegunda")]);
  const frames=[frame("TIT2",text("Mi canción")),frame("TPE1",text("La Artista")),frame("USLT",uslt)];
  const size=frames.reduce((a,f)=>a+f.length,0);
  const head=new Uint8Array(10+size);
  head.set([0x49,0x44,0x33,3,0,0,(size>>21)&0x7f,(size>>14)&0x7f,(size>>7)&0x7f,size&0x7f]);
  let p=10; for(const f of frames){head.set(f,p);p+=f.length;}
  const tags=parseId3(head);
  assert.equal(tags.title,"Mi canción"); assert.equal(tags.artist,"La Artista");
  assert.match(tags.lyrics,/Primera línea/);
  const tail=new Uint8Array(128); tail.set([0x54,0x41,0x47]);
  tail.set(new TextEncoder().encode("Vieja"),3); tail.set(new TextEncoder().encode("Grupo"),33);
  const v1=parseId3(new Uint8Array(0),tail);
  assert.equal(v1.title,"Vieja"); assert.equal(v1.artist,"Grupo");
  assert.deepEqual(parseId3(new Uint8Array([1,2,3])),{title:"",artist:"",lyrics:"",genre:""});
});
test("imported MP3: LRC synced lyrics + plain fallback", () => {
  const lines=parseLrc("[00:05.50]Primera\n[00:09]Segunda\n[ti:x]\n");
  assert.equal(lines.length,2); assert.equal(lines[0].start,5.5);
  assert.equal(lines[0].dur,3.5); assert.equal(lineAtTime({lines},6),0);
  assert.equal(parseLrc("sin marcas"),null);
  assert.equal(lyricsToLines("Uno\nDos").length,2);
});
test("imported MP3: LRCLIB url/parse, synced wins, local-only record", () => {
  assert.match(lrclibUrl("Mi canción","La Artista"),/lrclib\.net\/api\/get\?track_name=Mi/);
  assert.equal(lrclibUrl(""),"");
  const synced=parseLrclib({plainLyrics:"Uno",syncedLyrics:"[00:01]Uno\n[00:04]Dos"});
  assert.equal(synced.synced,true); assert.equal(synced.lines[1].start,4);
  assert.equal(parseLrclib({plainLyrics:"Uno\nDos"}).lines.length,2);
  assert.equal(parseLrclib(null),null); assert.equal(parseLrclib({}),null);
  const rec=importedSong({fileName:"mi_cancion.mp3",lyricsText:""});
  assert.equal(rec.title,"mi cancion"); assert.equal(rec.imported,true);
  assert.deepEqual(rec.lines,[]); assert.equal(rec.lyricsSource,"none");
});
test("imported MP3 UI wiring v91: multi import, IndexedDB, offline", () => {
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
  for(const id of ["custom-song-artist","song-import-status",
    "btn-song-find-lyrics","btn-song-delete-imported"])
    assert.match(html,new RegExp(`id="${id}"`));
  assert.match(html,/id="custom-song-audio"[^>]*multiple/);
  assert.match(app,/indexedDB\.open\("spanish-songs-db"/);
  assert.match(app,/importAudioFiles/); assert.match(app,/parseId3/);
  assert.match(app,/fetchLyricsOnline/);
});
test("playlist import v93: m3u/pls parse + auto-match", async () => {
  const { parsePlaylist, matchPlaylist, playlistKey } =
    await import("../songs.js");
  const m3u = parsePlaylist(
    "#EXTM3U\n#EXTINF:213,Manu Chao - Clandestino\n" +
    "../Music/Manu Chao/01 Clandestino.mp3\n" +
    "#EXTINF:-1,Juanes - A Dios le pido\nMusic/a-dios-le-pido.mp3\n" +
    "#EXTINF:180,Solo Título\nmissing.mp3\n", "Español.m3u8");
  assert.equal(m3u.length, 3);
  assert.deepEqual([m3u[0].artist, m3u[0].title, m3u[0].duration],
    ["Manu Chao", "Clandestino", 213]);
  assert.equal(m3u[1].fileName, "a-dios-le-pido.mp3");
  const pls = parsePlaylist(
    "[playlist]\nNumberOfEntries=1\nFile1=C:\\Music\\x.mp3\n" +
    "Title1=Artista - Canción\nLength1=200\n", "lista.pls");
  assert.deepEqual([pls[0].artist, pls[0].title, pls[0].fileName],
    ["Artista", "Canción", "x.mp3"]);
  assert.deepEqual(parsePlaylist("#EXTM3U\n# nothing here", "x.m3u"), []);
  assert.equal(playlistKey("01 - Clandestino.MP3"), "clandestino");
  const files = [{ name: "Clandestino.mp3" },
    { name: "Juanes - A Dios Le Pido.mp3" }, { name: "unrelated.mp3" }];
  const r = matchPlaylist(m3u, files);
  assert.equal(r.matched.length, 2);
  assert.equal(r.matched[0].file.name, "Clandestino.mp3");
  assert.deepEqual(r.unmatchedTracks.map((t) => t.title), ["Solo Título"]);
  assert.deepEqual(r.unmatchedFiles.map((f) => f.name), ["unrelated.mp3"]);
});
test("playlist import UI wiring v93: picker, guidance, match flow", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  for (const id of ["custom-song-playlist", "song-playlist-tracks",
    "song-playlist-status", "custom-song-playlist-audio",
    "custom-song-playlist-folder"])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /id="custom-song-playlist"[^>]*accept="\.m3u/);
  assert.match(html, /id="custom-song-playlist-all"[^>]*accept="\*\/\*"/);
  assert.match(html, /song-group/); assert.match(html, /song-edit-timing/);
  assert.match(html, /Don't use picker search/);
  assert.match(html, /matches accumulate/);
  assert.match(app, /matchedIdx/);
  assert.match(app, /isn't a playlist file/);
  assert.match(html, /iSyncr → Playlists/);
  assert.match(html, /My Files/);
  assert.match(html, /id="app-version">v93</);
  assert.match(app, /parsePlaylist/); assert.match(app, /matchPlaylist/);
  assert.match(app, /pendingPlaylist/);
});

test("v93 timing estimate, translation parse, song groups", async () => {
  const { estimateTiming, parseTranslation, songGroup, songGroups, songInGroup } =
    await import("../songs.js");
  const lines = estimateTiming([{es:"uno dos tres"},{es:"cuatro"}], 100);
  assert.ok(lines[0].start > 0 && lines[1].start > lines[0].start);
  assert.equal(parseTranslation({responseData:{translatedText:"hello"}}), "hello");
  assert.equal(songGroup({genre:"Traditional Mexican Folk"}), "traditional");
  assert.equal(songGroup({custom:true}), "mine · imported");
  const gs = songGroups([{custom:true,artist:"A",playlist:"4+ Latin"},{origin:"Traditional children's song"}]);
  assert.ok(gs.some(g=>g.name==="Playlist · 4+ Latin"&&g.count===1));
  assert.ok(songInGroup({custom:true,playlist:"4+ Latin"}, "Playlist · 4+ Latin"));
});
