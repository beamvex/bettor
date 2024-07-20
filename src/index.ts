import * as c from "ansi-colors";
import { IRaceTime } from "./interfaces";
import { launchBrowser } from "./browser";
import { mainLooper } from "./looper";
import { getRaces } from "./getraces";
import {
  createNestedFoldersByDate,
  getRemainTime,
  getTimeString,
  readJsonFileSync,
  writeJsonFileSync,
} from "./utils";
import { statusBar } from "./statusbar";

import * as ansiEscapes from "./ansi";
import { playRace } from "./playrace";

const getNextRace = (
  races: IRaceTime[],
  startTime: Date
): IRaceTime | undefined => {
  const nextRace = races.filter((e) => {
    if (e.raceStartTime && e.raceStartTime.getTime() > startTime.getTime()) {
      return true;
    }
  });

  return nextRace.length > 0 ? nextRace[0] : undefined;
};

const mainFunc = async () => {
  let now = new Date();

  const basePath = createNestedFoldersByDate("./data/");

  process.stdout.write(ansiEscapes.clearScreen);

  const browser = await launchBrowser();

  const page = browser.pages()[0] ?? (await browser.newPage());

  let races = readJsonFileSync(basePath + "/.cached.json");

  if (!races) {
    races = (await getRaces(browser)).races;

    writeJsonFileSync(basePath + "/.cached.json", races);
  }

  let nextRace = races[0]; //getNextRace(races, now);

  if (nextRace) {
    nextRace.page = page;

    await nextRace.page.goto(nextRace.href);
  }

  let i = 0;

  await mainLooper(async (): Promise<boolean> => {
    now = new Date();

    if (nextRace) {
      nextRace.page = page;
      i++;

      if (i > 5) {
        await playRace(browser, nextRace);
        // save state
        writeJsonFileSync(basePath + "/.cached.json", races);
        i = 0;
      }
      /*
      if (now.getTime() > nextRace.raceStartTime.getTime()) {
        nextRace.page = page;

        await nextRace.page.goto(nextRace.href);

        nextRace = getNextRace(races, now);

        process.stdout.write(ansiEscapes.clearScreen);
      }*/
    }

    if (!nextRace) {
      statusBar(`\t\t${c.redBright("No more races!")}`);
      return false;
    }

    const remainTime = getRemainTime(nextRace.raceStartTime, now);
    statusBar(
      `\t\tWaiting...\t${c.redBright(getTimeString(now))}\tNext Race: ${c.green(
        nextRace.text
      )} in ${c.cyanBright(remainTime)} at ${c.blue(
        c.underline(nextRace.href)
      )}`
    );

    return false;
  });

  page.close();

  browser.close();
};

mainFunc();
