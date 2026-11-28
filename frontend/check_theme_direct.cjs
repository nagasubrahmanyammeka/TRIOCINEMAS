const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function checkThemeDirect() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  
  // Intercept all requests
  const networkUrls = [];
  page.on('request', req => {
    networkUrls.push(req.url());
  });

  console.log('Navigating to editor...');
  await page.goto('https://21st.dev/community/themes/editor?from=claude-amber-remix-1783094349600', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  console.log('Network URLs requested:');
  console.log(networkUrls.filter(u => !u.endsWith('.js') && !u.endsWith('.css') && !u.endsWith('.woff2')));

  // Check the sidebar input elements or buttons in page
  const sidebarValues = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input, button, [data-color]'));
    return inputs.map(el => ({
      tag: el.tagName,
      className: el.className,
      value: el.value,
      text: el.innerText,
      dataset: { ...el.dataset }
    })).filter(x => x.value || x.text);
  });

  console.log('Sidebar values count:', sidebarValues.length);
  console.log('First 30 sidebar values:', JSON.stringify(sidebarValues.slice(0, 30), null, 2));

  await browser.close();
}

checkThemeDirect().catch(console.error);
