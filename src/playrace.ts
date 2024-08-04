import * as c from "ansi-colors";

import { BrowserContext } from "playwright";
import { IPlayRaceOutput, IRaceTime, IRunner } from "./interfaces";
import {
  appendToFileSync,
  createNestedFoldersByDate,
  findIndexDifference,
  writeJsonToFile,
} from "./utils";
import { cursorTo, eraseEndLine, eraseLine } from "./ansi";
import { getRaceData } from "./getracedata";

export const playRace = async (race: IRaceTime): Promise<IPlayRaceOutput> => {
  const raceOutput = await getRaceData(race);

  if (
    calcRaceDetails(raceOutput.results, race, raceOutput.winner) &&
    !raceOutput.isSuspended
  ) {
    let headerLine = "";
    let outLine = "";

    headerLine += "TP, SP, BP, WB";
    outLine += `${race.totalPercent?.toFixed(2)}, ${race.startTotalPercent?.toFixed(2)}, ${race.bestTotalPercent?.toFixed(2)}, ${race.withBuyPercent?.toFixed(2)}`;

    results.map((result) => {
      if (headerLine.length > 0) {
        headerLine += ",";
      }
      headerLine += result.runnerName.text;

      if (outLine.length > 0) {
        outLine += ",";
      }
      if (result.prices[2]) {
        outLine += result.prices[2].prices.price;
      } else {
        outLine += 0;
      }
    });

    results.map((result) => {
      const runnerName = result.runnerName?.text;

      const runner: IRunner = race.results[runnerName] ?? {
        runnerName: { text: runnerName },
        prices: [],
      };

      race.results[runnerName] = runner;

      if (headerLine.length > 0) {
        headerLine += ",";
      }
      headerLine += result.runnerName.text + " SP";

      if (outLine.length > 0) {
        outLine += ",";
      }
      if (runner.startBack) {
        outLine += runner.startBack;
      } else {
        outLine += 0;
      }
    });

    results.map((result) => {
      const runnerName = result.runnerName?.text;

      const runner: IRunner = race.results[runnerName] ?? {
        runnerName: { text: runnerName },
        prices: [],
      };

      race.results[runnerName] = runner;

      if (headerLine.length > 0) {
        headerLine += ",";
      }
      headerLine += result.runnerName.text + " BP";

      if (outLine.length > 0) {
        outLine += ",";
      }
      if (runner.bestBack) {
        outLine += runner.bestBack;
      } else {
        outLine += 0;
      }
    });

    results.map((result) => {
      const runnerName = result.runnerName?.text;

      const runner: IRunner = race.results[runnerName] ?? {
        runnerName: { text: runnerName },
        prices: [],
      };

      race.results[runnerName] = runner;

      if (headerLine.length > 0) {
        headerLine += ",";
      }
      headerLine += result.runnerName.text + " WB";

      if (outLine.length > 0) {
        outLine += ",";
      }
      if (runner.buyBack) {
        outLine += runner.buyBack;
      } else {
        outLine += 0;
      }
    });

    if (headerLine.length > 0) {
      headerLine += ",";
    }
    headerLine += "status";

    if (headerLine.length > 0) {
      headerLine += ",";
    }
    headerLine += "suspended";

    if (outLine.length > 0) {
      outLine += ",";
    }

    outLine += status;

    if (outLine.length > 0) {
      outLine += ",";
    }

    outLine += isSuspendned;

    const basePath = createNestedFoldersByDate("./data/");

    const filename = `${basePath}/${name.replace(":", "_").trim()}.csv`;

    appendToFileSync(filename, outLine, headerLine);
  }

  race.status = status;

  return output;
};

export const calcRaceDetails = (
  results: IRunner[],
  race: IRaceTime,
  winner
): boolean => {
  let totelPercent = 0;
  let bestTotalPercent = 0;
  let startTotalPercent = 0;
  let withBuyPercent = 0;

  if (!race.results) {
    race.results = {};
  }
  results.map((e) => {
    const backPrice = e.prices[2]?.prices.price;

    if (backPrice) {
      const backPercent = backPrice ? 100 / Number(backPrice) : 0;
      totelPercent += backPercent;
    }
  });

  if (totelPercent < 103) {
    let first = false;
    results.map((e) => {
      const runnerName = e.runnerName?.text;

      const runner: IRunner = race.results[runnerName] ?? {
        runnerName: { text: runnerName },
        prices: [],
      };

      race.results[runnerName] = runner;

      const backPrice = e.prices[2]?.prices.price;

      if (backPrice) {
        runner.currentBack = Number(backPrice);

        if (!runner.bestBack || Number(backPrice) > runner.bestBack) {
          runner.bestBack = Number(backPrice);
        }

        if (!runner.worstBack || Number(backPrice) < runner.worstBack) {
          runner.worstBack = Number(backPrice);
        }

        if (!runner.startBack) {
          first = true;
          runner.startBack = Number(backPrice);
        }

        const bestPercent = backPrice ? 100 / runner.bestBack : 0;
        bestTotalPercent += bestPercent;

        const startPercent = runner.startBack ? 100 / runner.startBack : 0;
        startTotalPercent += startPercent;
      }
    });

    if (first) {
      const startPrices = Object.keys(race.results).map((key) => {
        return { name: key, startBack: race.results[key].startBack };
      });

      const ordered = startPrices.sort((a, b) => b.startBack - a.startBack);

      const top = ordered.slice(0, 3);

      top.map((t) => {
        race.results[t.name].buyBack = race.results[t.name].startBack;
      });
    }

    Object.keys(race.results).map((key) => {
      const runner = race.results[key];

      const buyPercent =
        runner.buyBack > 0
          ? 100 / runner.buyBack
          : runner.startBack > 0
            ? 100 / runner.startBack
            : 0;

      withBuyPercent += buyPercent;
    });

    race.totalPercent = totelPercent;
    race.startTotalPercent = startTotalPercent;
    race.bestTotalPercent = bestTotalPercent;
    race.withBuyPercent = withBuyPercent;

    return true;
  }
  return false;
};
