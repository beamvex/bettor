import * as c from "ansi-colors";
import { IPlayRaceOutput, IRaceTime } from "./interfaces";
import { launchBrowser } from "./browser";
import { mainLooper } from "./looper";
import { getRaces } from "./getraces";
import {
  createNestedFoldersByDate,
  getRemainTime,
  getTimeString,
  readJsonFilesFromFolder,
} from "./utils";
import { statusBar } from "./statusbar";
import { playRace } from "./playrace";

const getNextRace = (
  races: IRaceTime[],
  startTime: Date
): IRaceTime | undefined => {
  const nextRace = races.filter((e) => {
    if (e.raceStartTime.getTime() > startTime.getTime()) {
      return true;
    }
  });

  return nextRace.length > 0 ? nextRace[0] : undefined;
};

const mainFunc = async () => {
  let now = new Date();

  const dayFolder = createNestedFoldersByDate("./date");

  const racesToMonitor: IPlayRaceOutput[] = readJsonFilesFromFolder(
    dayFolder
  ) as IPlayRaceOutput[];

  const browser = await launchBrowser();

  const page = browser.pages()[0];

  const { races } = await getRaces(browser);

  let nextRace = getNextRace(races, now);

  await mainLooper(async (): Promise<boolean> => {
    now = new Date();

    if (nextRace) {
      if (now.getTime() > nextRace.raceStartTime.getTime()) {
        nextRace.page = page;

        await nextRace.page.goto(nextRace.href);

        racesToMonitor.push(await playRace(browser, nextRace));

        nextRace = getNextRace(races, now);
      }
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
