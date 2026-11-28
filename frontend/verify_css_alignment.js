import puppeteer from 'puppeteer-core';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function verifyAlignment() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  const viewports = [
    { name: 'Desktop (1440px)', width: 1440, height: 900 },
    { name: 'Tablet (768px)', width: 768, height: 1024 },
    { name: 'Mobile Large (430px)', width: 430, height: 932 },
    { name: 'Mobile Compact (375px)', width: 375, height: 667 }
  ];

  const results = {
    customer: {},
    admin: {},
    manager: {}
  };

  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });

    // Check Customer View
    const customerOverflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return {
        hasHorizontalOverflow: doc.scrollWidth > doc.clientWidth,
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        navbarHeight: document.querySelector('header')?.offsetHeight || 0,
        containerPadding: window.getComputedStyle(document.querySelector('.container') || document.body).paddingLeft
      };
    });
    results.customer[vp.name] = customerOverflow;

    // Check Manager Portal View
    await page.evaluate(() => {
      const managerLink = Array.from(document.querySelectorAll('span, button')).find(el => el.textContent.includes('Theater Operations') || el.textContent.includes('Manager'));
      if (managerLink) managerLink.click();
    });
    await new Promise(r => setTimeout(r, 600));

    const managerOverflow = await page.evaluate(() => {
      const doc = document.documentElement;
      const kpiCards = Array.from(document.querySelectorAll('.container > div')).length;
      const table = document.querySelector('table');
      return {
        hasHorizontalOverflow: doc.scrollWidth > doc.clientWidth,
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        tableWidth: table?.offsetWidth || 0,
        hasTableScrollWrapper: !!document.querySelector('div[style*="overflow-x: auto"], div[style*="overflowX: auto"]')
      };
    });
    results.manager[vp.name] = managerOverflow;

    // Check Admin Portal View
    await page.evaluate(() => {
      const adminLink = Array.from(document.querySelectorAll('span, button')).find(el => el.textContent.includes('Admin Hub') || el.textContent.includes('Admin'));
      if (adminLink) adminLink.click();
    });
    await new Promise(r => setTimeout(r, 600));

    const adminOverflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return {
        hasHorizontalOverflow: doc.scrollWidth > doc.clientWidth,
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        hasTabs: !!document.querySelector('button[style*="uppercase"]')
      };
    });
    results.admin[vp.name] = adminOverflow;
  }

  console.log(JSON.stringify(results, null, 2));
  await browser.close();
}

verifyAlignment().catch(console.error);
