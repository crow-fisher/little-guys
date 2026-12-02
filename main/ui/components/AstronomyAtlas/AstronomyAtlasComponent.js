import { getVec3Length, getVec3LengthSquared } from "../../../util/vector.js";
import { Component } from "../../Component.js";
import { Container } from "../../Container.js";
import { RadioToggleLabel } from "../../elements/RadioToggleLabel.js";
import { SliderGradientBackground } from "../../elements/SliderGradientBackground.js";
import { StarSpecializedValuePicker } from "../../elements/StarSpecializedValuePicker.js";
import { TextBackground } from "../../elements/TextBackground.js";

export class AstronomyAtlasComponent extends Component {
    getDefaultConfig() {
        return {"offsetScale":{"offsetX":43,"offsetY":70,"sizeX":475,"sizeY":639},"submenuState":{"plot":false,"label":false,"setup":false,"style":false,"select":false},"plot":{},"label":{},"setup":{},"style":{"brightnessPosX":0.6117136659436009,"brightnessPosY":0.4876847290640394,"brightnessC":0.46203904555314534,"opacityPosX":0.848421052631579,"opacityPosY":0.078125,"opacityC":0.4685466377440347,"mode":1,"minSize":-4.273318872017353,"maxSize":1.6421052631578947,"minLuminance":1.1368421052631579,"maxLuminance":-7.473684210526316,"distPowerMult":1.131236442516269,"constellationLineWidth":0.023789473684210527},"select":{}}    }

    gcoStyle() {
        return this.config().style;
    }
    // see 'StarSpecializedValuePicker'
    gcvStBrightnessPosX() {
        return this.config().style.brightnessPosX;
    }
    scvStBrightnessPosX(v) {
        this.config().style.brightnessPosX = v;
    }
    gcvStBrightnessPosY() {
        return this.config().style.brightnessPosY;
    }
    scvStBrightnessPosY(v) {
        this.config().style.brightnessPosY = v;
    }
    gcvStBrightnessC() {
        return this.config().style.brightnessC;
    }
    scvStBrightnessC(v) {
        this.config().style.brightnessC = v;
    }
    gcvStOpacityPosX() {
        return this.config().style.opacityPosX;
    }
    scvStOpacityPosX(v) {
        this.config().style.opacityPosX = v;
    }
    gcvStOpacityPosY() {
        return this.config().style.opacityPosY;
    }
    scvStOpacityPosY(v) {
        this.config().style.opacityPosY = v;
    }
    // allows weighting of X and Y exponent parameters for above
    gcvStOpacityC() {
        return this.config().style.opacityC;
    }
    scvStOpacityC(v) {
        this.config().style.opacityC = v;
    }
    gcvStMode() {
        return this.config().style.mode;
    }
    scvStMode(v) {
        this.config().style.mode = v;
    }

    // basic star sizing
    gcvMinSize() {
        return this.config().style.minSize;
    }
    scvMinSize(v) {
        this.config().style.minSize = v;
    }
    gcvMaxSize() {
        return this.config().style.maxSize;
    }
    scvMaxSize(v) {
        this.config().style.maxSize = v;
    }

    // star brightness and such
    gcvMinLuminance() {
        return this.config().style.minLuminance;
    }
    scvMinLuminance(v) {
        this.config().style.minLuminance = v;
    }
    mcvMinLuminance(v) {
        this.config().style.minLuminance += v;
    }
    gcvMaxLuminance() {
        return this.config().style.maxLuminance;
    }
    scvMaxLuminance(v) {
        this.config().style.maxLuminance = v;
    }
    gcvDistPowerMult() {
        return this.config().style.distPowerMult;
    }
    scvDistPowerMult(v) {
        this.config().style.distPowerMult = v;
    }
    constructor(uiManager, activeFunc) {
        super(uiManager, activeFunc);
        this.name = "AstronomyAtlasComponent";
        this.configInit();

        // this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdBr(), "UI_CENTER", () => this.uiManager.getColorInactive(.5)))  
        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "astronomy atlas"))
        this.container.addElement(new StarSpecializedValuePicker(this.window, () => this.gcvSizeX(), () => this.ggvdH1() * 4, this));

        let row = new Container(window, 0);
        this.container.addElement(row);

        row.addElement(new RadioToggleLabel(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER", "size",
            () => this.gcvStMode() == 0, () => this.scvStMode(0),
            () => this.uiManager.getColorInactive(1.4), () => this.uiManager.getColorActive(1.4)));
        row.addElement(new RadioToggleLabel(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER", "opacity",
            () => this.gcvStMode() == 1, () => this.scvStMode(1),
            () => this.uiManager.getColorInactive(1.4), () => this.uiManager.getColorActive(1.4)));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "brightness 'c'"))

        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcvStBrightnessC(), (v) => this.scvStBrightnessC(v),
            0, 1, 30, 0.2, false));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "opacity 'c'"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcvStOpacityC(), (v) => this.scvStOpacityC(v),
            0, 1, 60, 0.2, false));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "min size"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcvMinSize(), (v) => this.scvMinSize(v),
            -10, 10, 90, 0.2, false));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "max size"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcvMaxSize(), (v) => this.scvMaxSize(v),
            0, 20, 120, 0.2, false));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "min luminance"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcvMinLuminance(), (v) => this.scvMinLuminance(v),
            0, 4, 150, 0.2, false));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "max luminance"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcvMaxLuminance(), (v) => this.scvMaxLuminance(v),
            -10, 10, 180, 0.2, false));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "dist power mult"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcvDistPowerMult(), (v) => this.scvDistPowerMult(v),
            1.1, 2, 180, 0.2, false));
        
        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "constellation line"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcoStyle().constellationLineWidth, (v) => this.gcoStyle().constellationLineWidth = v,
            -.1, 2, 180, 0.2, false));
            
        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "fov"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.uiManager.cameraManager.camera3Fov, (v) => {this.dirtyConfig = true; this.uiManager.cameraManager.camera3Fov = v},
            5, 170, 180, 0.2, false));
        
        
        this.container.addElement(new RadioToggleLabel(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER", "reset camera",
            () => getVec3LengthSquared(this.uiManager.cameraManager.camera3Offset) > 0, () => this.uiManager.cameraManager.resetCamera3Position(),
            () => this.uiManager.getColorInactive(1.4), () => this.uiManager.getColorActive(1.4)));
}

    updateSizeX(sizeX) {
        sizeX *= this.uiManager.getBaseUISize();
        let mult = sizeX / this.sizeX;
        this.sizeX = sizeX;
        this.plotStarScatter.updateSizeX(sizeX);
        this.window.container.elements.forEach((el) => el.updateSizeXByMult(mult));
    }
    updateSizeY(sizeY) {
        sizeY *= this.uiManager.getBaseUISize();
        this.plotStarScatter.updateSizeY(sizeY);
    }

    updatePlotContainers() {
        this.plotStarScatter.update();
    }
}
