import * as c from "ansi-colors";
import { frames } from "./constants";

let i = 0;

export const statusBar = (messageText: string) => {
  process.stdout.write("\r");
  for (let x = 0; x < 80; x++) {
    process.stdout.write(" ");
  }
  process.stdout.write("\r");

  if (i < frames.length) {
    process.stdout.write(c.blueBright(c.bold(frames[i])));
    i++;
    if (i >= frames.length) {
      i = 0;
    }
  } else {
    i = 0;
  }
  process.stdout.write(messageText);
};
