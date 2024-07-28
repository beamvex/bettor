import {
    endsWith,
    readCSVSync,
    readFilesFromFolderCallback,
    writeCSVSync,
} from "./utils";
import * as c from "ansi-colors";


export function calcData() {


    readFilesFromFolderCallback("data/2024/07/28/", (file) => {

        const inData = readCSVSync(file);

        console.log(c.greenBright(file));

        inData.map((row, i) => {
            if (i === inData.length - 3) {
                Object.keys(row).map((key, j) => {
                    if (endsWith(key, ' SP')) {
                        const SP = row[key];
                        const BP = row[key.replace(" SP", " BP")]
                        console.log(key, SP, BP, BP - SP)
                    }

                })

            }
        });

    });




}


calcData();