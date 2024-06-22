import { chromium } from "playwright";
const funcy = async () => {
  const browser = await chromium.launchPersistentContext("./chrome-data", {
    headless: false,
    args: ["--window-size=1920,1080"],
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 920, height: 580 });

  page.goto("https://www.betfair.com/exchange/plus/en/horse-racing-betting-7");

  await page.waitForLoadState("domcontentloaded");

  await page.locator('a.race-link').first().waitFor();

  const links = await page.$$eval(`a.race-link`, (anchors) =>
    anchors.map((anchor) => {
      if (anchor instanceof HTMLAnchorElement) {
        return { href: anchor.href, text: anchor.text };
      }
    })
  );

  links.sort((a, b) => a.text.localeCompare(b.text))

  // Print the links
  console.log(links);

  const page1 = await browser.newPage();


  page1.goto(links[0].href);

  await page1.locator('ours-price-button').first().waitFor();

  const links1 = await page1.$$eval(`ours-price-button`, (buttons) =>
    buttons.map((button) => {
      if (button instanceof HTMLButtonElement) {
        return { button };
      }
    })
  );
  console.log(links1)

};

funcy();
