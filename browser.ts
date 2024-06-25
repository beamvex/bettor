import { chromium, Page, BrowserContext } from "playwright";

export const launchBrowser = async (): Promise<BrowserContext> => {
  const browser = await chromium.launchPersistentContext("./chrome-data", {
    headless: false,
    args: [],
  });
  return browser;
};
