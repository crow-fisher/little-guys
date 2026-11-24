import { hsvToHex } from "../../../../color/color.js";
import { PID_SQUARE } from "../../const/squarePID.js";

export class Square {
    constructor(posX, posY) {
        this.PID = PID_SQUARE;
        this.posX = posX;
        this.posY = posY;
        this.opacity = 1;
        this.width = 1;
        this.height = 1;
        this.colorRgb = [173, 25, 173];
        this.renderColorRgb = [0, 0, 0];
        this.renderColor = "rgba(173, 25, 173, 0.5)";
        this.lfr = 0;
        this.lastTick = Date.now();
    }


    destroy() {
        Object.keys(this).forEach((key) => this[key] = null);
    }

    update(box) {
        this.lastTick = box.plane.planeManager.mainManager.timeManager.curDate;
    }
    render(planeManager) {
        planeManager.canvasManager.context.fillStyle = this.renderColor;
        planeManager.canvasManager.renderSquare2D(this.posX, this.posY, this.width, this.height);
        if (this.text != null) {
            this.renderText(planeManager, this.text)
        }
    }
    renderText(planeManager, text) {
        planeManager.canvasManager.context.fillStyle = hsvToHex(0, 0, 0);
        planeManager.canvasManager.renderText(this.posX + .5, this.posY + .5, this.height / 2, "" + text);
    }
}