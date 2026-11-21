
import { rgbToRgba } from "../../../../color/color.js";
import { clamp } from "../../../../util/func.js";
import { multiplyVectorsDest } from "../../../../util/vector.js";
import { Square } from "./Square.js";

export class LiveSquare extends Square {
    constructor(posX, posY, materialConfig) {
        super(posX, posY);
        this.gravity = true;
        this.PID = 2.0;
        this.lfr = 1;
        this.speedX = 0;
        this.speedY = 0;
        this.processMaterialConfig(materialConfig);
        this.processColor();
    }

    processMaterialConfig(materialConfig) {
        this.gravity = true;
    }
    update(box) {
        super.update(box);
        this.processLighting(box);
        this.gravityPhysics(box);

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

    gravityPhysics(box) {
        if (!this.gravity) {
            return;
        }
        let nbBot = box.nbBot(true);
        let sqPid, sqPidFloor, sqBelow;
        if ((sqPid = nbBot.squares.get(this.PID)) != null || (sqPidFloor = nbBot.squares.get(Math.floor(this.PID))) != null) {
            sqBelow = sqPid ?? sqPidFloor;
            if (this.speedY > 0 && (this.posY % 1 >= sqBelow.posY % 1)) {
                this.speedY = Math.min(this.speedY, sqBelow.speedY);
            } else {
                this.speedY += .0001 * box.plane.planeManager.mainManager.timeManager.dt;
            }
        } else {
            this.speedY += .0001 * box.plane.planeManager.mainManager.timeManager.dt;
        }
        this.posY += this.speedY * box.plane.planeManager.mainManager.timeManager.dt;
        if (Math.floor(this.posY) != box.posY) {
            box.plane.move(this, nbBot, box)
        }
    }

}   