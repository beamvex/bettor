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

export const findWinner = async (
  browser: BrowserContext,
  race: IPlayRaceOutput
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

  console.log(results);

  const folder = createNestedFoldersByDate("./data");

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
  let now = new Date();

  const dayFolder = createNestedFoldersByDate("./data");

  const racesToMonitor: IPlayRaceOutput[] = readJsonFilesFromFolder(
    dayFolder
  ) as IPlayRaceOutput[];

  const browser = await launchBrowser2();

  const page = browser.pages()[0];

  for (let i = 0; i < racesToMonitor?.length; i++) {
    await page.goto(racesToMonitor[i].race.href);

    if (!racesToMonitor[i].chosen) {
      const { chosen, chosenPrice } = chooseOne(racesToMonitor[i].results);
      racesToMonitor[i].chosen = chosen;
      racesToMonitor[i].chosenPrice = chosenPrice;
    }

    await findWinner(browser, racesToMonitor[i]);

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

  page.close();

  browser.close();
};

mainFunc();
