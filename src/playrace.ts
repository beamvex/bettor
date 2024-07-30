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

export const chooseOne = (results): { chosen; chosenPrice } => {
  let chosen = undefined;
  let chosenPrice = 1000;

  results.map((runner) => {
    const layPrices = runner.prices.filter((p) => {
      if (p.prices.type === "lay") {
        return true;
      }
    });
    if (layPrices && layPrices.length > 0) {
      const layPrice =
        layPrices[0].prices.price?.length > 0
          ? Number(layPrices[0].prices.price)
          : 1000;

      if (!chosen) {
        chosen = runner;
        chosenPrice = layPrice;
      } else {
        if (layPrice < chosenPrice) {
          chosen = runner;
          chosenPrice = layPrice;
        }
      }
    }
  });
  return { chosen, chosenPrice };
};

export const playRace = async (
  browser: BrowserContext,
  race: IRaceTime
): Promise<IPlayRaceOutput> => {
  const page1 = race.page;

  //page1.goto(race.href);

  try {
    await page1.locator("ours-price-button").first().waitFor({ timeout: 5 });
  } catch (e) {
    // dont care
  }

  const name = await page1.locator("span.venue-name").evaluate((e) => {
    return e.textContent;
  });

  let isSuspendned = false;

  const suspended = await page1.$("div.suspended");

  if (suspended) {
    isSuspendned = true;
  }

  let status = "";
  const element = await page1.$("div.market-status");

  if (element) {
    status = await page1.locator("div.market-status").evaluate((e) => {
      return e.textContent;
    });
  }

  let winner = "";

  if (status.trim() === "Closed") {
    winner = await page1
      .locator("tr.runner-line.winner-runner h3")
      .evaluate((e) => {
        return e.textContent;
      });
  } else {
    winner = "None Yet";
  }

  const runners = await page1.locator(`tr.runner-line`).all();

  const unresolvedPromises = runners.map(async (runner) => {
    const runnerNameLoc = await runner.locator(`h3.runner-name`).first();
    const runnerName = await runnerNameLoc.evaluate((element) => {
      if (element instanceof HTMLElement) {
        return { text: element.innerText };
      }
    });

    const priceButtonsLoc = await runner.locator(`ours-price-button`).all();

    const unresolvedPromises = priceButtonsLoc.map(async (priceButtonLoc) => {
      return {
        priceButtonLoc,
        prices: await priceButtonLoc.evaluate((element) => {
          if (element instanceof HTMLElement) {
            const lables = element.getElementsByTagName("label");
            return {
              price: lables[0].innerText,
              size: lables[1].innerText,
              type: element.getAttribute("type"),
            };
          }
        }),
      };
    });

    const prices = await Promise.all(unresolvedPromises);

    return {
      runnerName,
      prices,
    };
  });

  const results: IRunner[] = await Promise.all(unresolvedPromises);

  const { chosen, chosenPrice } = chooseOne(results);

  const output = {
    chosen,
    chosenPrice,
    race,
    results,
    name,
  };

  if (!race.results) {
    race.results = {};
  }

  //const folder = createNestedFoldersByDate("./data");

  //writeJsonToFile(folder, `${race.text.replace(":", "_")}.json`, output);

  // process.stdout.write(cursorTo(0, 0));

  if (calcRaceDetails(results, race, winner) && !isSuspendned) {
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
  //console.log(JSON.stringify(results, null, 2));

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

      const ordered = startPrices.sort((a, b) => a.startBack - b.startBack);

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

export const printRaceDetails = (
  name: string,
  results,
  race,
  winner,
  status,
  isSuspendned
) => {
  process.stdout.write(eraseLine);
  let topBar = c.bgGreenBright;
  if (isSuspendned) {
    topBar = c.bgRedBright;
  }
  process.stdout.write(
    topBar(c.bold(name.padEnd(125))) +
      topBar(c.bold(status.padEnd(10))) +
      topBar(c.bold(String(isSuspendned).padEnd(10))) +
      "\r\n"
  );

  process.stdout.write(eraseLine + "\n\r");

  process.stdout.write(eraseLine);
  process.stdout.write(c.bgWhiteBright(c.bold("Name".padEnd(20))));
  process.stdout.write(c.bgGreenBright(c.bold("Back Now".padEnd(10))));
  process.stdout.write(c.bgMagenta(c.bold("   %".padEnd(9))));
  process.stdout.write(c.bgCyan(c.bold("Diff+".padEnd(9))));
  process.stdout.write(c.bgGreen(c.bold("Best".padEnd(10))));
  process.stdout.write(c.bgMagenta(c.bold("   %".padEnd(9))));
  process.stdout.write(c.bgRedBright(c.bold("Worst".padEnd(10))));
  process.stdout.write(c.bgBlueBright(c.bold("Start".padEnd(10))));
  process.stdout.write(c.bgMagenta(c.bold("   %".padEnd(9))));

  process.stdout.write(c.bgYellowBright(c.bold("SP Diff".padEnd(10))));
  process.stdout.write(c.bgWhiteBright(c.bold("SP Best".padEnd(10))));
  process.stdout.write(c.bgYellow(c.bold("Sigma".padEnd(10))));
  process.stdout.write(c.bgGreen(c.bold("SP Sigma".padEnd(10))));

  process.stdout.write("\r\n");

  let totelPercent = 0;
  let bestTotalPercent = 0;
  let startTotalPercent = 0;

  results.map((e) => {
    const runnerName = e.runnerName?.text;

    const runner: IRunner = race.results[runnerName] ?? {
      runnerName: { text: runnerName },
      prices: [],
    };

    race.results[runnerName] = runner;

    process.stdout.write(eraseLine);
    process.stdout.write(c.whiteBright(c.underline(runnerName.padEnd(20))));

    if (winner === runnerName) {
      process.stdout.write(
        c.whiteBright(c.underline("************ WINNER ************"))
      );
    }

    const backPrice = e.prices[2]?.prices.price;

    if (backPrice) {
      if (!runner.bestBack || Number(backPrice) > runner.bestBack) {
        runner.bestBack = Number(backPrice);
      }

      if (!runner.worstBack || Number(backPrice) < runner.worstBack) {
        runner.worstBack = Number(backPrice);
      }

      if (!runner.startBack) {
        runner.startBack = Number(backPrice);
      }

      const spdiff = Number(backPrice) - runner.startBack;
      const spbest = runner.bestBack - runner.startBack;

      const spbestSigma = findIndexDifference(
        runner.bestBack,
        runner.startBack
      );

      const sigma = findIndexDifference(Number(backPrice), runner.startBack);

      const backPercent = backPrice ? 100 / Number(backPrice) : 0;
      totelPercent += backPercent;
      const backPct = String(backPercent.toFixed(2));

      const bestPercent = backPrice ? 100 / runner.bestBack : 0;
      bestTotalPercent += bestPercent;
      const bestPct = String(bestPercent.toFixed(2));

      const startPercent = runner.startBack ? 100 / runner.startBack : 0;
      startTotalPercent += startPercent;
      const startPct = String(startPercent.toFixed(2));

      const diff = runner.bestBack - Number(backPrice);

      const formattedBackPrice = c.greenBright(backPrice?.padStart(10));
      const formattedBackPct = c.magenta(backPct.padStart(8) + "%");
      const formattedStartPrice = c.blueBright(
        String(runner.startBack ?? "0").padStart(10)
      );
      const formattedStartPercent = c.magenta(startPct.padStart(8) + "%");

      const formattedDiff = c.greenBright("+" + diff.toFixed(2).padStart(8));

      const formattedBestPrice = c.green(String(runner.bestBack).padStart(10));
      const formattedBestPercent = c.magenta(bestPct.padStart(8) + "%");

      const formattedWorstPrice = c.red(String(runner.worstBack).padStart(10));

      const formattedSpDiff = String(spdiff.toFixed(2)).padStart(10);
      const formattedSpBest = String(spbest.toFixed(2)).padStart(10);
      const formattedspbestSigma = String(spbestSigma.toFixed(0)).padStart(10);

      const formattedSigma = String(sigma.toFixed(0)).padStart(10);

      process.stdout.write(c.underline(formattedBackPrice));
      process.stdout.write(c.underline(formattedBackPct));
      process.stdout.write(c.underline(formattedDiff));
      process.stdout.write(c.underline(formattedBestPrice));
      process.stdout.write(c.underline(formattedBestPercent));
      process.stdout.write(c.underline(formattedWorstPrice));

      process.stdout.write(c.underline(formattedStartPrice));
      process.stdout.write(c.underline(formattedStartPercent));
      if (spdiff > 0) {
        process.stdout.write(c.underline(c.greenBright(formattedSpDiff)));
      } else {
        process.stdout.write(c.underline(c.redBright(formattedSpDiff)));
      }
      if (spbest > 0) {
        process.stdout.write(c.underline(c.greenBright(formattedSpBest)));
      } else {
        process.stdout.write(c.underline(c.redBright(formattedSpBest)));
      }
      if (sigma > 0) {
        process.stdout.write(c.underline(c.greenBright(formattedSigma)));
      } else {
        process.stdout.write(c.underline(c.redBright(formattedSigma)));
      }
      if (spbestSigma > 0) {
        process.stdout.write(c.underline(c.greenBright(formattedspbestSigma)));
      } else {
        process.stdout.write(c.underline(c.redBright(formattedspbestSigma)));
      }
    }

    process.stdout.write("\n\r");
  });

  process.stdout.write(eraseLine + "\n\r");

  process.stdout.write(eraseLine);
  process.stdout.write("".padEnd(30));
  process.stdout.write(c.magenta(totelPercent.toFixed(2).padStart(8)));
  process.stdout.write(c.magenta("%").padEnd(30));

  process.stdout.write(c.magenta(bestTotalPercent.toFixed(2).padStart(8)));
  process.stdout.write(c.magenta("%").padEnd(30));

  process.stdout.write(c.magenta(startTotalPercent.toFixed(2).padStart(8)));
  process.stdout.write(c.magenta("%").padEnd(30));

  process.stdout.write(winner + "\n\r");

  process.stdout.write(eraseLine + "\n\r");
  process.stdout.write(eraseLine + "\n\r");
};
