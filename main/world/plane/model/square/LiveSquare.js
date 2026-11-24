
import { rgbToRgba } from "../../../../color/color.js";
import { addVec2Dest, addVec3Dest, copyVecValue, multiplyVectorByScalarDest, multiplyVectorsDest, normalizeVec2Dest } from "../../../../util/vector.js";
import { Square } from "./Square.js";

export class LiveSquare extends Square {
    constructor(posX, posY, materialConfig) {
        super(posX, posY);
        this.gravity = true;
        this.PID = 2.0;
        this.lfr = 1;
        this.speed = [0, 0];
        this.speedNorm = [0, 0];
        this.speedTick = [0, 0];
        this.speedEnd = [0, 0];
        this.grounded = false;
        this.processMaterialConfig(materialConfig);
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

    gravityPhysics(box) {
        if (this.grounded) {
            return;
        }
        if (!this.gravity) {
            this.grounded = true;
            return;
        }
        this.speed[1] += .001;

        normalizeVec2Dest([this.posX, this.posY], this.speedNorm);
        multiplyVectorByScalarDest(this.speed, box.plane.planeManager.mainManager.timeManager.dt, this.speedTick)
        addVec2Dest([this.posX, this.posY], this.speedTick, this.speedEnd);

        let next = box.plane.getBox(...this.speedEnd, true);
        let nextColSq = next.squares.get(this.PID) ?? next.squares.get(Math.floor(this.PID));

        if (next == box) {
            this.posX = this.speedEnd[0];
            this.posY = this.speedEnd[1];
        } else {
            if (nextColSq?.grounded) {
                this.grounded = true;
                this.speed = [0, 0];
            } else {
                this.posX = this.speedEnd[0];
                this.posY = this.speedEnd[1];
                box.plane.move(this, box, next);
            }

        }


        // if (nextColSq) {
        //     if (!nextColSq.gravity) {
        //         this.grounded = true;
        //     } else {
        //         // this.posX = this.speedEnd[0] * .1 + .90 * Math.floor(this.posX) + Math.min(this.posX % 1, nextColSq.posX % 1)
        //         this.posY = this.posY;
        //         this.speed[1] = Math.min(this.speed[1], nextColSq.speed[1]);
        //     }
        // } else {
        //     this.posX = this.speedEnd[0];
        //     this.posY = this.speedEnd[1];
        // }

    }




}   