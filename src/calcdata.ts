import {
  readCSVSync,
  readFilesFromFolderCallback,
  writeCSVSync,
} from "./utils";

export function calcData() {
  readFilesFromFolderCallback("data/2024/07/27/", (file) => {
    if (file.indexOf("_calced.csv") === -1) {
      const inData = readCSVSync(file);

      let startRow;

      inData.map((row) => {
        let totelPercent = 0;

        Object.keys(row).map((key) => {
          if (key !== "status" && key !== "suspended") {
            const value = row[key];
            totelPercent += 100 / value;
          }
        });

        row["totalPercent"] = totelPercent.toFixed(2);
      });

      writeCSVSync(file.replace(".csv", "_calced.csv"), inData);
    }
  });
}
