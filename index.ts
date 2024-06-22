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

  await page.locator("a.race-link").first().waitFor();

  const links = await page.$$eval(`a.race-link`, (anchors) =>
    anchors.map((anchor) => {
      if (anchor instanceof HTMLAnchorElement) {
        return { href: anchor.href, text: anchor.text };
      }
    })
  );

  links.sort((a, b) => a.text.localeCompare(b.text));

  // Print the links
  console.log(links);

  const page1 = await browser.newPage();

  page1.goto(links[0].href);

  await page1.locator("ours-price-button").first().waitFor();

  const runners = await page1.locator(`tr.runner-line`).all();

  const unresolvedPromises = runners.map(async (runner) => {
    const runnerNameLoc = await runner.locator(`h3.runner-name`).first();
    const runnerName = await runnerNameLoc.evaluate((element) => {
      if (element instanceof HTMLElement) {
        return { text: element.innerText };
      }
    });

    const priceButtonsLoc = await runner.locator(`ours-price-button`).all();

    const unresolvedPromises = priceButtonsLoc.map(async (priceButtonLoc) => {
      return {
        priceButtonLoc,
        prices: await priceButtonLoc.evaluate((element) => {
          if (element instanceof HTMLElement) {
            const lables = element.getElementsByTagName("label");
            return {
              price: lables[0].innerText,
              size: lables[1].innerText,
              type: element.getAttribute("type"),
            };
          }
        }),
      };
    });

    const prices = await Promise.all(unresolvedPromises);

    return {
      runnerName,
      prices,
    };
  });
  const results = await Promise.all(unresolvedPromises);

  console.log(JSON.stringify(results, null, 2));
};

funcy();
