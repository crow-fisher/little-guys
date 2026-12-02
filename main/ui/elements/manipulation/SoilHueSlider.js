import { hsvToHex, rgbToHex } from "../../../color/color.js";
import { lerp } from "../../../common.js";
import { SoilSquare } from "../../../world/plane/model/square/SoilSquare.js";
import { WindowElement } from "../../WindowElement.js";

export class SoilHueSlider extends WindowElement {
    constructor(window, sizeXFunc, sizeYFunc) {
        super(window, sizeXFunc, sizeYFunc);
        this.samples = [];
    }
    render(startX, startY) {
        this._mc = structuredClone(this.window.component.config().live.materialConfig);
        this._mc.randFactor = 0;

        let nb = 4;
        let w = Math.ceil(this.sizeXFunc() / nb);

        this.hsMin = -50;
        this.hsMax = 50;

        for (let i = 0; i <= nb; i++) {
            this.samples[i] = this.samples[i] ?? new SoilSquare();
        }

        for (let i = 0; i < nb; i++) {
            this._mc.offsetHue = lerp(this.hsMin, this.hsMax, i / nb);
            this.samples[i].setMaterialConfig(this._mc);
            this._mc.offsetHue = lerp(this.hsMin, this.hsMax, (i + 1) / nb);
            this.samples[i + 1].setMaterialConfig(this._mc);

            let gradient = this.window.getContext().createLinearGradient(startX + (i * w), startY, startX + (i + 1) * w, startY);
            gradient.addColorStop(0, rgbToHex(...this.samples[i + 0].materialColorRgb));
            gradient.addColorStop(1, rgbToHex(...this.samples[i + 1].materialColorRgb));
            
            this.window.getContext().fillStyle = gradient;

            this.window.getContext().fillRect(startX + (i * w), startY, w, startY);
        }
    }
    interact(posX, posY) {
        this.window.component.config().live.materialConfig.offsetHue = lerp(this.hsMin, this.hsMax, (posX / this.sizeXFunc()));
    }
}