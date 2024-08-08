import * as c from "ansi-colors";

import { eraseLine } from "./ansi";
import { IPlayRaceOutput, IRaceTime } from "./interfaces";
import { findNumberIndex } from "./utils";

export const logRaceToConole = (
  race: IRaceTime,
  raceOutput: IPlayRaceOutput
) => {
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
      layIdx - backIdx,
      result.prices[2] ? result.prices[2].prices.pressed : false
    );
  });

  process.stdout.write(eraseLine);

  console.log(
    "",
    race.totalBackPercent.toFixed(2),
    race.totalLayPercent.toFixed(2),
    race.totalIdealPercent.toFixed(2)
  );
};
