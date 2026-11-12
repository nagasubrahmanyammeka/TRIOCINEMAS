import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'c:\\Users\\Teja\\Desktop\\SOAPROJECT\\frontend\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });

  console.log('Navigating to http://localhost:5174/ ...');
  await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });

  // Clear previous session for clean initial state
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));

  // 1. Homepage Top & Hero
  console.log('Capturing Screenshot 1: Homepage & Hero...');
  await page.screenshot({ path: path.join(outDir, '01_homepage_hero.png') });

  // 2. Now Showing Movie Catalog
  console.log('Capturing Screenshot 2: Now Showing Movie Catalog...');
  await page.evaluate(() => {
    const el = document.getElementById('movies');
    if (el) el.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(outDir, '02_now_showing_movies.png') });

  // 3. Experiences & Bank Offers & FAQ
  console.log('Capturing Screenshot 3: Experiences, Offers & FAQ...');
  await page.evaluate(() => {
    const el = document.getElementById('offers');
    if (el) el.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(outDir, '03_experiences_offers_faq.png') });

  // Scroll back to top
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 400));

  // 4. City Selector Modal
  console.log('Capturing Screenshot 4: City Selector Modal...');
  const cityBtn = await page.$('button[aria-label^="Selected City"]');
  if (cityBtn) {
    await cityBtn.click();
    await new Promise(r => setTimeout(r, 700));
    await page.screenshot({ path: path.join(outDir, '04_city_selector_modal.png') });
    // Close modal
    const closeBtn = await page.$('.modal-overlay button');
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // 5. Auth Modal showing Quick Login for Admin & Manager
  console.log('Capturing Screenshot 5: Auth Modal (Admin & Manager Testing Roles)...');
  const signInBtn = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Sign In'));
    if (btn) {
      btn.click();
      return true;
    }
    return false;
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '05_auth_login_admin_manager.png') });

  // 6. Click Admin Access demo button in Auth Modal & capture Admin Authenticated Navbar & Hub
  console.log('Logging in as Admin via Quick Demo Access...');
  await page.evaluate(() => {
    const adminDemoBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Admin Access'));
    if (adminDemoBtn) adminDemoBtn.click();
  });
  await new Promise(r => setTimeout(r, 1200));

  // Open user dropdown to show Admin role and direct portal link
  await page.evaluate(() => {
    const userPill = document.querySelector('div[style*="border-radius: var(--radius-full)"]');
    if (userPill) userPill.click();
  });
  await new Promise(r => setTimeout(r, 600));
  console.log('Capturing Screenshot 6: Admin Authenticated Session & Navigation Dropdown...');
  await page.screenshot({ path: path.join(outDir, '06_admin_authenticated_view.png') });

  // Close dropdown by clicking outside or navigating
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });

  // 7. Admin Operations Hub
  console.log('Capturing Screenshot 7: Admin Operations Hub...');
  await page.evaluate(() => {
    const adminHubLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Admin Hub'));
    if (adminHubLink) adminHubLink.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, '07_admin_operations_hub.png') });

  // 8. Theater Manager Portal
  console.log('Capturing Screenshot 8: Theater Manager Portal...');
  await page.evaluate(() => {
    const managerLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Manager'));
    if (managerLink) managerLink.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(outDir, '08_theater_operations_portal.png') });

  // Switch back to customer movie view
  await page.evaluate(() => {
    const moviesLink = Array.from(document.querySelectorAll('span')).find(el => el.textContent.includes('Movies'));
    if (moviesLink) moviesLink.click();
  });
  await new Promise(r => setTimeout(r, 800));

  // 9. Movie Details Modal
  console.log('Capturing Screenshot 9: Movie Details Modal...');
  const firstBookBtn = await page.$('.movie-card button');
  if (firstBookBtn) {
    await firstBookBtn.click();
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(outDir, '09_movie_details_modal.png') });

    // 10. Seat Selection Modal
    console.log('Capturing Screenshot 10: Seat Selection Modal...');
    const showtimeBtn = await page.$('.showtime-btn');
    if (showtimeBtn) {
      await showtimeBtn.click();
      await new Promise(r => setTimeout(r, 1200));
      await page.screenshot({ path: path.join(outDir, '10_seat_selection_modal.png') });

      // 11. Select 2 seats and proceed to Checkout Modal
      console.log('Capturing Screenshot 11: Checkout & Payment Modal...');
      const availableSeats = await page.$$('.modal-content button[title^="Seat"]');
      if (availableSeats && availableSeats.length >= 2) {
        await availableSeats[0].click();
        await new Promise(r => setTimeout(r, 200));
        await availableSeats[1].click();
        await new Promise(r => setTimeout(r, 300));
      }
      
      const proceedBtn = await page.$('.modal-content button.btn-primary');
      if (proceedBtn) {
        await proceedBtn.click();
        await new Promise(r => setTimeout(r, 1000));
        await page.screenshot({ path: path.join(outDir, '11_checkout_modal.png') });

        // 12. Confirm Payment & Digital M-Ticket Modal
        console.log('Capturing Screenshot 12: Digital M-Ticket Pass...');
        const payBtn = await page.$('.modal-content button.btn-primary');
        if (payBtn) {
          await payBtn.click();
          await new Promise(r => setTimeout(r, 1500));
          await page.screenshot({ path: path.join(outDir, '12_digital_mticket_modal.png') });

          // Close ticket modal
          const closeTicket = await page.$('.modal-overlay button.btn-secondary');
          if (closeTicket) await closeTicket.click();
          await new Promise(r => setTimeout(r, 400));
        }
      }
    }
  }

  // 13. Mobile Viewport (375x667)
  console.log('Capturing Screenshot 13: Mobile Experience (375x667)...');
  await page.setViewport({ width: 375, height: 667, deviceScaleFactor: 2 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outDir, '13_mobile_experience.png') });

  console.log('All 13 screenshots successfully captured!');
  await browser.close();
}

capture().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
