import * as c from "ansi-colors";
import { IPlayRaceOutput, IRaceTime } from "./interfaces";
import { mainLooper } from "./looper";
import {
  createNestedFoldersByDate,
  getTimeString,
  readJsonFilesFromFolder,
  writeJsonToFile,
} from "./utils";
import { statusBar } from "./statusbar";
import { firefox, Page, BrowserContext } from "playwright";
import { chooseOne } from "./playrace";

const dayFolders = [
  "./data/2024/06/30",
  "./data/2024/07/01",
  "./data/2024/07/02",
  "./data/2024/07/03",
];

export const findWinner = async (
  browser: BrowserContext,
  race: IPlayRaceOutput,
  folder: string
): Promise<void> => {
  const page1 = browser.pages()[0];

  await page1.locator("tr.winner-runner").first().waitFor();

  const runners = await page1.locator(`tr.winner-runner`).all();

  const unresolvedPromises = runners.map(async (runner) => {
    const runnerNameLoc = await runner.locator(`h3.runner-name`).first();
    const runnerName = await runnerNameLoc.evaluate((element) => {
      if (element instanceof HTMLElement) {
        return { text: element.innerText };
      }
    });

    return {
      runnerName,
    };
  });
  const results = await Promise.all(unresolvedPromises);

  race.winner = results[0].runnerName.text;

  console.log("NUTTER", page1.locator("span.venue-name"));

  race.name = await page1.locator("span.venue-name").evaluate((e) => {
    return e.textContent;
  });

  console.log(results);

  writeJsonToFile(folder, `${race.race.text.replace(":", "_")}.json`, race);
};

export const launchBrowser2 = async (): Promise<BrowserContext> => {
  const browser = await firefox.launchPersistentContext("./ffox-data-sep", {
    headless: false,
    args: [],
  });
  return browser;
};

const mainFunc = async () => {
  let profit = 0;
  let winners = 0;
  let losers = 0;

  const browser = await launchBrowser2();

  const page = browser.pages()[0];

  for (let fi = 0; fi < dayFolders.length; fi++) {
    const folder = dayFolders[fi];

    const racesToMonitor: IPlayRaceOutput[] = readJsonFilesFromFolder(
      folder
    ) as IPlayRaceOutput[];

    //
    for (let i = 0; i < racesToMonitor?.length; i++) {
      if (!racesToMonitor[i].winner || !racesToMonitor[i].name) {
        await page.goto(racesToMonitor[i].race.href);

        if (!racesToMonitor[i].chosen) {
          const { chosen, chosenPrice } = chooseOne(racesToMonitor[i].results);
          racesToMonitor[i].chosen = chosen;
          racesToMonitor[i].chosenPrice = chosenPrice;
        }

        await findWinner(browser, racesToMonitor[i], folder);

        let counter = 0;
        await mainLooper(async () => {
          if (counter < 4) {
            counter++;
            statusBar(`\t\t${counter}`);
            return false;
          }
          return true;
        });
      }

      if (
        racesToMonitor[i].chosenPrice < 50 &&
        racesToMonitor[i].name.indexOf("(") === -1
      ) {
        /*
      racesToMonitor[i].chosenPrice = Number(
        racesToMonitor[i].chosen.prices[2].prices.price
      );
*/
        if (
          racesToMonitor[i].chosen.runnerName.text === racesToMonitor[i].winner
        ) {
          console.warn("WINNER", racesToMonitor[i].chosenPrice - 1);
          winners++;
          profit -= racesToMonitor[i].chosenPrice - 1;
        } else {
          console.warn("LOSER", 1);
          profit += 1;
          losers++;
        }

        console.error(profit, winners, losers);
      }
    }
  }
  page.close();

  browser.close();
};

mainFunc();
