import * as c from "ansi-colors";

import { BrowserContext } from "playwright";
import { IPlayRaceOutput, IRaceTime, IRunner } from "./interfaces";
import { createNestedFoldersByDate, writeJsonToFile } from "./utils";
import { cursorTo, eraseLine } from "./ansi";

export const chooseOne = (results): { chosen; chosenPrice } => {
  let chosen = undefined;
  let chosenPrice = 1000;

  results.map((runner) => {
    const layPrices = runner.prices.filter((p) => {
      if (p.prices.type === "lay") {
        return true;
      }
    });
    if (layPrices && layPrices.length > 0) {
      const layPrice =
        layPrices[0].prices.price?.length > 0
          ? Number(layPrices[0].prices.price)
          : 1000;

      if (!chosen) {
        chosen = runner;
        chosenPrice = layPrice;
      } else {
        if (layPrice < chosenPrice) {
          chosen = runner;
          chosenPrice = layPrice;
        }
      }
    }
  });
  return { chosen, chosenPrice };
};

export const playRace = async (
  browser: BrowserContext,
  race: IRaceTime
): Promise<IPlayRaceOutput> => {
  const page1 = race.page;

  //page1.goto(race.href);

  await page1.locator("ours-price-button").first().waitFor();

  const name = await page1.locator("span.venue-name").evaluate((e) => {
    return e.textContent;
  });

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

  const results: IRunner[] = await Promise.all(unresolvedPromises);

  const { chosen, chosenPrice } = chooseOne(results);

  const output = {
    chosen,
    chosenPrice,
    race,
    results,
  };

  //const folder = createNestedFoldersByDate("./data");

  //writeJsonToFile(folder, `${race.text.replace(":", "_")}.json`, output);

  process.stdout.write(cursorTo(0, 0));

  process.stdout.write(eraseLine);
  process.stdout.write(c.underline(c.bold(name)) + "\r\n");

  process.stdout.write(eraseLine + "\n\r");
  process.stdout.write(eraseLine + "\n\r");

  let totelPercent = 0;

  results.map((e) => {
    process.stdout.write(eraseLine);
    process.stdout.write(e.runnerName?.text.padEnd(20));

    const backPrice = e.prices[2]?.prices.price;

    if (backPrice) {
      if (!e.bestBack || Number(backPrice) > e.bestBack) {
        e.bestBack = Number(backPrice);
      }

      const backPercent = backPrice ? 100 / Number(backPrice) : 0;
      totelPercent += backPercent;
      const backPct = String(backPercent.toFixed(2));

      const size1 = e.prices[2]?.prices?.size.padStart(15);
      const price2 = e.prices[3]?.prices.price.padStart(15);
      const size2 = e.prices[3]?.prices.size.padStart(15);

      const formattedBackPrice = c.greenBright(backPrice?.padStart(15));
      const formattedBackPct = c.magenta(backPct.padStart(15) + "%");
      const cyanSize = c.cyanBright(size1);
      const redPrice = c.redBright(price2);
      const magentaSize = c.magenta(size2);

      const formattedBestPrice = c.green(String(e.bestBack).padStart(15));

      process.stdout.write(formattedBackPrice);
      process.stdout.write(formattedBackPct);
      process.stdout.write(cyanSize);
      process.stdout.write(redPrice);
      process.stdout.write(magentaSize);
      process.stdout.write(formattedBestPrice);
    }
    process.stdout.write("\n\r");
  });

  process.stdout.write(eraseLine + "\n\r");

  process.stdout.write(eraseLine);
  process.stdout.write("".padEnd(35));
  process.stdout.write(totelPercent.toFixed(2).padStart(15));
  process.stdout.write("%\n\r");

  process.stdout.write(eraseLine + "\n\r");
  process.stdout.write(eraseLine + "\n\r");

  return output;
};
