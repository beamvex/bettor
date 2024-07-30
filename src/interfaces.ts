import { Locator, Page } from "playwright";

export interface IRaceTime {
  withBuyPercent?: number;
  totalPercent?: number;
  bestTotalPercent?: number;
  startTotalPercent?: number;
  href: string;
  text: string;
  hours: number;
  minutes: number;
  raceTime?: Date;
  raceStartTime?: Date;
  page?: Page;
  results?: Record<string, IRunner>;
  status?: string;
}

export interface IPrice {
  price: string;
  size: string;
  type: string;
}

export interface IRunnerPrices {
  priceButtonLoc: Locator;
  prices: IPrice;
}

export interface IRunner {
  runnerName: {
    text: string;
  };
  prices: IRunnerPrices[];
  bestBack?: number;
  worstBack?: number;
  startBack?: number;
  buyBack?: number;
  currentBack?: number;
}

export interface IPlayRaceOutput {
  winner?: string;
  chosen: IRunner;
  chosenPrice: number;
  race: IRaceTime;
  results: IRunner[];
  name?: string;
}
