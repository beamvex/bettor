import * as c from "ansi-colors";
import { IRaceTime } from "./interfaces";
import { launchBrowser } from "./browser";
import { mainLooper } from "./looper";
import { getRaces } from "./getraces";
import { getRemainTime, getTimeString } from "./utils";
import { statusBar } from "./statusbar";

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
  const browser = await launchBrowser();

  const { page, races } = await getRaces(browser);

  await mainLooper(async (): Promise<boolean> => {
    const now = new Date();

    const nextRace = getNextRace(races, now);

    if (!nextRace) {
      statusBar(`\t\t${c.redBright("No more races!")}`);
      return false;
    }

    const remainTime = getRemainTime(nextRace.raceStartTime, now);
    statusBar(
      `\t\tThinking...\t${c.redBright(
        getTimeString(now)
      )}\tNext Race: ${c.green(nextRace.text)} in ${c.cyanBright(
        remainTime
      )} at ${c.blue(c.underline(nextRace.href))}`
    );

    return false;
  });

  page.close();

  browser.close();
};

mainFunc();
