import { Page } from "playwright";

export interface IRaceTime {
  href: string;
  text: string;
  hours: number;
  minutes: number;
  raceTime?: Date;
  raceStartTime?: Date;
  page?: Page;
}
