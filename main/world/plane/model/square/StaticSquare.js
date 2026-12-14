import { rgbToRgba } from "../../../../color/color.js";
import { PID_STATIC_SQUARE } from "../../const/squarePID.js";
import { Square } from "./Square.js";

export class StaticSquare extends Square {
    constructor(posX, posY, color) {
        super(posX, posY);
        this.pid = PID_STATIC_SQUARE;
        this.materialColor = structuredClone(color);
        this.renderColor = rgbToRgba(...this.materialColor);
    }

    update(box, plane) {
    }

    updateColor() {
        this.renderColor = rgbToRgba(...this.materialColor);
    }
    
}