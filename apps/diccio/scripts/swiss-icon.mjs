// Render the brand artwork at notification size with the same 28% diagonal as .ficha.ch.
import {chromium} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const logo=await readFile('public/marca/diccio-icono.svg','utf8');
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:192,height:192}});
 await page.setContent(`<style>
  body{margin:0;border-radius:22.5%;overflow:hidden}
  body>svg{width:192px;height:192px;display:block}
  .corner{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(135deg,#F4383F,#E5262D 15%,#C81E25 28%,transparent 28%)}
  .corner svg{position:absolute;left:10%;top:10%;width:17.9%;height:17.9%}
 </style>${logo}<div class="corner"><svg viewBox="0 0 24 24"><path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z" fill="#fff"/></svg></div>`);
 await page.screenshot({path:'public/marca/icon-ch-192.png',omitBackground:true});
}finally{await browser.close()}
