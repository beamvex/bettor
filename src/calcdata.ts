import {
    endsWith,
    findIndexDifference,
    readCSVSync,
    readFilesFromFolderCallback,
    writeCSVSync,
} from "./utils";
import * as c from "ansi-colors";


export function calcData() {


    readFilesFromFolderCallback("data/2024/07/29/", (file) => {

        const inData = readCSVSync(file);

        console.log(c.greenBright(file));

        inData.map((row, i) => {
            if (i === inData.length - 5) {
                Object.keys(row).map((key, j) => {
                    if (endsWith(key, ' SP')) {
                        const SP = row[key];
                        const BP = row[key.replace(" SP", " BP")]
                        const CP = row[key.replace(" SP", "")]

                        console.log(key, c.blueBright(CP), SP, BP, c.redBright(findIndexDifference(BP, SP).toFixed(0)), c.redBright(findIndexDifference(CP, SP).toFixed(0)))
                    }

                })

            }
        });

    });




}


calcData();