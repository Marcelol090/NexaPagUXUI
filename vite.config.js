import { defineConfig } from 'vite';
import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

// These URLs are interpolated inside v2.html's JS templates, so Vite
// does not emit the originals as dependencies of the HTML entry.
const carouselFiles = ['sun', 'moon', 'forest'].flatMap(theme =>
  ['poster.webp', 'motion.webm', 'motion.mp4'].map(ext => `nexapag-carousel-${theme}-${ext}`));
const carouselAssets = {
  name: 'nexapag-carousel-assets',
  apply: 'build',
  async writeBundle(output) {
    const target = resolve(output.dir, 'assets');
    await mkdir(target, { recursive: true });
    await Promise.all(carouselFiles.map(file =>
      copyFile(new URL(`./assets/${file}`, import.meta.url), resolve(target, file))));
  }
};

export default defineConfig({
  base: './',
  plugins: [carouselAssets],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      input:{main:resolve(process.cwd(),'index.html'),materials:resolve(process.cwd(),'materials.html'),lab:resolve(process.cwd(),'lab.html'),v2:resolve(process.cwd(),'v2.html')}
    }
  },
  server: { port: 5173 }
});
