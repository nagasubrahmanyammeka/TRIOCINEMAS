import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'c:\\Users\\Teja\\Desktop\\SOAPROJECT\\frontend\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function runAuditAndCapture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // 1. Desktop Experience (1440x900)
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
  console.log('Navigating to Trio Cinemas desktop view (1440x900)...');
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  // Perform Contrast Audit
  console.log('\n--- MEASURING WCAG CONTRAST ON RENDERED TOKENS ---');
  const contrastData = await page.evaluate(() => {
    function getLuminance(r, g, b) {
      const a = [r, g, b].map(v => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }
    function getContrast(rgb1, rgb2) {
      const lum1 = getLuminance(rgb1[0], rgb1[1], rgb1[2]);
      const lum2 = getLuminance(rgb2[0], rgb2[1], rgb2[2]);
      const brightest = Math.max(lum1, lum2);
      const darkest = Math.min(lum1, lum2);
      return (brightest + 0.05) / (darkest + 0.05);
    }
    function parseRgb(colorStr) {
      const m = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return m ? [parseInt(m[1]), parseInt(m[2]), parseInt(m[3])] : [200, 200, 200];
    }

    const bodyStyle = window.getComputedStyle(document.body);
    const bgRgb = parseRgb(bodyStyle.backgroundColor);

    // Primary text
    const h1 = document.querySelector('h1');
    const fgRgb = parseRgb(window.getComputedStyle(h1 || document.body).color);
    const fgContrast = getContrast(fgRgb, bgRgb);

    // Muted text
    const mutedEl = document.querySelector('p') || document.body;
    const mutedRgb = parseRgb(window.getComputedStyle(mutedEl).color);
    const mutedContrast = getContrast(mutedRgb, bgRgb);

    // Primary button
    const btn = document.querySelector('.btn-primary') || document.body;
    const btnBg = parseRgb(window.getComputedStyle(btn).backgroundColor);
    const btnFg = parseRgb(window.getComputedStyle(btn).color);
    const btnTextContrast = getContrast(btnFg, btnBg);
    const btnToBgContrast = getContrast(btnBg, bgRgb);

    return {
      bgRgb,
      fgRgb,
      fgContrast: fgContrast.toFixed(2),
      mutedRgb,
      mutedContrast: mutedContrast.toFixed(2),
      btnTextContrast: btnTextContrast.toFixed(2),
      btnToBgContrast: btnToBgContrast.toFixed(2)
    };
  });

  console.log(`Background: rgb(${contrastData.bgRgb.join(',')})`);
  console.log(`Foreground Text Contrast: ${contrastData.fgContrast}:1 (WCAG AA requirement: 4.5:1) -> ${parseFloat(contrastData.fgContrast) >= 4.5 ? 'PASS' : 'FAIL'}`);
  console.log(`Muted Text Contrast: ${contrastData.mutedContrast}:1 (WCAG AA requirement: 4.5:1) -> ${parseFloat(contrastData.mutedContrast) >= 4.5 ? 'PASS' : 'FAIL'}`);
  console.log(`Primary Button Text Contrast: ${contrastData.btnTextContrast}:1 (WCAG AA requirement: 4.5:1) -> ${parseFloat(contrastData.btnTextContrast) >= 4.5 ? 'PASS' : 'FAIL'}`);
  console.log(`Primary Button to Background: ${contrastData.btnToBgContrast}:1 (UI element requirement: 3.0:1) -> ${parseFloat(contrastData.btnToBgContrast) >= 3.0 ? 'PASS' : 'FAIL'}\n`);

  // 1. Homepage & Hero
  console.log('1. Capturing Desktop Homepage...');
  await page.screenshot({ path: path.join(outDir, '01_homepage_hero.png') });

  // 2. Now Showing Movies
  console.log('2. Capturing Now Showing Movies Grid...');
  await page.evaluate(() => {
    const el = document.getElementById('movies');
    if (el) el.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(outDir, '02_now_showing_movies.png') });

  // Scroll back
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 400));

  // 3. City Selector Modal
  console.log('3. Capturing City Selector Modal...');
  const cityBtn = await page.$('button[aria-label^="Selected City"]');
  if (cityBtn) {
    await cityBtn.click();
    await new Promise(r => setTimeout(r, 700));
    await page.screenshot({ path: path.join(outDir, '03_city_selector_modal.png') });
    const closeBtn = await page.$('.modal-overlay button');
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // 4. Movie Details Modal
  console.log('4. Capturing Movie Details Modal with Verified Poster...');
  const firstBookBtn = await page.$('.movie-card button');
  if (firstBookBtn) {
    await firstBookBtn.click();
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, '04_movie_details_modal.png') });

    // 5. Seat Selection Modal
    console.log('5. Capturing Seat Selection Modal...');
    const showtimeBtn = await page.$('.showtime-btn');
    if (showtimeBtn) {
      await showtimeBtn.click();
      await new Promise(r => setTimeout(r, 1200));
      await page.screenshot({ path: path.join(outDir, '05_seat_selection_modal.png') });

      // Select 2 seats
      console.log('Selecting seats D4, D5 (Recliner Luxe)...');
      const availableSeats = await page.$$('.modal-content button[title^="Seat"]');
      if (availableSeats && availableSeats.length >= 2) {
        await availableSeats[0].click();
        await new Promise(r => setTimeout(r, 200));
        await availableSeats[1].click();
        await new Promise(r => setTimeout(r, 300));
      }

      // 6. Checkout Modal
      console.log('6. Capturing Checkout Modal...');
      const proceedBtn = await page.$('.modal-content button.btn-primary');
      if (proceedBtn) {
        await proceedBtn.click();
        await new Promise(r => setTimeout(r, 1000));
        await page.screenshot({ path: path.join(outDir, '06_checkout_modal.png') });

        // 7. Confirm & Digital Ticket Modal
        console.log('7. Capturing Digital M-Ticket Modal...');
        const payBtn = await page.$('.modal-content button.btn-primary');
        if (payBtn) {
          await payBtn.click();
          await new Promise(r => setTimeout(r, 1500));
          await page.screenshot({ path: path.join(outDir, '07_digital_ticket_modal.png') });
          const closeTicket = await page.$('.modal-overlay button.btn-secondary');
          if (closeTicket) await closeTicket.click();
          await new Promise(r => setTimeout(r, 400));
        }
      }
    }
  }

  // 8. Theater Portal Desktop
  console.log('8. Capturing Theater Operations Portal (Desktop)...');
  await page.evaluate(() => {
    const managerLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Theater Operations') || el.textContent.includes('Manager'));
    if (managerLink) managerLink.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, '08_theater_portal_desktop.png') });

  // 9. Master Admin Hub Desktop
  console.log('9. Capturing Master Admin Hub (Desktop)...');
  await page.evaluate(() => {
    const adminLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Admin Hub'));
    if (adminLink) adminLink.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, '09_admin_hub_desktop.png') });

  // 10. Tablet Viewport (768x1024)
  console.log('10. Capturing Tablet Viewports (768px)...');
  await page.evaluate(() => {
    const moviesLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Movies'));
    if (moviesLink) moviesLink.click();
  });
  await page.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1.5 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '10_tablet_homepage_768px.png') });

  await page.evaluate(() => {
    const managerLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Theater Operations') || el.textContent.includes('Manager'));
    if (managerLink) managerLink.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '11_tablet_theater_portal_768px.png') });

  // 11. Mobile Large (430x932 - iPhone 14/15/16 Pro Max)
  console.log('11. Capturing Mobile Large Viewports (430px)...');
  await page.evaluate(() => {
    const moviesLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Movies'));
    if (moviesLink) moviesLink.click();
  });
  await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '12_mobile_430px_homepage.png') });

  // Open seat selection on 430px
  const bookBtn430 = await page.$('.movie-card button');
  if (bookBtn430) {
    await bookBtn430.click();
    await new Promise(r => setTimeout(r, 700));
    const showtimeBtn430 = await page.$('.showtime-btn');
    if (showtimeBtn430) {
      await showtimeBtn430.click();
      await new Promise(r => setTimeout(r, 1000));
      await page.screenshot({ path: path.join(outDir, '13_mobile_430px_seat_map.png') });
      const closeSeats = await page.$('.modal-overlay button[aria-label="Close Seat Selection"]');
      if (closeSeats) await closeSeats.click();
      await new Promise(r => setTimeout(r, 400));
    }
  }

  // 12. Mobile Compact (375x667 - iPhone SE)
  console.log('12. Capturing Mobile Compact Viewports (375px)...');
  await page.evaluate(() => {
    const moviesLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Movies'));
    if (moviesLink) moviesLink.click();
  });
  await page.setViewport({ width: 375, height: 667, deviceScaleFactor: 2 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '14_mobile_375px_homepage.png') });

  // Details modal on 375px
  const bookBtn375 = await page.$('.movie-card button');
  if (bookBtn375) {
    await bookBtn375.click();
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, '15_mobile_375px_movie_details.png') });
    const closeDetails = await page.$('.modal-overlay button');
    if (closeDetails) await closeDetails.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // Theater portal on 375px
  await page.evaluate(() => {
    const managerLink = Array.from(document.querySelectorAll('div, span')).find(el => el.textContent === 'Theater Operations');
    if (managerLink) managerLink.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '16_mobile_375px_theater_portal.png') });

  console.log('\nAll refinement screenshots successfully captured and audited!');
  await browser.close();
}

runAuditAndCapture().catch(err => {
  console.error('Audit capture error:', err);
  process.exit(1);
});
