const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function getThemeAPI() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  let themeObj = null;

  page.on('response', async (res) => {
    const url = res.url();
    if (url.includes('claude-amber-remix') || url.includes('/api/') || url.includes('/themes/')) {
      try {
        const text = await res.text();
        if (text.includes('claude-amber') || text.includes('c96240') || text.includes('c96442')) {
          console.log('MATCHED URL:', url);
          console.log('MATCHED CONTENT:', text.slice(0, 1000));
        }
      } catch (e) {}
    }
  });

  console.log('Navigating...');
  await page.goto('https://21st.dev/community/themes/editor?from=claude-amber-remix-1783094349600', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  // Let's also check window or React components in page
  const data = await page.evaluate(() => {
    // Look for any global variable with themes
    const found = [];
    for (let key of Object.keys(window)) {
      if (key.includes('theme') || key.includes('preset') || key.includes('CLAUDE') || key.includes('amber')) {
        found.push(key);
      }
    }
    // Also check script tags with JSON
    const scripts = Array.from(document.querySelectorAll('script')).map(s => s.textContent);
    const matchedScripts = scripts.filter(s => s && s.includes('claude-amber-remix'));

    return { found, matchedScripts: matchedScripts.map(s => s.slice(0, 2000)) };
  });

  console.log('Page eval data:', JSON.stringify(data, null, 2));

  await browser.close();
}

getThemeAPI().catch(console.error);
