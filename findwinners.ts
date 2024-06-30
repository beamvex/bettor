import * as c from "ansi-colors";
import { IPlayRaceOutput, IRaceTime } from "./interfaces";
import { launchBrowser } from "./browser";
import { mainLooper } from "./looper";
import {
  createNestedFoldersByDate,
  getTimeString,
  readJsonFilesFromFolder,
} from "./utils";
import { statusBar } from "./statusbar";

const mainFunc = async () => {
  let now = new Date();

  const dayFolder = createNestedFoldersByDate("./data");

  const racesToMonitor: IPlayRaceOutput[] = readJsonFilesFromFolder(
    dayFolder
  ) as IPlayRaceOutput[];

  const browser = await launchBrowser();

  const page = browser.pages()[0];

  if (racesToMonitor?.length > 0) {
    await page.goto(racesToMonitor[0].race.href);
  }

  await mainLooper(async (): Promise<boolean> => {
    now = new Date();

    statusBar(`\t\tWaiting...\t${c.redBright(getTimeString(now))}`);

    return false;
  });

  page.close();

  browser.close();
};

mainFunc();
