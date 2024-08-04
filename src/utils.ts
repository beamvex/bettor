import * as fs from "fs";
import * as path from "path";

export const ODDS_SEQUENCE: number[] = [
  1.01, 1.02, 1.03, 1.04, 1.05, 1.06, 1.07, 1.08, 1.09, 1.1, 1.11, 1.12, 1.13,
  1.14, 1.15, 1.16, 1.17, 1.18, 1.19, 1.2, 1.21, 1.22, 1.23, 1.24, 1.25, 1.26,
  1.27, 1.28, 1.29, 1.3, 1.31, 1.32, 1.33, 1.34, 1.35, 1.36, 1.37, 1.38, 1.39,
  1.4, 1.41, 1.42, 1.43, 1.44, 1.45, 1.46, 1.47, 1.48, 1.49, 1.5, 1.51, 1.52,
  1.53, 1.54, 1.55, 1.56, 1.57, 1.58, 1.59, 1.6, 1.61, 1.62, 1.63, 1.64, 1.65,
  1.66, 1.67, 1.68, 1.69, 1.7, 1.71, 1.72, 1.73, 1.74, 1.75, 1.76, 1.77, 1.78,
  1.79, 1.8, 1.81, 1.82, 1.83, 1.84, 1.85, 1.86, 1.87, 1.88, 1.89, 1.9, 1.91,
  1.92, 1.93, 1.94, 1.95, 1.96, 1.97, 1.98, 1.99, 2, 2.02, 2.04, 2.06, 2.08,
  2.1, 2.12, 2.14, 2.16, 2.18, 2.2, 2.22, 2.24, 2.26, 2.28, 2.3, 2.32, 2.34,
  2.36, 2.38, 2.4, 2.42, 2.44, 2.46, 2.48, 2.5, 2.52, 2.54, 2.56, 2.58, 2.6,
  2.62, 2.64, 2.66, 2.68, 2.7, 2.72, 2.74, 2.76, 2.78, 2.8, 2.82, 2.84, 2.86,
  2.88, 2.9, 2.92, 2.94, 2.96, 2.98, 3, 3.05, 3.1, 3.15, 3.2, 3.25, 3.3, 3.35,
  3.4, 3.45, 3.5, 3.55, 3.6, 3.65, 3.7, 3.75, 3.8, 3.85, 3.9, 3.95, 4, 4.1, 4.2,
  4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 5, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8,
  5.9, 6, 6.2, 6.4, 6.6, 6.8, 7, 7.2, 7.4, 7.6, 7.8, 8, 8.2, 8.4, 8.6, 8.8, 9,
  9.2, 9.4, 9.6, 9.8, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15,
  15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20, 21, 22, 23, 24, 25, 26, 27,
  28, 29, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 55, 60, 65, 70, 75, 80,
  85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220,
  230, 240, 250, 260, 270, 280, 290, 300, 310, 320, 330, 340, 350, 360, 370,
  380, 390, 400, 410, 420, 430, 440, 450, 460, 470, 480, 490, 500, 510, 520,
  530, 540, 550, 560, 570, 580, 590, 600, 610, 620, 630, 640, 650, 660, 670,
  680, 690, 700, 710, 720, 730, 740, 750, 760, 770, 780, 790, 800, 810, 820,
  830, 840, 850, 860, 870, 880, 890, 900, 910, 920, 930, 940, 950, 960, 970,
  980, 990, 1000,
];

const filePath = path.join(__dirname, "data.json");

/**
 * Finds the index of a number in the ODDS_SEQUENCE array.
 * @param value - The number to find.
 * @returns The index of the number in the sequence, or -1 if not found.
 */
export function findNumberIndex(value: number): number {
  return ODDS_SEQUENCE.indexOf(value);
}

export function findNextInSequence(num: number, steps: number): number | null {
  let low = 0;
  let high = ODDS_SEQUENCE.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (ODDS_SEQUENCE[mid] <= num) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  let targetIndex = low + steps;

  if (targetIndex >= 0 && targetIndex < ODDS_SEQUENCE.length) {
    return ODDS_SEQUENCE[targetIndex];
  } else {
    return null;
  }
}

