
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
        this.grounded = false;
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
            this.grounded = true;
            this.posY = Math.floor(this.posY);
            return;
        }
        let nbBot = box.nbBot(true),
            sqPid = nbBot.squares.get(this.PID),
            sqPidFloor = nbBot.squares.get(Math.floor(this.PID)),
            sqBelow = sqPid ?? sqPidFloor;

        if (sqBelow?.grounded) {
            this.posY = Math.floor(this.posY);
            this.grounded = true;
            return;
        }
        else {
            this.speedY += .01;
        }
        if (Math.ceil(this.speedY + this.posY) != Math.ceil(this.posY)) {
            box.plane.move(this, box, nbBot);
        }
        this.posY += this.speedY;
        // this.text = this.posY;

    }
    _gravityPhysics(box) {
        if (!this.gravity) {
            return;
        }
        let nbBot = box.nbBot(true),
            sqPid = nbBot.squares.get(this.PID),
            sqPidFloor = nbBot.squares.get(Math.floor(this.PID)),
            sqBelow = sqPid ?? sqPidFloor;

        let a = Math.abs(this.speedY);
        let nextY, nextBox, nextSqPid, nextSqPidFloor;
        for (let i = this.speedY; i <= a; i++) {
            nextY = this.posY + i;
            nextBox = box.plane.getBox(this.posX, Math.ceil(nextY), true);
            nextSqPid = nextBox.squares.get(this.PID);
            nextSqPidFloor = nextBox.squares.get(Math.floor(this.PID));
            if (nextBox != box && (nextSqPid ?? nextSqPidFloor)) {
                this.posY = Math.ceil(this.posY);
            } else {
                if ((Math.ceil(nextY) != Math.ceil(this.posY))) {
                    box.plane.move(this, box, nextBox)
                }
            }
            this.posY = nextY;
            if (sqBelow == null) {
                this.speedY += .01;
            } else {
                this.speedY = Math.min(this.speedY + .01, sqBelow.speedY)
            }
            if (!(sqPid ?? sqPidFloor)) {
                this.speedY += .01;
            }
        }

    }

}   