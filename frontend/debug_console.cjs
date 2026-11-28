const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function checkConsole() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER LOG:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE EXCEPTION:', err.message, err.stack));

  console.log('Navigating to http://localhost:5174/#admin ...');
  await page.goto('http://localhost:5174/#admin', { waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 2000));
  
  const content = await page.content();
  console.log('Content length:', content.length);
  console.log('Title:', await page.title());

  await browser.close();
}

checkConsole().catch(console.error);
