import puppeteer from 'puppeteer-core';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function measureContrast() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });

  const result = await page.evaluate(() => {
    function getRgbFromColor(colorStr) {
      const cvs = document.createElement('canvas');
      cvs.width = 1;
      cvs.height = 1;
      const ctx = cvs.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#000000';
      ctx.fillStyle = colorStr;
      ctx.fillRect(0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      return [data[0], data[1], data[2]];
    }

    function getLuminance([r, g, b]) {
      const a = [r, g, b].map(v => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }

    function getContrast(rgb1, rgb2) {
      const l1 = getLuminance(rgb1);
      const l2 = getLuminance(rgb2);
      const bright = Math.max(l1, l2);
      const dark = Math.min(l1, l2);
      return (bright + 0.05) / (dark + 0.05);
    }

    const rootStyle = window.getComputedStyle(document.documentElement);
    const bgToken = rootStyle.getPropertyValue('--background').trim();
    const fgToken = rootStyle.getPropertyValue('--foreground').trim();
    const mutedFgToken = rootStyle.getPropertyValue('--muted-foreground').trim();
    const primaryToken = rootStyle.getPropertyValue('--primary').trim();
    const primaryFgToken = rootStyle.getPropertyValue('--primary-foreground').trim();
    const cardToken = rootStyle.getPropertyValue('--card').trim();

    const bgRgb = getRgbFromColor(bgToken || 'oklch(0.1797 0.0043 308.1928)');
    const fgRgb = getRgbFromColor(fgToken || 'oklch(0.8109 0 0)');
    const mutedRgb = getRgbFromColor(mutedFgToken || 'oklch(0.6268 0 0)');
    const primaryRgb = getRgbFromColor(primaryToken || 'oklch(0.7214 0.1337 49.9802)');
    const primaryFgRgb = getRgbFromColor(primaryFgToken || 'oklch(0.1797 0.0043 308.1928)');
    const cardRgb = getRgbFromColor(cardToken || 'oklch(0.1822 0 0)');

    return {
      bgRgb,
      fgRgb,
      mutedRgb,
      primaryRgb,
      primaryFgRgb,
      cardRgb,
      contrastFgToBg: getContrast(fgRgb, bgRgb).toFixed(2),
      contrastFgToCard: getContrast(fgRgb, cardRgb).toFixed(2),
      contrastMutedToBg: getContrast(mutedRgb, bgRgb).toFixed(2),
      contrastMutedToCard: getContrast(mutedRgb, cardRgb).toFixed(2),
      contrastPrimaryToBg: getContrast(primaryRgb, bgRgb).toFixed(2),
      contrastPrimaryFgToPrimary: getContrast(primaryFgRgb, primaryRgb).toFixed(2)
    };
  });

  console.log(JSON.stringify(result, null, 2));
  await browser.close();
}

measureContrast().catch(console.error);
