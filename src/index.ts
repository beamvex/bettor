import * as c from "ansi-colors";
import { IRaceTime } from "./interfaces";
import { launchBrowser } from "./browser";
import { ayncMap, mainLooper } from "./looper";
import { getRaces } from "./getraces";
import {
  addMinutes,
  createNestedFoldersByDate,
  getRemainTime,
  getTimeString,
  readJsonFileSync,
  writeJsonFileSync,
} from "./utils";
import { statusBar } from "./statusbar";

import * as ansiEscapes from "./ansi";
import { playRace } from "./playrace";
import { BrowserContext } from "playwright";
import { calcData } from "./calcdata";

const CHROME_HOME = "chrome://new-tab-page/";

const getRacesToMonitor = (
  races: IRaceTime[],
  startTime: Date
): IRaceTime[] | undefined => {
  const nextRace = races.filter((e) => {
    if (
      (!e.status || (e.status && e.status.trim() !== "Closed")) &&
      e.raceTime &&
      e.raceTime.getTime() > addMinutes(startTime, -10).getTime() &&
      e.raceTime.getTime() < addMinutes(startTime, 10).getTime()
    ) {
      return true;
    }
  });

  return nextRace;
};

const mainFunc = async () => {
  let now = new Date();

  const basePath = createNestedFoldersByDate("./data/");

  process.stdout.write(ansiEscapes.clearScreen);

  const browser = await launchBrowser();

  const page = browser.pages()[0] ?? (await browser.newPage());

  let races = readJsonFileSync(basePath + "/.cachedg.json");

  if (!races) {
    races = (await getRaces(browser)).races;

    writeJsonFileSync(basePath + "/.cachedg.json", races);
  }

  let nextRace; // = getNextRace(races, now);

  if (nextRace) {
    nextRace.page = page;

    await nextRace.page.goto(nextRace.href);
  }

  let i = 0;
  let m = 0;

  await mainLooper(async (): Promise<boolean> => {
    now = new Date();

    const monitor = getRacesToMonitor(races, now);

    m++;

    if (m > 5) {
      process.stdout.write(ansiEscapes.cursorTo(0, 0));

      process.stdout.write(ansiEscapes.eraseLine);

      browser.pages().map((tab) => {
        const taburl = tab.url();

        let found = false;
        monitor.map((race) => {
          if (race.href === taburl) {
            found = true;
          }
        });
        if (!found && taburl !== CHROME_HOME) {
          tab.goto(CHROME_HOME);
        }
      });

      await ayncMap(monitor, async (race) => {
        let found = false;
        browser.pages().map((tab) => {
          const taburl = tab.url();

          if (race.href === taburl) {
            found = true;
            race.page = tab;
          }
        });

        if (!found) {
          await ayncMap(browser.pages(), async (tab) => {
            const taburl = tab.url();

            if (CHROME_HOME === taburl && !race.page) {
              race.page = tab;
              await tab.goto(race.href);
            }
          });

          if (!race.page) {
            race.page = await browser.newPage();
            await race.page.goto(race.href);
          }
        }

        if (race.page) {
          const raceData = await playRace(browser, race);

          process.stdout.write(ansiEscapes.eraseLine)
          console.log(raceData.name);

          basePath + "/.cachedg.json"
        }
      });

      // save state
      writeJsonFileSync(basePath + "/.cachedg.json", races);

      calcData();

      m = 0;
    }

    if (nextRace) {
      nextRace.page = page;
      i++;

      if (i > 5) {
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
      nextRace = { text: "none", href: "none", raceTime: now };
    }

    const remainTime = getRemainTime(nextRace.raceTime, now);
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
