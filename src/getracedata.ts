import { IPlayRaceOutput, IRaceTime, IRunner } from "./interfaces";

export const getRaceData = async (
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

  let isSuspended = false;

  const suspended = await page1.$("div.suspended");

  if (suspended) {
    isSuspended = true;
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
            const button = element.getElementsByTagName("button");
            return {
              price: lables[0].innerText,
              size: lables[1].innerText,
              type: element.getAttribute("type"),
              pressed: button[0].getAttribute("is-pressed") === "true",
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

  race.status = status;

  const results: IRunner[] = await Promise.all(unresolvedPromises);

  const output = {
    winner,
    isSuspended,
    race,
    results,
    name,
    status,
  };

  if (!race.results) {
    race.results = {};
  }

  return output;
};
