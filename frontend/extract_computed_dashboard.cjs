const puppeteer = require('puppeteer-core');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function extractDashboardTheme() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('Navigating to editor...');
  await page.goto('https://21st.dev/community/themes/editor?from=claude-amber-remix-1783094349600', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Extract Light Mode Tokens from Preview Elements
  const lightData = await page.evaluate(() => {
    // Find preview container
    const dashboardTitle = Array.from(document.querySelectorAll('h1, h2, h3, div, span')).find(el => el.innerText === 'Dashboard');
    const previewContainer = dashboardTitle ? dashboardTitle.closest('main') || dashboardTitle.parentElement : document.body;

    // Find card
    const cardEl = Array.from(document.querySelectorAll('div')).find(el => el.innerText && el.innerText.includes('Total Revenue'));
    // Find primary element or button
    const setGoalBtn = Array.from(document.querySelectorAll('button')).find(el => el.innerText && el.innerText.includes('Set Goal'));
    // Find save button or primary button
    const saveBtn = Array.from(document.querySelectorAll('button')).find(el => el.innerText === 'Save');

    // Get styles of each element
    const getStyles = (el) => {
      if (!el) return null;
      const comp = window.getComputedStyle(el);
      return {
        bg: comp.backgroundColor,
        fg: comp.color,
        border: comp.borderColor,
        radius: comp.borderRadius,
        font: comp.fontFamily
      };
    };

    // Also look for color swatches in the sidebar
    const swatches = Array.from(document.querySelectorAll('button, div')).filter(el => {
      const text = el.innerText || '';
      return text.includes('Primary') || text.includes('Secondary') || text.includes('Accent') || text.includes('Background') || text.includes('Card') || text.includes('Muted') || text.includes('Border') || text.includes('Chart');
    }).map(el => {
      const childColorDivs = Array.from(el.querySelectorAll('div, span')).map(c => window.getComputedStyle(c).backgroundColor);
      return {
        text: el.innerText.split('\n')[0],
        subtext: el.innerText.split('\n')[1] || '',
        colors: childColorDivs.filter(c => c && c !== 'rgba(0, 0, 0, 0)')
      };
    });

    return {
      previewContainer: getStyles(previewContainer),
      card: getStyles(cardEl),
      setGoalBtn: getStyles(setGoalBtn),
      saveBtn: getStyles(saveBtn),
      swatches
    };
  });

  console.log('--- LIGHT THEME TOKENS ---');
  console.log(JSON.stringify(lightData, null, 2));

  // 2. Click the Dark Mode toggle icon (the moon in top right)
  console.log('Toggling to dark mode...');
  // The dark mode button is near top right
  const moonBtn = await page.evaluate(() => {
    // find buttons in top header with SVG or moon
    const btns = Array.from(document.querySelectorAll('header button, [class*="theme"] button'));
    // Or look for svg with moon path or button next to Save
    const saveBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText === 'Save');
    if (saveBtn) {
      const prev = saveBtn.previousElementSibling;
      if (prev) {
        prev.click();
        return true;
      }
    }
    return false;
  });

  console.log('Moon clicked:', moonBtn);
  await new Promise(r => setTimeout(r, 1500));

  // 3. Extract Dark Mode Tokens
  const darkData = await page.evaluate(() => {
    const cardEl = Array.from(document.querySelectorAll('div')).find(el => el.innerText && el.innerText.includes('Total Revenue'));
    const saveBtn = Array.from(document.querySelectorAll('button')).find(el => el.innerText === 'Save');
    const dashboardTitle = Array.from(document.querySelectorAll('h1, h2, h3, div, span')).find(el => el.innerText === 'Dashboard');
    const previewContainer = dashboardTitle ? dashboardTitle.closest('main') || dashboardTitle.parentElement : document.body;

    const getStyles = (el) => {
      if (!el) return null;
      const comp = window.getComputedStyle(el);
      return {
        bg: comp.backgroundColor,
        fg: comp.color,
        border: comp.borderColor,
        radius: comp.borderRadius,
        font: comp.fontFamily
      };
    };

    return {
      previewContainer: getStyles(previewContainer),
      card: getStyles(cardEl),
      saveBtn: getStyles(saveBtn)
    };
  });

  console.log('--- DARK THEME TOKENS ---');
  console.log(JSON.stringify(darkData, null, 2));

  await browser.close();
}

extractDashboardTheme().catch(console.error);
