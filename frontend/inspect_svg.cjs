const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/#theater-portal', { waitUntil: 'networkidle2' });
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const t = await (await b.getProperty('textContent')).jsonValue();
    if (t && t.toLowerCase().includes('analytics')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));
  const svgInfo = await page.evaluate(() => {
    const svgs = Array.from(document.querySelectorAll('svg')).filter(s => s.getAttribute('viewBox')?.includes('500'));
    return svgs.map(s => {
      const circles = Array.from(s.querySelectorAll('circle')).map(c => ({
        cx: c.getAttribute('cx'),
        cy: c.getAttribute('cy'),
        r: c.getAttribute('r'),
        fill: c.getAttribute('fill'),
        stroke: c.getAttribute('stroke'),
        rect: c.getBoundingClientRect()
      }));
      const paths = Array.from(s.querySelectorAll('path')).map(p => ({
        d: p.getAttribute('d'),
        rect: p.getBoundingClientRect()
      }));
      const texts = Array.from(s.querySelectorAll('text')).map(t => ({
        text: t.textContent,
        x: t.getAttribute('x'),
        y: t.getAttribute('y'),
        rect: t.getBoundingClientRect()
      }));
      return {
        viewBox: s.getAttribute('viewBox'),
        rect: s.getBoundingClientRect(),
        circles,
        paths,
        texts
      };
    });
  });
  console.log(JSON.stringify(svgInfo, null, 2));
  await browser.close();
})();
