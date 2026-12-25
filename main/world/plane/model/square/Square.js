import { hsvToHex } from "../../../../color/color.js";
import { PID_SQUARE } from "../../const/squarePID.js";

export class Square {
    constructor(posX, posY) {
        this.pid = PID_SQUARE;
        this.pos = [posX, posY];
        this.opacity = 1;
        this.width = 1;
        this.height = 1;
        this.materialColor = [173, 25, 173];
        this.renderColorRgb = [0, 0, 0];
        this.renderColor = "rgba(173, 25, 173, 0.5)";
        this.lfr = 0;
        this.lastTick = Date.now();
    }

    align(alignFunc) {
        this.pos[0] = alignFunc(this.pos[0]);
        this.pos[1] = alignFunc(this.pos[1]);
    }

    destroy() {
    }

    update(box) {
        if (this.lastTick != box.plane.planeManager.mainManager.timeManager.curDate) {
            this.lastTick = box.plane.planeManager.mainManager.timeManager.curDate;
            return true;
        }
        return false;
    }
    render(planeManager, box) {
        planeManager.canvasManager.context.fillStyle = this.renderColor;
        planeManager.canvasManager.renderSquare2D(this.pos[0], this.pos[1] + (1 - this.height), this.width, this.height);
        if (this.text != null) {
            this.renderText(planeManager, this.text)
        }
    }
    renderText(planeManager, text) {
        planeManager.canvasManager.context.fillStyle = hsvToHex(0, 0, 0);
        planeManager.canvasManager.renderText(this.pos[0] + .5, this.pos[1] + .5, this.height / 2, "" + text);
    }
}