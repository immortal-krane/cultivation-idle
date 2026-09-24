// Turns the captured frames into an animated cover for itch.io. itch accepts a GIF as the cover
// image, and a moving one stands out in a grid of still ones.
//
// Needs ffmpeg on PATH. If it is not there the still screenshots are still perfectly usable, so
// this fails soft rather than failing the run.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, rmSync } from 'node:fs';

const FRAMES = 'screenshots/frames';
const OUT = 'screenshots/cover-630x500.gif';

if (!existsSync(FRAMES) || readdirSync(FRAMES).length === 0) {
  console.log('make-gif: no frames captured, skipping.');
  process.exit(0);
}

try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
} catch {
  console.log('make-gif: ffmpeg is not on PATH, so the animated cover was skipped. The PNGs are unaffected.');
  process.exit(0);
}

rmSync(OUT, { force: true });

// One shared palette across every frame, or the gradients band badly.
const filter = 'fps=9,scale=630:500:flags=lanczos,split[a][b];[a]palettegen=max_colors=192[p];[b][p]paletteuse=dither=bayer:bayer_scale=3';
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-framerate', '9', '-i', `${FRAMES}/%03d.png`, '-filter_complex', filter, '-loop', '0', OUT], {
  stdio: 'inherit',
});

console.log(`make-gif: ${OUT} written. It is already 630x500, which is itch's cover size.`);
