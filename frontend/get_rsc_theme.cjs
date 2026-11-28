const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function parseRSC() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('https://21st.dev/community/themes/editor?from=claude-amber-remix-1783094349600', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  const result = await page.evaluate(() => {
    let allText = '';
    if (window.__next_f) {
      window.__next_f.forEach(item => {
        if (Array.isArray(item) && typeof item[1] === 'string') {
          allText += item[1];
        }
      });
    }

    // Look for claude-amber-remix in allText
    const idx = allText.indexOf('claude-amber-remix');
    let chunk = '';
    if (idx !== -1) {
      chunk = allText.slice(Math.max(0, idx - 200), idx + 2500);
    }

    // Also look for color definitions or theme objects
    // Check if there is an active theme object in React fiber or DOM
    const editor = document.querySelector('main');
    
    return {
      hasMatch: idx !== -1,
      chunk
    };
  });

  console.log('Result match:', result.hasMatch);
  console.log('Chunk:\n', result.chunk);

  await browser.close();
}

parseRSC().catch(console.error);
