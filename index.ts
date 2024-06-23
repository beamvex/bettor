import { chromium, Page, BrowserContext } from "playwright";

const launchBrowser = async (): Promise<BrowserContext> => {
  const browser = await chromium.launchPersistentContext("./chrome-data", {
    headless: false,
    args: ["--window-size=1920,1080"],
  });
  return browser;
}

const getRaces = async (browser: BrowserContext): Promise<{ page: Page, races: { href: string, text: string }[] }> => {

  const page = await browser.newPage();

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

  return { page, races: links }
}

const playRace = async (browser: BrowserContext, race: { href: string, text: string }): Promise<void> => {

  const page1 = await browser.newPage();

  page1.goto(race.href);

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

const mainLooper = async (callback: () => boolean) => {

  await new Promise((resolve) => setTimeout(async () => {
    const finished = await callback();
    if (finished) {
      resolve({})
    }
  }
    , 1000));


}

const mainFunc = async () => {

  const browser = await launchBrowser();

  const { page, races } = await getRaces(browser);

  // Print the links
  console.log(races);


  page.close();

  browser.close();

}


mainFunc();