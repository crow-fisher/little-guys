import { hexToRgbArr } from "../../../../common.js";
import { LiveSquare } from "./LiveSquare.js";

export class WaterSquare extends LiveSquare {
    constructor(posX, posY, materialConfig) {
        super(posX, posY, materialConfig);
        this.opacity = .2;
        this.lfr = .41;
    }
    processMaterialConfig () {}
    randomize () {}
    processColor () {
        this.colorRgb = [78, 201, 195]
    }

    update(box, planeManager) {
        super.update(box, planeManager);
    }
}