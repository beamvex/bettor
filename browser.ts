import { firefox, Page, BrowserContext } from "playwright";

export const launchBrowser = async (): Promise<BrowserContext> => {
  const browser = await firefox.launchPersistentContext("./ffox-data", {
    headless: false,
    args: [],
  });
  return browser;
};
