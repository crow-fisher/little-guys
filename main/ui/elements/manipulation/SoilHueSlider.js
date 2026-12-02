import { WindowElement } from "../../WindowElement.js";

export class SoilHueSlider extends WindowElement {
    constructor(window, sizeXFunc, sizeYFunc) {
        super(window, sizeXFunc, sizeYFunc);
        this.samples = [];
    }
    render(startX, startY) {
        this.window.getContext().fillStyle = "#FF0000";
        this.window.getContext().fillRect(startX, startY, this.sizeXFunc(), this.sizeYFunc());

        for (let i = 0; i < this.sizeXFunc() / 4; i++) {
            // this.samples[i] = this.samples[i] ?? new 
        }
    }
    interact(posX, posY) {

    }
}