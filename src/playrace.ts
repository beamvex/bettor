import { IPlayRaceOutput, IRaceTime, IRunner } from "./interfaces";
import { findNextInSequence } from "./utils";
import { getRaceData } from "./getracedata";
import { logRaceToConole } from "./lograceconsole";
import { ayncMap } from "./looper";

export const playRace = async (race: IRaceTime): Promise<IPlayRaceOutput> => {
  const raceOutput = await getRaceData(race);

  if (calcRaceDetails(raceOutput.results, race)) {
    logRaceToConole(race, raceOutput);

    if (raceOutput.status.trim() !== "Closed") {
      const page = race.page;

      let backAll = false;

      let highest = 0;

      raceOutput.results.map((result) => {
        const pressed = result.prices[2]
          ? result.prices[2].prices.pressed
          : false;

        const backPrice = result.prices[2]?.prices.price;

        const idealBack = findNextInSequence(Number(backPrice), 1);

        if (idealBack > highest) {
          highest = idealBack;
        }

        if (!pressed) {
          backAll = true;
        }
      });

      // Find the button by class name and click it
      if (backAll && !raceOutput.isSuspended) {
        await page.locator(".rh-back-all").click();
      }

      const runners = await page.locator(`betslip-editable-bet`).all();

      const results = await ayncMap(runners, async (runner) => {
        const divLoc = await runner.locator(`div`).all();

        if (divLoc) {
          const runnerName = await divLoc[0].evaluate((element) => {
            if (element instanceof HTMLElement) {
              const raw = element.innerText;

              const runnerName = raw.substring(raw.indexOf(" ") + 1);

              return runnerName;
            }
          });

          let runnerData;

          raceOutput.results.map((result) => {
            if (result.runnerName.text === runnerName) {
              runnerData = result;
            }
          });

          if (runnerData) {
            const backPrice = runnerData.prices[2]?.prices.price;

            const idealBack = findNextInSequence(Number(backPrice), 1);

            const idealPercent = backPrice ? highest / Number(idealBack) : 0;

            const inputLoc = await runner.locator(`input`).all();
            await inputLoc[0].fill(idealBack.toString());
            await inputLoc[1].fill(idealPercent.toFixed(2));
          }

          return {
            runnerName,
          };
        }
      });
    }

    const footer = race.page.locator("div.ssc-fbtm").first();

    if (footer) {
      await footer.evaluate((element) => {
        function createTable(div) {
          // Create a table element
          const table = document.createElement("table");
          table.setAttribute("id", "myTable"); // Set an ID for the table

          // Create a header row
          const headerRow = document.createElement("tr");

          const headers = ["Name", "Age", "Occupation"];
          headers.forEach((headerText) => {
            const header = document.createElement("th");
            header.textContent = headerText;
            headerRow.appendChild(header);
          });

          table.appendChild(headerRow);

          // Create some data rows
          const data = [
            { name: "John Doe", age: "30", occupation: "Engineer" },
            { name: "Jane Smith", age: "25", occupation: "Designer" },
            { name: "Emily Johnson", age: "35", occupation: "Manager" },
          ];

          data.forEach((item) => {
            const row = document.createElement("tr");

            Object.values(item).forEach((text) => {
              const cell = document.createElement("td");
              cell.textContent = text;
              row.appendChild(cell);
            });

            table.appendChild(row);
          });

          // Append the table to the body or a specific element
          div.appendChild(table);
        }

        let newDiv;

        for (let i = 0; i < element.children.length; i++) {
          if (element.children[i].className === "bettorTable") {
            newDiv = element.children[i];
          }
        }
        if (!newDiv) {
          newDiv = document.createElement("div");
          newDiv.className = "bettorTable";
          element.appendChild(newDiv);
        }

        let table = document.getElementById("myTable");

        if (!table) {
          createTable(newDiv);
        }

        //newDiv.textContent = "";
      });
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
