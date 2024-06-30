import * as fs from "fs";
import * as path from "path";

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
