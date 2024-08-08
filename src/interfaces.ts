import { Locator, Page } from "playwright";

export interface IRaceTime {
  totalBackPercent?: number;
  totalLayPercent?: number;
  totalIdealPercent?: number;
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
  pressed: boolean;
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
  race: IRaceTime;
  results: IRunner[];
  name?: string;
  isSuspended?: boolean;
  status?: string;
}
