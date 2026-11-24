
import { rgbToRgba } from "../../../../color/color.js";
import { clamp } from "../../../../util/func.js";
import { getVec2Length, multiplyVectorsDest } from "../../../../util/vector.js";
import { Square } from "./Square.js";

export class LiveSquare extends Square {
    constructor(posX, posY, materialConfig) {
        super(posX, posY);
        this.gravity = true;
        this.PID = 2.0;
        this.lfr = 1;
        this.speed = [0, 0];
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

    gravityPhysics(box) {
        if (!this.gravity) {
            this.grounded = true;
            return;
        }

        this.speed[1] += .001;

        this.posX += this.speed[0];
        this.posY += this.speed[1];
        
    }


}   