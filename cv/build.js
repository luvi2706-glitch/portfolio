// Genera il CV in PDF dalla pagina cv/cv.html (serve un server locale sulla cartella del sito).
// Uso: python3 -m http.server 8765  &&  node cv/build.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://localhost:8765/cv/cv.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForSelector('body[data-ready]', { state: 'attached' });
  const OUT = process.env.OUT || 'assets/CV_Luca_Villa.pdf';
  // versione privata: telefono passato da variabile d'ambiente, mai salvato nel repo
  if (process.env.CV_PHONE) await p.evaluate((n) => { document.getElementById('phoneNum').textContent = n; document.getElementById('phone').hidden = false; }, process.env.CV_PHONE);
  await p.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await p.setViewportSize({ width: 794, height: 1123 });
  await p.screenshot({ path: process.env.SHOT || '/tmp/cv.png', fullPage: true });
  const over = await p.evaluate(() => { const pg = document.querySelector('.page'); return pg.scrollHeight - pg.clientHeight; });
  console.log('overflow px:', over);
  await b.close();
  // metadati PDF letti da ATS e motori di ricerca
  require('child_process').execFileSync('python3', ['-c', `
from pypdf import PdfReader, PdfWriter
r = PdfReader('${OUT}'); w = PdfWriter(); w.append(r)
w.add_metadata({'/Title': 'Luca Villa - Senior Art Director & GenAI Creative - Resume',
 '/Author': 'Luca Villa',
 '/Subject': 'Resume of Luca Villa, Creative Art Director and AI Creative Director, Senior Art Director at Sky Italia, Milan',
 '/Keywords': 'Senior Art Director, GenAI Creative, Creative Lead, Leadership, Artificial Intelligence, Master in Artificial Intelligence, Creative Art Director, AI Creative Director, Senior Art Director, Art Direction, Generative AI, AI Video Production, Hybrid Production, Advertising, Campaigns, Film, Social Media, Branding, Sky Italia, Publicis, Alkemy, Saatchi & Saatchi, Photoshop, Illustrator, InDesign, After Effects, Premiere Pro, Adobe XD, Milan'})
w.write('${OUT}')`]);
})();
