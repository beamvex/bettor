import { readCSVSync, writeCSVSync } from "./utils";

export function calcData() {

    const inData = readCSVSync("data/2024/07/27/18_53 Central Park.csv");



    writeCSVSync("data/2024/07/27/18_53 Central Park_calced.csv", inData);

}