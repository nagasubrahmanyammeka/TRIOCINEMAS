const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testCharts() {
  console.log('Launching Chrome to verify Analytics Charts...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  const outDir = 'C:\\Users\\Teja\\.gemini\\antigravity-ide\\brain\\ff2e4fce-6527-40d5-873b-dbe290c01dd1';

  // 1. Test Admin Portal Overview & Charts
  console.log('Navigating to Admin Portal (#admin)...');
  await page.goto('http://localhost:5173/#admin', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(outDir, 'admin_overview_charts.png'), fullPage: true });
  console.log('Saved admin_overview_charts.png');

  // 2. Click on Analytics Tab in Admin Portal
  console.log('Switching to Analytics tab in Admin Portal...');
  const analyticsButtons = await page.$$('button');
  for (const btn of analyticsButtons) {
    const text = await (await btn.getProperty('textContent')).jsonValue();
    if (text && text.toLowerCase().includes('analytics')) {
      await btn.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(outDir, 'admin_analytics_full.png'), fullPage: true });
  console.log('Saved admin_analytics_full.png');

  // 3. Test Theater Manager Portal (#theater-portal)
  console.log('Navigating to Theater Manager Portal (#theater-portal)...');
  await page.goto('http://localhost:5173/#theater-portal', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  // Click on Analytics & Revenue Charts tab in Theater Manager Portal
  console.log('Switching to Analytics & Revenue tab in Theater Manager...');
  const managerButtons = await page.$$('button');
  for (const btn of managerButtons) {
    const text = await (await btn.getProperty('textContent')).jsonValue();
    if (text && text.toLowerCase().includes('analytics')) {
      await btn.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(outDir, 'theater_manager_analytics_full.png'), fullPage: true });
  console.log('Saved theater_manager_analytics_full.png');

  // 4. Test Mobile Responsiveness (375x812)
  console.log('Checking mobile responsiveness at 375x812...');
  await page.setViewport({ width: 375, height: 812 });
  await page.screenshot({ path: path.join(outDir, 'theater_manager_analytics_mobile.png'), fullPage: true });
  console.log('Saved theater_manager_analytics_mobile.png');

  await browser.close();
  console.log('Verification script completed successfully!');
}

testCharts().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
