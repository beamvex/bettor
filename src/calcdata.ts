import { clearScreen } from "./ansi";
import { mainLooper } from "./looper";
import {
    endsWith,
    findIndexDifference,
    findInSequence,
    readCSVSync,
    readFilesFromFolderCallback,
    writeCSVSync,
} from "./utils";
import * as c from "ansi-colors";


export async function calcData() {

    let m = 0;

    await mainLooper(async (): Promise<boolean> => {

        m++;

        if (m > 10) {
            m = 0


            console.log(clearScreen);

            readFilesFromFolderCallback("data/2024/08/03/", (file) => {

                const inData = readCSVSync(file);

                console.log(c.greenBright(file));

                inData.map((row, i) => {
                    if (i === inData.length - 5) {
                        let TSPP = 0;
                        let TBPP = 0;
                        let BTSPP = 0;
                        let FTPP = 0;

                        const arr = [];

                        Object.keys(row).map((key) => {
                            if (endsWith(key, ' SP')) {
                                arr.push({ price: row[key], key });
                            }
                        });

                        const sorted = arr.sort((a, b) => a.price - b.price);

                        sorted.map((elm, j) => {
                            if (endsWith(elm.key, ' SP')) {
                                const SP = elm.price;
                                const BP = row[elm.key.replace(" SP", " BP")]
                                const CP = row[elm.key.replace(" SP", "")]
                                //  SP, BP, c.redBright(findIndexDifference(BP, SP).toFixed(0)), c.redBright(findIndexDifference(CP, SP).toFixed(0))
                                const SPP = (100 / SP);

                                const TP = findInSequence(SP, 1);

                                const bettorSP = SP < 500 ? TP : SP;
                                const bettorSPP = (100 / bettorSP);

                                const color = BP >= bettorSP ? c.bgGreenBright : c.bgRedBright;

                                const FP = BP >= TP ? bettorSP : CP;
                                const FPP = (100 / FP);
                                const BPP = (100 / BP);
                                const CPP = (100 / CP);

                                console.log(elm.key, c.blueBright(SP),
                                    c.greenBright(SPP.toFixed(2)), c.redBright(BPP.toFixed(2)),
                                    (BPP - SPP).toFixed(2));
                                //c.yellowBright(BP), c.magentaBright(CP), BP > SP ? c.greenBright((BP - SP).toFixed(2)) : c.redBright("0"));

                                if (j < sorted.length - 0) {
                                    TSPP += SPP
                                    BTSPP += bettorSPP
                                    FTPP += FPP



                                    TBPP += SPP;
                                } else {
                                    //TSPP += SPP

                                    TBPP += FPP;
                                }

                            }

                        })

                        console.log(TSPP.toFixed(2), TBPP.toFixed(2))

                    }
                });

            });

        }
        return false;
    });


}


calcData();