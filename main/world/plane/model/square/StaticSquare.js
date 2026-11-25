import { rgbToRgba } from "../../../../color/color.js";
import { PID_STATIC_SQUARE } from "../../const/squarePID.js";
import { Square } from "./Square.js";

export class StaticSquare extends Square {
    constructor(posX, posY, color) {
        super(posX, posY);
        this.PID = PID_STATIC_SQUARE;
        this.renderColor = structuredClone(color);
        this.renderColorRgba = rgbToRgba(...color);
    }

    update(box, plane) {
    }

    updateColor() {
        this.renderColorRgba = rgbToRgba(...this.renderColor);
    }
    
    render(planeManager) {
        planeManager.canvasManager.context.fillStyle = this.renderColorRgba;
        planeManager.canvasManager.renderSquare2D(this.posX, this.posY, this.width, this.height);
    }
}