import { IPlayRaceOutput, IRaceTime, IRunner } from "./interfaces";
import { findNextInSequence } from "./utils";
import { getRaceData } from "./getracedata";
import { logRaceToConole } from "./lograceconsole";

export const playRace = async (race: IRaceTime): Promise<IPlayRaceOutput> => {
  const raceOutput = await getRaceData(race);

  if (calcRaceDetails(raceOutput.results, race) && !raceOutput.isSuspended) {
    logRaceToConole(race, raceOutput);

    const page = race.page;

    let backAll = false;

    raceOutput.results.map((result) => {
      const pressed = result.prices[2]
        ? result.prices[2].prices.pressed
        : false;

      if (!pressed) {
        backAll = true;
      }
    });

    // Find the button by class name and click it
    if (backAll) {
      await page.locator(".rh-back-all").click();
    }
  }

  return raceOutput;
};

export const calcRaceDetails = (
  results: IRunner[],
  race: IRaceTime
): boolean => {
  let totalBackPercent = 0;
  let totalLayPercent = 0;
  let totalIdealPercent = 0;

  if (!race.results) {
    race.results = {};
  }
  results.map((e) => {
    const backPrice = e.prices[2]?.prices.price;
    const layPrice = e.prices[3]?.prices.price;

    if (backPrice) {
      const backPercent = backPrice ? 100 / Number(backPrice) : 0;
      totalBackPercent += backPercent;

      const idealBack = findNextInSequence(Number(backPrice), 1);

      const idealPercent = backPrice ? 100 / Number(idealBack) : 0;
      totalIdealPercent += idealPercent;
    }

    if (layPrice) {
      const layPercent = layPrice ? 100 / Number(layPrice) : 0;
      totalLayPercent += layPercent;
    }
  });

  race.totalBackPercent = totalBackPercent;
  race.totalLayPercent = totalLayPercent;
  race.totalIdealPercent = totalIdealPercent;

  return true;
};
