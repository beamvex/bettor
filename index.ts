import { chromium, Page, BrowserContext } from "playwright";
import * as c from "ansi-colors";
import { bfracesurl, frames } from "./constants";
import { IRaceTime } from "./interfaces";
import { launchBrowser } from "./browser";
import { mainLooper } from "./looper";

const getRaces = async (
  browser: BrowserContext
): Promise<{ page: Page; races: IRaceTime[] }> => {
  const page = await browser.newPage();

  page.goto(bfracesurl);

  await page.waitForLoadState("domcontentloaded");

  await page.locator("a.race-link").first().waitFor();

  const links = await page.$$eval(`a.race-link`, (anchors) =>
    anchors.map((anchor) => {
      if (anchor instanceof HTMLAnchorElement) {
        const [hours, minutes] = anchor.text.split(":").map(Number);
        const raceTime = new Date();

        raceTime.setHours(hours, minutes, 0, 0);

        const raceStartTime = new Date(raceTime.getTime() - 300000);

        return {
          href: anchor.href,
          text: anchor.text,
          hours,
          minutes,
          raceTime,
          raceStartTime,
        };
      }
    })
  );

  links.sort((a, b) => a.text.localeCompare(b.text));

  return { page, races: links };
};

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

  let i = 0;

  await mainLooper(async (): Promise<boolean> => {
    const now = new Date();

    const nextRace = getNextRace(races, now);

    if (!nextRace) {
      console.log("no more races");
      return true;
    }

    // Custom options for time formatting
    const options: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false, // 24-hour format
    };

    // Get the customized time part of the date
    const customTimeString = now.toLocaleTimeString(undefined, options);

    process.stdout.write("\r");
    for (let x = 0; x < 80; x++) {
      process.stdout.write(" ");
    }
    process.stdout.write("\r");

    if (i < frames.length) {
      process.stdout.write(c.blueBright(c.bold(frames[i])));
      i++;
      if (i >= frames.length) {
        i = 0;
      }
    } else {
      i = 0;
    }

    const remainMillis = nextRace.raceStartTime.getTime() - now.getTime();
    const remainSecs = Math.floor((remainMillis / 1000) % 60);
    const remainMins = Math.floor(remainMillis / 1000 / 60);
    const remainTime = `${String(remainMins).padStart(2, "0")}:${String(
      remainSecs
    ).padStart(2, "0")}`;
    process.stdout.write(
      `\t\tThinking...\t${c.redBright(customTimeString)}\tNext Race: ${c.green(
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
