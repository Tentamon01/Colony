// Takes the songs the game renders (raw stereo floats) and writes them as OGG under soundtrack/.
// Run `node tools/soundtrack-receiver.mjs`; src/game/soundtrack/export.ts sends to it. Needs ffmpeg.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { fileURLToPath } from 'node:url';

const root = process.env.SOUNDTRACK_DIR ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'soundtrack');
const origin = process.env.GAME_ORIGIN ?? 'http://localhost:5187';
const safe = /^[\w ()'-]+$/;

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', origin);
  const url = new URL(req.url, 'http://x');
  const folder = url.searchParams.get('folder') ?? '', name = url.searchParams.get('name') ?? '';
  // Only the game's own page may write, and only plain names inside the folder.
  if (req.method !== 'POST' || req.headers.origin !== origin || !safe.test(folder) || !safe.test(name)) { res.statusCode = 400; return res.end(); }
  const dir = path.join(root, folder);
  fs.mkdirSync(dir, { recursive: true });
  const partial = path.join(dir, `${name}.part`);
  const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', '6', '-f', 'ogg', partial], { stdio: ['pipe', 'inherit', 'inherit'] });
  // An upload cut off half way must not pass for a whole song.
  let whole = false;
  pipeline(req, ffmpeg.stdin, (error) => { if (error) ffmpeg.kill(); else whole = true; });
  ffmpeg.on('close', (code) => {
    const good = code === 0 && whole && req.complete;
    // A player holding the old file open must not bring the receiver down.
    let saved = good;
    try { if (good) fs.renameSync(partial, path.join(dir, `${name}.ogg`)); else fs.rmSync(partial, { force: true }); } catch (error) { saved = false; console.error(`${name}: ${error.message}`); }
    res.statusCode = saved ? 200 : 500;
    res.end();
  });
}).listen(5198, '127.0.0.1', () => console.log(`writing to ${path.resolve(root)}`));
