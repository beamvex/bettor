import { BrowserContext } from "playwright";
import { IRaceTime } from "./interfaces";

export const playRace = async (
  browser: BrowserContext,
  race: IRaceTime
): Promise<void> => {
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
