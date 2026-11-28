const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function extractTheme() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  console.log('Navigating to 21st.dev editor...');
  await page.goto('https://21st.dev/community/themes/editor?from=claude-amber-remix-1783094349600', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  // Extract from window or DOM
  const themeData = await page.evaluate(() => {
    // Check Next.js data or Zustand store or DOM styles
    const result = {};
    if (window.__NEXT_DATA__) {
      result.nextData = window.__NEXT_DATA__.props;
    }
    
    // Check all style tags or CSS variables on root / preview
    const rootStyles = {};
    const rootEl = document.querySelector(':root') || document.body;
    const computed = window.getComputedStyle(rootEl);
    for (let i = 0; i < computed.length; i++) {
      const prop = computed[i];
      if (prop.startsWith('--')) {
        rootStyles[prop] = computed.getPropertyValue(prop).trim();
      }
    }
    result.rootStyles = rootStyles;

    // Also look for theme preview container
    const previewEl = document.querySelector('[class*="preview"], [class*="dashboard"], main');
    if (previewEl) {
      const pStyles = {};
      const pComp = window.getComputedStyle(previewEl);
      for (let i = 0; i < pComp.length; i++) {
        const prop = pComp[i];
        if (prop.startsWith('--')) {
          pStyles[prop] = pComp.getPropertyValue(prop).trim();
        }
      }
      result.previewStyles = pStyles;
    }

    // Look for preset list or local storage
    result.localStorage = { ...localStorage };

    return result;
  });

  console.log('Theme extracted:');
  console.log(JSON.stringify(themeData, null, 2));

  await browser.close();
}

extractTheme().catch(console.error);
