import { Component } from "../../Component.js";
import { Container } from "../../Container.js";
import { TextBackground } from "../../elements/TextBackground.js";
import { Toggle } from "../../elements/Toggle.js";

import { ColorActiveColor } from "../../elements/color/ColorActiveColor.js";
import { ColorHueSliderWheel } from "../../elements/color/ColorHueSliderWheel.js";
import { ColorInputTarget } from "../../elements/color/ColorInputTarget.js";
import { ColorSaturationValueArea } from "../../elements/color/ColorSaturationValueArea.js";
import { hsv2rgba } from "../../../common.js";
import { multiplyVectorByScalar } from "../../../util/vector.js";
import { SliderGradientBackground } from "../../elements/SliderGradientBackground.js";
import { clamp } from "../../../util/func.js";
import { ConditionalContainer } from "../../ConditionalContainer.js"
import { SoilHueSlider } from "../../elements/manipulation/SoilHueSlider.js";

export class ManipulationComponent extends Component {
    constructor(uiManager, activeFunc) {
        super(uiManager, activeFunc);
        this.name = "ManipulationComponent";
        this.configInit();
        // this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdBr(), "UI_CENTER", () => this.uiManager.getColorInactive(.5)))  
        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER", () => this.uiManager.getColorInactive(1.55), .75, "manipulation"))

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "brush size"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcoBrush().brushSize, (v) => this.gcoBrush().brushSize = v,
            0, 25, 150, 0.2));

        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "brush strength"))
        this.container.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcoBrush().brushStrength, (v) => this.gcoBrush().brushStrength = v,
            -100, -1, 150, 0.2));
        let rowActivePlane = new Container(0);
        this.container.addElement(rowActivePlane);
        rowActivePlane.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoPlane().active == 0, (v) => this.gcoPlane().active = 0,
            "static", () => "#863c3c", () => "#FFFFFF"));

        rowActivePlane.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoPlane().active == 1, (v) => this.gcoPlane().active = 1,
            "live", () => "#863c3c", () => "#FFFFFF"));

        this.staticCC = new ConditionalContainer(1, () => this.gcoPlane().active == 0)
        this.liveCC = new ConditionalContainer(1, () => this.gcoPlane().active == 1)
        this.container.addElement(this.staticCC);
        this.container.addElement(this.liveCC);


        this.staticCC.addElement(new Toggle(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER",
                    () => this.gcoStatic().replaceMode == 0, (v) => this.gcoStatic().replaceMode = 0,
            "replace", () => "#5c5752", () => "#d3c7bb"));
            
        this.staticCC.addElement(new Toggle(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER",
                    () => this.gcoStatic().replaceMode == 1, (v) => this.gcoStatic().replaceMode = 1,
            "don't", () => "#5c5752", () => "#d3c7bb"));


        this.staticCC.addElement(new ColorHueSliderWheel(this.window, () => this.gcvSizeX(), () => this.gcvSizeX()));
        this.staticCC.addElement(new ColorSaturationValueArea(this.window, () => this.gcvSizeX(), () => this.gcvSizeX()));
        this.staticCC.addElement(new ColorInputTarget(this.window, () => this.gcvSizeX(), () => this.gcvSizeX()));
        this.staticCC.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "active"))
        this.staticCC.addElement(new ColorActiveColor(this.window, () => this.gcvSizeX(), () => this.ggvdH1()));
        this.staticCC.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcoColorConfig().a, (a) => this.setOpacity(clamp(a)),
            -.1, 1.1, 150, 0.2));



        this.liveCC.addElement(new Toggle(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoLive().mode == 0, (v) => this.gcoLive().mode = 0,
            "soil/dirt", () => "#5c5752", () => "#d3c7bb"));
        let materialCC = new ConditionalContainer(1, () => this.gcoLive().mode == 0)

        this.liveCC.addElement(materialCC);

        let rowAlign = new Container(0);
        this.liveCC.addElement(rowAlign);

        rowAlign.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoFlags().align == 1, (v) => this.gcoFlags().align = 1,
            "center", () => "#2a615a", () => "#bbd3d0"));

        rowAlign.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoFlags().align == 2,  (v) => this.gcoFlags().align = 2, 
            "right", () => "#2a615a", () => "#bbd3d0")); 

        let rowLiveMaterial = new Container(0);
        materialCC.addElement(rowLiveMaterial);
        rowLiveMaterial.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoLive().materialConfig.type == 0, (v) => this.gcoLive().materialConfig.type = 0,
            "soil", () => "#744b22", () => "#9b6630"));

        rowLiveMaterial.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoLive().materialConfig.type == 1, (v) => this.gcoLive().materialConfig.type = 1,
            "rock", () => "#2a615a", () => "#bbd3d0"));

        this.liveCC.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoLive().mode == 3, (v) => this.gcoLive().mode = 3,
            "water", () => "#2a615a", () => "#bbd3d0"));
        
        this.liveCC.addElement(new SoilHueSlider(this.window, () => this.gcvSizeX(), () => this.ggvdH1()));
        
        let rowVisibilityMask = new Container(0);
        this.liveCC.addElement(rowVisibilityMask);
        rowVisibilityMask.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => (this.gcoLive().visibilityMask & 1) == 1, (c, v = this.gcoLive().visibilityMask) => this.gcoLive().visibilityMask = (!c ? v & ~1 : v | 1),
            "world", () => "#744b22", () => "#9b6630"));

        rowVisibilityMask.addElement(new Toggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => (this.gcoLive().visibilityMask & 2) == 2, (c, v = this.gcoLive().visibilityMask) => this.gcoLive().visibilityMask = (!c ? v & ~2 : v | 2),
            "light", () => "#5c5752", () => "#d3c7bb"));

        this.liveCC.addElement(new Toggle(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoLive().mode == 1, (v) => this.gcoLive().mode = 1,
            "light", () => "#5c5752", () => "#d3c7bb"));


        let lightCC = new ConditionalContainer(1, () => this.gcoLive().mode == 1)
        this.liveCC.addElement(lightCC);

        lightCC.addElement(new ColorHueSliderWheel(this.window, () => this.gcvSizeX(), () => this.gcvSizeX()));
        lightCC.addElement(new ColorSaturationValueArea(this.window, () => this.gcvSizeX(), () => this.gcvSizeX()));
        lightCC.addElement(new ColorInputTarget(this.window, () => this.gcvSizeX(), () => this.gcvSizeX()));
        lightCC.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER", () => this.uiManager.getColorInactive(1.4), .75, "active"))
        lightCC.addElement(new ColorActiveColor(this.window, () => this.gcvSizeX(), () => this.ggvdH1()));
        lightCC.addElement(new SliderGradientBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH3(), () => this.gcoColorConfig().a, (a) => this.setOpacity(a),
            -1, 1, 150, 0.2));

        this.liveCC.addElement(new Toggle(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoLive().mode == 2, (v) => this.gcoLive().mode = 2,
            "sound", () => "#5c5752", () => "#d3c7bb"));

        let soundCC = new ConditionalContainer(1, () => this.gcoLive().mode == 2)
        this.liveCC.addElement(soundCC);

        this.liveCC.addElement(new Toggle(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoLive().mode == 4, (v) => this.gcoLive().mode = 4,
            "air", () => "#5c5752", () => "#d3c7bb"));

        let airCC = new ConditionalContainer(1, () => this.gcoLive().mode == 4)
        this.liveCC.addElement(airCC);

    }

    gcoPlane() {
        return this.config().plane;
    }
    gcoBrush() {
        return this.config().brush;
    }
    gcoColorConfig() {
        return this.config().colorConfig;
    }
    gcoStatic() {
        return this.config().static;
    }
    gcoLive() {
        return this.config().live;
    }
    gcoFlags() {
        return this.config().flags;
    }

    setOpacity(a) {
        this.gcoColorConfig().a = a;
        this.colorUpdate();
    }

    colorUpdate() {
        this.gcoColorConfig().rgbaArr = hsv2rgba(this.gcoColorConfig().h, this.gcoColorConfig().s, this.gcoColorConfig().v, this.gcoColorConfig().a); // creates a new array
        multiplyVectorByScalar(this.gcoColorConfig().rgbaArr, 255)
    }

    getDefaultConfig() {
        return {"colorConfig":{"h":0,"s":0.5,"v":0.5,"a":1,"colorHistory":[],"rgbaArr":[127,127,127,1]},"brush":{"brushSize":4.700854700854701,"brushStrength":-92.1025641025641},"static":{},"live":{"mode":4,"visibilityMask":3,"lightConfig":{},"materialConfig":{"type":1,"sand":0.33,"silt":0.33,"clay":0.34,"randFactor":0.4,"waterContainment":-3,"offsetHue":40.028490028490026,"offsetSaturation":0,"offsetValue":0}},"plane":{"active":1,"staticIdx":0,"liveIdx":0},"default":{},"offsetScale":{"offsetX":149,"offsetY":62,"sizeX":351,"sizeY":886}, "flags": {"align": null}}

        return {"colorConfig":{"h":0,"s":0.5,"v":0.5,"a":1,"colorHistory":[],"rgbaArr":[127,127,127,1]},"brush":{"brushSize":0.6493506493506493,"brushStrength":-20},"static":{},"live":{"mode":0,"visibilityMask":3,"lightConfig":{},"materialConfig":{"type":1,"sand":0.33,"silt":0.33,"clay":0.34,"randFactor":0.4,"waterContainment":-3,"offsetHue":0,"offsetSaturation":0,"offsetValue":0}},"plane":{"active":1,"staticIdx":0,"liveIdx":0},"default":{},"offsetScale":{"offsetX":119,"offsetY":55,"sizeX":382,"sizeY":882}}
        return {"colorConfig":{"h":0,"s":0.5,"v":0.5,"a":1,"colorHistory":[],"rgbaArr":[127,127,127,1]},"brush":{"brushSize":0.6493506493506493,"brushStrength":-20},"static":{},"live":{"mode":3,"visibilityMask":3,"lightConfig":{},"materialConfig":{"type":1,"sand":0.33,"silt":0.33,"clay":0.34,"randFactor":0.4,"waterContainment":-3,"offsetHue":0,"offsetSaturation":0,"offsetValue":0}},"plane":{"active":1,"staticIdx":0,"liveIdx":0},"default":{},"offsetScale":{"offsetX":136,"offsetY":57,"sizeX":382,"sizeY":882}}
        return {
            "colorConfig": {
                "h": 0,
                "s": 0.5,
                "v": 0.5,
                "a": 1,
                "colorHistory": [],
                "rgbaArr": [
                    127,
                    127,
                    127,
                    1
                ]
            },
            "brush": {
                "brushSize": 20,
                "brushStrength": -20
            },
            "static": {},
            "live": {
                "mode": 0,
                "visibilityMask": 3,
                "lightConfig": {},
                "materialConfig": {
                    "type": 1,
                    "sand": 0.33,
                    "silt": 0.33,
                    "clay": 0.34,
                    "randFactor": .4,
                    "waterContainment": -3,
                    "offsetHue": 0,
                    "offsetSaturation": 0,
                    "offsetValue": 0
                }
            },
            "plane": {
                "active": 1,
                "staticIdx": 0,
                "liveIdx": 0
            },
            "default": {},
            "offsetScale": {
                "offsetX": 32,
                "offsetY": 48,
                "sizeX": 385,
                "sizeY": 800
            }
        }
    }
}