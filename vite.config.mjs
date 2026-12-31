import { defineConfig } from 'vite';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const productionHost=process.env.KRYPTONE_SITE_URL || (process.env.VERCEL_ENV==='production' ? process.env.VERCEL_PROJECT_PRODUCTION_URL : '');
const origin=productionHost ? 'https://'+productionHost.replace(/^https?:\/\//,'').replace(/\/$/,'') : '';
const pages=['/','/about.html','/desktop-guide.html','/features.html'];

export default defineConfig({
  publicDir: false,
  build: {rollupOptions:{input:{workspace:resolve('index.html'),about:resolve('about.html'),windows:resolve('desktop-guide.html'),features:resolve('features.html')}}},
  plugins: [{
    name: 'desktop-download',
    writeBundle() {
      const archive = resolve('kryptone-desktop.zip');
      if (existsSync(archive)) {
        mkdirSync(resolve('dist'), { recursive: true });
        copyFileSync(archive, resolve('dist/kryptone-desktop.zip'));
      }
    }
  }, {
    name:'search-discovery',
    transformIndexHtml(html,ctx){
      if(!origin)return html;
      const path=ctx.path==='/index.html'?'/':pages.includes(ctx.path)?ctx.path:'/';
      const url=origin+path;
      return html.replace('</head>',`<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"></head>`);
    },
    generateBundle(){
      const robots='User-agent: *\n'+(process.env.VERCEL_ENV==='preview'?'Disallow: /\n':'Allow: /\n')+(origin?`Sitemap: ${origin}/sitemap.xml\n`:'');
      this.emitFile({type:'asset',fileName:'robots.txt',source:robots});
      if(origin)this.emitFile({type:'asset',fileName:'sitemap.xml',source:`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p=>`<url><loc>${origin}${p}</loc></url>`).join('')}</urlset>`});
    }
  }]
});
