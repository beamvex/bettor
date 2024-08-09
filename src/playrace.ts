import { IPlayRaceOutput, IRaceTime, IRunner } from "./interfaces";
import { findNextInSequence } from "./utils";
import { getRaceData } from "./getracedata";
import { logRaceToConole } from "./lograceconsole";
import { ayncMap } from "./looper";

export const playRace = async (race: IRaceTime): Promise<IPlayRaceOutput> => {
  const raceOutput = await getRaceData(race);

  const tableData: Record<string, string>[] = [];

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

        const tr: Record<string, string> = {};

        tr.name = result.runnerName.text;

        tableData.push(tr);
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
      await footer.evaluate((element, data) => {
        function createOrUpdateTable(
          data,
          parentElement,
          tableId = "dynamicTable"
        ) {
          if (!Array.isArray(data) || data.length === 0) {
            console.error("Invalid data provided. Must be a non-empty array.");
            return;
          }

          // Ensure the parentElement exists
          if (!parentElement || !(parentElement instanceof HTMLElement)) {
            console.error("Invalid parent element provided.");
            return;
          }

          let table: HTMLTableElement = parentElement.querySelector(
            `#${tableId}`
          );

          // If the table doesn't exist, create it
          if (!table) {
            table = document.createElement("table");
            table.setAttribute("id", tableId);
            parentElement.appendChild(table);
          }

          // Get the headers from the data (keys of the first object)
          const headers = Object.keys(data[0]);

          // Update or create the header row
          let headerRow = table.querySelector("tr");
          if (!headerRow) {
            headerRow = document.createElement("tr");
            table.appendChild(headerRow);
          }

          // Adjust the number of header cells to match the data
          while (headerRow.cells.length > headers.length) {
            headerRow.deleteCell(-1);
          }
          while (headerRow.cells.length < headers.length) {
            const headerCell = document.createElement("th");
            headerRow.appendChild(headerCell);
          }

          // Update the header cells' content
          headers.forEach((headerText, i) => {
            headerRow.cells[i].textContent = headerText;
          });

          // Adjust the number of rows to match the data
          while (table.rows.length - 1 > data.length) {
            table.deleteRow(-1);
          }
          while (table.rows.length - 1 < data.length) {
            const row = document.createElement("tr");
            table.appendChild(row);
          }

          // Update or create cells for each row and adjust columns
          data.forEach((item, rowIndex) => {
            let row = table.rows[rowIndex + 1];

            // Adjust the number of cells to match the headers
            while (row.cells.length > headers.length) {
              row.deleteCell(-1);
            }
            while (row.cells.length < headers.length) {
              const cell = document.createElement("td");
              row.appendChild(cell);
            }

            // Update the cells with the corresponding data
            headers.forEach((key, cellIndex) => {
              row.cells[cellIndex].textContent =
                item[key] !== undefined ? item[key] : "";
            });
          });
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
          createOrUpdateTable(data, newDiv);
        }

        //newDiv.textContent = "";
      }, tableData);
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
