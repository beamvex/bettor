import * as fs from "fs";
import * as path from "path";

const filePath = path.join(__dirname, "data.json");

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
    const json = JSON.stringify(data, null, 2);
    fs.writeFileSync(file, json, "utf8");
  } catch (err) {
    console.error(`Error writing file to disk: ${err}`);
  }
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
    console.log(`Folder created at: ${folderPath}`);
  } else {
    console.log(`Folder already exists at: ${folderPath}`);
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
