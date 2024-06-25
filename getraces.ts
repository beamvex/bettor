import { BrowserContext, Page } from "playwright";
import { IRaceTime } from "./interfaces";
import { bfracesurl } from "./constants";

export const getRaces = async (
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
