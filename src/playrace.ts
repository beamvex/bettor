import * as c from "ansi-colors";

import { BrowserContext } from "playwright";
import { IPlayRaceOutput, IRaceTime, IRunner } from "./interfaces";
import {
  appendToFileSync,
  createNestedFoldersByDate,
  findIndexDifference,
  findNextInSequence,
  findNumberIndex,
  writeJsonToFile,
} from "./utils";
import { cursorTo, eraseEndLine, eraseLine } from "./ansi";
import { getRaceData } from "./getracedata";
import { writeRaceData } from "./writedata";

export const playRace = async (race: IRaceTime): Promise<IPlayRaceOutput> => {
  const raceOutput = await getRaceData(race);

  if (calcRaceDetails(raceOutput.results, race) && !raceOutput.isSuspended) {
    writeRaceData(race, raceOutput);

    console.log(c.bgBlueBright(raceOutput.name.padEnd(70)));

    process.stdout.write(eraseLine);

    raceOutput.results.map((result) => {
      process.stdout.write(eraseLine);
      const back = result.prices[2] ? result.prices[2].prices.price : 0;
      const lay = result.prices[3] ? result.prices[3].prices.price : 0;

      const backIdx = findNumberIndex(Number(back));
      const layIdx = findNumberIndex(Number(lay));

      console.log(
        result.runnerName.text,
        c.greenBright(String(back)),
        c.magentaBright(String(lay)),
        layIdx - backIdx
      );
    });

    process.stdout.write(eraseLine);

    console.log(
      "",
      race.totalBackPercent.toFixed(2),
      race.totalLayPercent.toFixed(2),
      race.totalIdealPercent.toFixed(2)
    );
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

    const idealBack = findNextInSequence(Number(backPrice), 1);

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
