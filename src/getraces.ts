import * as c from "ansi-colors";
import { BrowserContext, Page } from "playwright";
import { IRaceTime } from "./interfaces";
import { bfracesurl } from "./constants";
import { mainLooper } from "./looper";
import { statusBar } from "./statusbar";

const intl = false;

const getPageRaceLinks = async (page: Page): Promise<IRaceTime[]> => {
  return await page.$$eval(`a.race-link`, (anchors) =>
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
};

export const getRaces = async (
  browser: BrowserContext
): Promise<{ races: IRaceTime[] }> => {
  const page = browser.pages()[0];

  page.goto(bfracesurl);

  await page.waitForLoadState("domcontentloaded");

  await page.locator("a.race-link").first().waitFor();

  let links = await getPageRaceLinks(page);

  const tabs = await page.locator("li.country-tab");
  const tabCount = await tabs.count();

  if (intl) {
    if (tabCount > 1) {
      for (let i = 1; i < tabCount; i++) {
        const tab = tabs.nth(i);
        await tab.click();
        let counter = 0;
        await mainLooper(async () => {
          if (counter < 5) {
            counter++;
            statusBar(`\t\t${counter}`);
            return false;
          }
          return true;
        });
        links = links.concat(await getPageRaceLinks(page));
      }
    }
  }

  links.sort((a, b) => a.text.localeCompare(b.text));

  console.log("");
  /*
  links.map((l) => {
    console.log(
      `${c.green(c.bold(l.text))} ${c.blue(c.bold(c.underline(l.href)))}`
    );
  });
  */
  return { races: links };
};
