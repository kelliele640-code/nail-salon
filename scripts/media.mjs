#!/usr/bin/env node
/*
  Turns original photos/videos into web-ready files for the site.

  Usage:  node scripts/media.mjs <folder-with-originals>

  Name each original by its shot code from the "Shot list" sheet, e.g. H1.jpg, G01.jpeg, T1-linh.jpg, H2.mp4.
  The code is the part before the first "-" or ".". Unknown codes are skipped.

  Writes:
    public/media/<code>-<hash>-<width>.webp   (photos, 3 widths, EXIF stripped)
    public/media/<code>-<hash>.mp4 + poster   (videos, H.264, no sound)
    lib/media-manifest.json                   (sizes and file names the pages read)

  Needs ImageMagick ("magick" or "convert") and ffmpeg on your PATH.
  Re-running with a new original for the same code replaces the old files.
*/
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "public", "media");
const MANIFEST = path.join(ROOT, "lib", "media-manifest.json");
const WIDTHS = [480, 960, 1600];
const CODES = /^(H[1-5]|G(0[1-9]|1[0-6])|T[1-4]|A[12]|J[1-3]|B[12])$/i;

const src = process.argv[2];
if (!src || !existsSync(src)) { console.error("Usage: node scripts/media.mjs <folder-with-originals>"); process.exit(1); }

const which = (cmd) => { try { execFileSync(cmd, ["-version"], { stdio: "ignore" }); return true; } catch { return false; } };
const IM = which("magick") ? "magick" : which("convert") ? "convert" : null;
const IDENTIFY = IM === "magick" ? ["magick", "identify"] : ["identify"];
if (!IM) { console.error("ImageMagick not found."); process.exit(1); }

mkdirSync(OUT, { recursive: true });
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"] }).toString();
const dropOld = (code) => readdirSync(OUT).filter((f) => f.startsWith(code + "-")).forEach((f) => rmSync(path.join(OUT, f)));

for (const file of readdirSync(src).sort()) {
  const code = file.split(/[-.]/)[0].toUpperCase();
  if (!CODES.test(code)) { console.log("skip", file); continue; }
  const input = path.join(src, file);
  const hash = createHash("sha256").update(readFileSync(input)).digest("hex").slice(0, 8);
  const isVideo = /\.(mp4|mov|m4v|webm)$/i.test(file);
  dropOld(code);

  if (isVideo) {
    const base = `${code}-${hash}`;
    // 1280px wide, 15 s max, no audio, small file, starts playing before fully downloaded.
    run("ffmpeg", ["-y", "-i", input, "-t", "15", "-an", "-vf", "scale='min(1280,iw)':-2,fps=30", "-c:v", "libx264",
      "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(OUT, base + ".mp4")]);
    run("ffmpeg", ["-y", "-i", input, "-frames:v", "1", "-vf", "scale='min(1600,iw)':-2", path.join(OUT, base + "-poster.jpg")]);
    run(IM, [path.join(OUT, base + "-poster.jpg"), "-strip", "-quality", "78", path.join(OUT, base + "-poster.webp")]);
    rmSync(path.join(OUT, base + "-poster.jpg"));
    manifest[code] = { kind: "video", src: `/media/${base}.mp4`, poster: `/media/${base}-poster.webp` };
  } else {
    // Apply phone rotation first, then read the real size.
    const tmp = path.join(OUT, `.${code}.png`);
    run(IM, [input + "[0]", "-auto-orient", "-colorspace", "sRGB", tmp]);
    const [w, h] = run(IDENTIFY[0], [...IDENTIFY.slice(1), "-format", "%w %h", tmp]).trim().split(" ").map(Number);
    const widths = [...new Set(WIDTHS.map((x) => Math.min(x, w)))];
    for (const width of widths) {
      run(IM, [tmp, "-strip", "-resize", `${width}x`, "-quality", "78", "-define", "webp:method=6", path.join(OUT, `${code}-${hash}-${width}.webp`)]);
    }
    rmSync(tmp);
    manifest[code] = { kind: "photo", w, h, base: `/media/${code}-${hash}`, widths };
  }
  console.log("ok", code, "←", file);
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
console.log("Wrote", path.relative(ROOT, MANIFEST));
