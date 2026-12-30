import { defineConfig } from 'vite';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig({
  publicDir: false,
  plugins: [{
    name: 'desktop-download',
    writeBundle() {
      const archive = resolve('kryptone-desktop.zip');
      if (existsSync(archive)) {
        mkdirSync(resolve('dist'), { recursive: true });
        copyFileSync(archive, resolve('dist/kryptone-desktop.zip'));
      }
    }
  }]
});
