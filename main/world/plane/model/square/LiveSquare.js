
import { rgbToRgba } from "../../../../color/color.js";
import { addVec2Dest, multiplyVectorByScalar, multiplyVectorByScalarDest, multiplyVectorsDest } from "../../../../util/vector.js";
import { PID_LIVE_SQUARE } from "../../const/squarePID.js";
import { Square } from "./Square.js";

export class LiveSquare extends Square {
    constructor(posX, posY, materialConfig) {
        super(posX, posY);
        this.gravity = true;
        this.height = 1;
        this.PID = PID_LIVE_SQUARE;
        this.lfr = 1;
        this.speed = [0, 0];
        this.speedTick = [0, 0];
        this.speedEnd = [0, 0];
        this.processMaterialConfig(materialConfig);
    }

    processMaterialConfig(materialConfig) {
        this.gravity = true;
        this.grounded = true;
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
        if (!this.gravity) {
            return;
        }

        if (this.grounded) {
            this.grounded = false;
        }

        
        multiplyVectorByScalarDest(this.speed, box.plane.planeManager.mainManager.timeManager.dt, this.speedTick)
        addVec2Dest([this.posX, this.posY], this.speedTick, this.speedEnd);

        let next = box.plane.getBox(...this.speedEnd, true);
        let nextColSq = next.squares.get(this.PID) ?? next.squares.get(Math.floor(this.PID));

        if (next == box) {
            this.posX = this.speedEnd[0];
            this.posY = this.speedEnd[1];
        } else {
            if (nextColSq == null) {
                this.posX = this.speedEnd[0];
                this.posY = this.speedEnd[1];
                box.plane.move(this, box, next);
            } else {
                if (nextColSq.grounded || !nextColSq.gravity) {
                    this.speed = [0, 0];
                    this.posY = Math.ceil(this.posY);
                    this.grounded = true;
                    return;
                } else {
                    multiplyVectorByScalar(this.speed, .8);
                    return;
                }
            }
        }
        this.speed[1] += .01;
    }
}