// Function to read JSON file
export function readJsonFileSync(file: string): any {
  try {
    const data = fs.readFileSync(file, "utf8");
    return JSON.parse(data, dateReviver);
  } catch (err) {
    console.error(`Error reading file from disk: ${err}`);
    return null;
  }
}

// Function to reviver dates from JSON
function dateReviver(key: string, value: any): any {
  if (key === "page") {
    return undefined;
  }
  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(value)
  ) {
    return new Date(value);
  }
  return value;
}

// Function to write JSON file
export function writeJsonFileSync(file: string, data: any): void {
  try {
    const json = JSON.stringify(data, dataStripper, 2);
    fs.writeFileSync(file, json, "utf8");
  } catch (err) {
    console.error(`Error writing file to disk: ${err}`);
  }
}

function dataStripper(key: string, value: any): any {
  if (key === "page") {
    return undefined;
  }
  return value;
}

export function createNestedFoldersByDate(basePath: string): string {
  // Get the current date
  const now = new Date();
  const year = now.getFullYear().toString();
  const month = (now.getMonth() + 1).toString().padStart(2, "0");
  const day = now.getDate().toString().padStart(2, "0");

  // Construct the nested folder path
  const folderPath = path.join(basePath, year, month, day);

  // Check if the directory already exists
  if (!fs.existsSync(folderPath)) {
    // Create the directory
    fs.mkdirSync(folderPath, { recursive: true });
    //console.log(`Folder created at: ${folderPath}`);
  } else {
    //console.log(`Folder already exists at: ${folderPath}`);
  }

  return folderPath;
}

// Function to write a JSON file in the specified folder
export function writeJsonToFile(
  folderPath: string,
  fileName: string,
  data: object
): void {
  const filePath = path.join(folderPath, fileName);

  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
    console.log(`File written successfully at ${filePath}`);
  } catch (err) {
    console.error(`Error writing file at ${filePath}:`, err);
  }
}

// Function to read all JSON files from a folder and parse them into an array of objects
export function readJsonFilesFromFolder(folderPath: string): object[] {
  const jsonObjects: object[] = [];

  // Read all files in the folder
  const files = fs.readdirSync(folderPath);

  // Filter JSON files and read them
  files.forEach((file) => {
    if (path.extname(file) === ".json") {
      const filePath = path.join(folderPath, file);
      try {
        const fileContents = fs.readFileSync(filePath, "utf8");
        const jsonObject = JSON.parse(fileContents);
        jsonObjects.push(jsonObject);
      } catch (err) {
        console.error(`Error reading or parsing file ${filePath}:`, err);
      }
    }
  });

  return jsonObjects;
}

export const getTimeString = (now: Date): string => {
  // Custom options for time formatting
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false, // 24-hour format
  };

  // Get the customized time part of the date
  const customTimeString = now.toLocaleTimeString(undefined, options);
  return customTimeString;
};

export const getRemainTime = (date1: Date, date2: Date): string => {
  const remainMillis = date1.getTime() - date2.getTime();
  const remainSecs = Math.floor((remainMillis / 1000) % 60);
  const remainMins = Math.floor(remainMillis / 1000 / 60);
  const remainTime = `${String(remainMins).padStart(2, "0")}:${String(
    remainSecs
  ).padStart(2, "0")}`;
  return remainTime;
};

export function findIndexDifference(num1: number, num2: number): number {
  const index1 = ODDS_SEQUENCE.indexOf(num1);
  const index2 = ODDS_SEQUENCE.indexOf(num2);

  if (index1 === -1) return 1000;
  if (index2 === -1) return 1000;

  return Math.abs(index1 - index2);
}

export const addMinutes = (date: Date, minutes: number): Date => {
  return new Date(date.getTime() + minutes * 60000);
};

/**
 * Appends data to a file synchronously. If the file does not exist, writes a first line before appending the data.
 * @param filePath - The path to the file.
 * @param data - The data to append.
 * @param firstLine - The first line to write if the file does not exist.
 */
