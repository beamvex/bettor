import { chromium, BrowserContext } from "playwright";

export const launchBrowser = async (): Promise<BrowserContext> => {
  const browser = await chromium.connectOverCDP("http://localhost:9222", {});
  return browser.contexts()[0];
};
