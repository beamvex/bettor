import { IPlayRaceOutput, IRaceTime } from "./interfaces";
import {
  appendToFileSync,
  createNestedFoldersByDate,
  findNumberIndex,
} from "./utils";

export const writeRaceData = (race: IRaceTime, raceOutput: IPlayRaceOutput) => {
  const headerLine: string[] = [];
  const outLine: string[] = [];

  headerLine.push("TBP", "TLP");
  outLine.push(
    race.totalBackPercent?.toFixed(2),
    race.totalLayPercent?.toFixed(2)
  );

  raceOutput.results.map((result) => {
    headerLine.push(result.runnerName.text + " B");

    if (result.prices[2]) {
      outLine.push(String(result.prices[2].prices.price));
    } else {
      outLine.push("0");
    }
  });

  raceOutput.results.map((result) => {
    headerLine.push(result.runnerName.text + " L");

    if (result.prices[3]) {
      outLine.push(String(result.prices[3].prices.price));
    } else {
      outLine.push("0");
    }
  });

  raceOutput.results.map((result) => {
    headerLine.push(result.runnerName.text + " BI");

    if (result.prices[2]) {
      outLine.push(
        String(findNumberIndex(Number(result.prices[2].prices.price)))
      );
    } else {
      outLine.push("0");
    }
  });

  raceOutput.results.map((result) => {
    headerLine.push(result.runnerName.text + " LI");

    if (result.prices[3]) {
      outLine.push(
        String(findNumberIndex(Number(result.prices[3].prices.price)))
      );
    } else {
      outLine.push("0");
    }
  });

  headerLine.push("Status", "Suspended");

  outLine.push(raceOutput.status);

  outLine.push(String(raceOutput.isSuspended));

  const basePath = createNestedFoldersByDate("./data/");

  const filename = `${basePath}/${raceOutput.name.replace(":", "_").trim()}.csv`;

  appendToFileSync(filename, outLine.join(","), headerLine.join(","));
};