export function appendToFileSync(
  filePath: string,
  data: string,
  firstLine: string,
  blat: boolean = false
): void {
  try {
    if (!fs.existsSync(filePath) || blat) {
      // File does not exist, write the first line
      fs.writeFileSync(filePath, firstLine + "\n", "utf8");
      //console.log(`File ${filePath} created with the first line.`);
    }

    // Append the additional data
    fs.appendFileSync(filePath, data + "\n", "utf8");
    //console.log(`Data successfully appended to ${filePath}`);
  } catch (error) {
    console.error(`Failed to append data to ${filePath}:`, error);
  }
}

/**
 * Checks if a string can be converted to a number.
 * @param value - The string to check.
 * @returns True if the string can be converted to a number, false otherwise.
 */
function canBeNumber(value: string): boolean {
  if (typeof value !== "string") {
    return false;
  }

  // Attempt to convert the string to a number
  const number = Number(value);

  // Check if the result is a valid number
  return !isNaN(number);
}

/**
 * Reads and parses a CSV file synchronously.
 * @param filePath - The path to the CSV file.
 * @returns An array of objects representing the CSV rows.
 */
export function readCSVSync(filePath: string): object[] {
  // Read the file content
  const fileContent = fs.readFileSync(filePath, "utf8");

  // Split the content by line
  const lines = fileContent.split("\n");

  // Get the headers (first line)
  const headers = lines[0].split(",");

  // Process each line except the first one (headers)
  const records = lines.slice(1).map((line) => {
    const values = line.split(",");
    const record: { [key: string]: string | number } = {};

    headers.forEach((header, index) => {
      if (values[index]) {
        const value = values[index].trim();

        if (canBeNumber(value)) {
          record[header.trim()] = Number(value);
        } else {
          record[header.trim()] = values[index].trim();
        }
      } else {
        record[header.trim()] = "";
      }
    });

    return record;
  });

  return records;
}

/**
 * Converts an array of objects to a CSV formatted string.
 * @param data - The array of objects to convert.
 * @returns The CSV formatted string.
 */
function convertToCSV(data: object[]): string {
  if (data.length === 0) {
    return "";
  }

  // Extract headers
  const headers = Object.keys(data[0]);

  // Convert each object to a CSV row
  const rows = data.map((obj) =>
    headers
      .map((header) => {
        const value = obj[header as keyof typeof obj];
        return typeof value === "string"
          ? `"${(value as string).replace(/"/g, '""')}"`
          : value;
      })
      .join(",")
  );

  // Join headers and rows
  return [headers.join(","), ...rows].join("\n");
}

/**
 * Writes an array of objects to a CSV file synchronously.
 * @param filePath - The path to the CSV file.
 * @param data - The array of objects to write.
 */
export function writeCSVSync(filePath: string, data: object[]): void {
  const csvContent = convertToCSV(data);

  try {
    fs.writeFileSync(filePath, csvContent, "utf8");
    console.log(`CSV successfully written to ${filePath}`);
  } catch (error) {
    console.error(`Failed to write CSV to ${filePath}:`, error);
  }
}

// Function to read all JSON files from a folder and parse them into an array of objects
export function readFilesFromFolderCallback(
  folderPath: string,
  callback: (file: string) => void
): void {
  const jsonObjects: object[] = [];

  // Read all files in the folder
  const files = fs.readdirSync(folderPath);

  // Filter JSON files and read them
  files.forEach((file) => {
    if (path.extname(file) === ".csv") {
      const filePath = path.join(folderPath, file);
      callback(filePath);
    }
  });
}

/**
 * Checks if a string ends with a given substring.
 * @param str - The string to check.
 * @param searchString - The substring to look for at the end of `str`.
 * @param position - Optional. The position in `str` at which to end the search. Defaults to `str.length`.
 * @returns True if `str` ends with `searchString`, false otherwise.
 */
export function endsWith(
  str: string,
  searchString: string,
  position?: number
): boolean {
  const strLength = str.length;
  const searchStringLength = searchString.length;

  // Default position is the end of the string
  if (position === undefined || position > strLength) {
    position = strLength;
  }

  // Calculate the start position of the search string within the main string
  const start = position - searchStringLength;

  // If start is negative, searchString is longer than the part of str we are checking
  if (start < 0) {
    return false;
  }

  // Check if the substring from start to the end of str matches searchString
  return str.substring(start, position) === searchString;
}
