import { AstronomyAtlasComponent } from "./components/AstronomyAtlas/AstronomyAtlasComponent.js"
import { RuntimeComponent } from "../runtimeComponent.js";
import { TopBarComponent } from "./topbar/TopBarComponent.js";
import { hsvToHex } from "../color/color.js";
import { ManipulationComponent } from "./components/manipulation/ManipulationComponent.js";
import { TOPBAR_ASTRONOMY, TOPBAR_BLOCK } from "./topbar/topBarEnum.js";
import { LayerComponent } from "./components/layer/LayerComponent.js";

export class UIManager extends RuntimeComponent {
    constructor() {
        super();

        this._config = {} // accessed via '.config()' method within Component.js
        this.topbarConfig = {}  // accessed directly

        this.topBarComponent = new TopBarComponent(this);
        this.astronomyAtlasComponent = new AstronomyAtlasComponent(this, () => this.topbarConfig[TOPBAR_ASTRONOMY])
        this.manipulationComponent = new ManipulationComponent(this, () => this.topbarConfig[TOPBAR_BLOCK]);
        this.layerComponent = new LayerComponent(this, () => this.topbarConfig[TOPBAR_BLOCK]);

        this.components = [this.topBarComponent, this.astronomyAtlasComponent, this.manipulationComponent, this.layerComponent];
        // this.components = [this.topBarComponent, this.layerComponent];

        this.subtreeElements = [
        ]
        
    }

    di(mainManager) {
        super.di(mainManager);
        this.cameraManager = mainManager.cameraManager;
        this.components.forEach((c) => c.di(mainManager));
    }

    requestTouch() {
        if (!this.frameLastTouched) {
            this.frameLastTouched = true;
            return true;
        } else {
            return false;
        }
    }

    update() {
        this.frameLastTouched = false;
        this.components.sort((b, a) => (a.lastTouched ?? 0) - (b.lastTouched ?? 0))
        this.components.filter((c) => c.activeFunc()).forEach((component) => component.update());
    }

    render() {
        this.components.sort((a, b) => (a.lastTouched ?? 0) - (b.lastTouched ?? 0))
        this.components.filter((c) => c.activeFunc()).forEach((component) => component.render());
    }

    getColorNeutral(sM=1, vM=1) {
        return hsvToHex(26, .51 * Math.abs(sM), .46 * Math.abs(vM));
    }

    getColorActive(sM=1, vM=1) {
        return hsvToHex(36, .81 * Math.abs(sM), .37 * Math.abs(vM));
    }

    getColorInactive(sM=1, vM=1) {
        return hsvToHex(24, .29 * Math.abs(sM), .29 * Math.abs(vM));
    }

    getBaseUISize() {
        return 8;
    }

    getContext() {
        if (this.mainManager.canvasManager.context)
            return this.mainManager.canvasManager.context;
    }
    getWidth() {
        return this.mainManager.canvasManager.canvas.width;
    }
    getHeight() {
        return this.mainManager.canvasManager.canvas.height;
    }
    mousePosition() {
        return this.mainManager.inputManager.mouseManager.offset;
    }
    mouseDOffset() {
        return this.mainManager.inputManager.mouseManager.doffset;
    }
    isFrameButtonPressed(b) {
        return this.mainManager.inputManager.mouseManager.isFrameButtonPressed(b);
    }
    isButtonPressed(b) {
        return this.mainManager.inputManager.mouseManager.isButtonPressed(b);
    }
    isAnyMouseButtonPressed() {
        return this.mainManager.inputManager.mouseManager.ms != 0;
    }
    getCurDay() {
        return this.mainManager.timeManager.curDay;
    }
    getCurTimeScale() {
        return 1; //
        return this.mainManager.timeManager.curTimeScale;
    }
    setCurTimeScale(val) {
        this.mainManager.timeManager.curTimeScale = val;
    }
}
