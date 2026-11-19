
import { rgbToRgba } from "../../../../color/color.js";
import { hsvaToRgba, hsvToRgb, rgb2hsv } from "../../../../common.js";
import { clamp } from "../../../../util/func.js";
import { addVectors, multiplyVectorByScalar, multiplyVectorByScalarCopy, multiplyVectors, multiplyVectorsDest } from "../../../../util/vector.js";
import { Square } from "./Square.js";

export class LiveSquare extends Square {
    constructor(posX, posY, materialConfig) {
        super(posX, posY);
        this.PID = 11;
        this.lfr = 1;
        this.processMaterialConfig(materialConfig);
        this.processColor();
    }

    processMaterialConfig(materialConfig) {
        this.gravity = true;
    }
    update(box, planeManager) {
        super.update(box, planeManager);
        this.gravityPhysics(box, planeManager);
        this.processLighting(box);

    }
    render(planeManager) {
        if (planeManager.mcc.live.visibilityMask & 1 == 1)
        super.render(planeManager);
    }

    processColor() {
        this.colorRgb = [25, 173, 173];
    }

    processLighting(box) {
        this.renderColor = rgbToRgba(...multiplyVectorsDest(this.colorRgb, box.lighting, this.renderColorRgb), this.opacity);
    }

    randomize() {
        let rand1 = (Math.random() - 0.5) * 0.4;
        let rand2 = (Math.random() - 0.5) * 0.4;
        let rand3 = (Math.random() - 0.5) * 0.4;
        this.clay *= (1 + rand1);
        this.silt *= (1 + rand2);
        this.sand *= (1 + rand3);
        let sum = this.clay + this.silt + this.sand;
        this.clay *= (1 / sum);
        this.silt *= (1 / sum);
        this.sand *= (1 / sum);
        this.clay = clamp(this.clay);
        this.silt = clamp(this.silt, 0, 1 - this.clay);
        this.sand = 1 - (this.clay + this.silt);

    }

    gravityPhysics(box, plane) {
        if (!this.gravity) {
            return;
        }
        let nbBot = box.nbBot(plane, true);
        if (nbBot.squares[this.PID] == null) {
            plane.move(this, nbBot, box)
            this.posY += 1;
        }


    }

}   