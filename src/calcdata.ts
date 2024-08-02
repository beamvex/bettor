import {
    endsWith,
    findIndexDifference,
    findInSequence,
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
                let TSPP = 0;
                let BTSPP = 0;
                Object.keys(row).map((key, j) => {
                    if (endsWith(key, ' SP')) {
                        const SP = row[key];
                        const BP = row[key.replace(" SP", " BP")]
                        const CP = row[key.replace(" SP", "")]
//  SP, BP, c.redBright(findIndexDifference(BP, SP).toFixed(0)), c.redBright(findIndexDifference(CP, SP).toFixed(0))
                        const SPP = (100/SP);
                        const bettorSP = findInSequence(SP, 1);
                        const bettorSPP = (100/bettorSP);
                        console.log(key, c.blueBright(SP), c.yellow(SPP.toFixed(2)), c.greenBright(String(bettorSP)), c.yellowBright(bettorSPP.toFixed(2)) );
                        TSPP += SPP
                        BTSPP += bettorSPP
                    }

                })

                console.log(TSPP.toFixed(2), BTSPP.toFixed(2))

            }
        });

    });




}


calcData();