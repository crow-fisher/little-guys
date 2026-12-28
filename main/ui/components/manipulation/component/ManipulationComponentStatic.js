import { clamp } from "../../../../util/func.js";
import { ColorActiveColor } from "../../../elements/color/ColorActiveColor.js";
import { ColorHueSliderWheel } from "../../../elements/color/ColorHueSliderWheel.js";
import { ColorInputTarget } from "../../../elements/color/ColorInputTarget.js";
import { ColorSaturationValueArea } from "../../../elements/color/ColorSaturationValueArea.js";
import { SliderGradientBackground } from "../../../elements/SliderGradientBackground.js";
import { TextBackground } from "../../../elements/TextBackground.js";
import { Toggle } from "../../../elements/Toggle.js";

export function populateManipulationComponentStaticContainer(mc, staticContainer) {
    staticContainer.addElement(new ColorHueSliderWheel(mc.window, () => mc.gcvSizeX(), () => mc.gcvSizeX()));
    staticContainer.addElement(new ColorSaturationValueArea(mc.window, () => mc.gcvSizeX(), () => mc.gcvSizeX()));
    staticContainer.addElement(new ColorInputTarget(mc.window, () => mc.gcvSizeX(), () => mc.gcvSizeX()));
    staticContainer.addElement(new TextBackground(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH1(), "UI_CENTER", () => mc.uiManager.getColorInactive(1.4), .75, "active"))
    staticContainer.addElement(new ColorActiveColor(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH1()));
    staticContainer.addElement(new SliderGradientBackground(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH3(), () => mc.gcoColorConfig().a, (a) => mc.setOpacity(clamp(a)),
        -.1, 1.1, 150, 0.2));

    staticContainer.addElement(new TextBackground(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH2(), "UI_CENTER", () => mc.uiManager.getColorNeutral(1, 1), .75, "brush mode"));
    staticContainer.addElement(new Toggle(mc.window, () => mc.gcvdHalfX(), () => mc.ggvdH1(), "UI_CENTER",
        () => mc.gcoStatic().brushMode == 0, (v) => mc.gcoStatic().brushMode = 0,
        "brush", () => "#2a615a", () => "#bbd3d0"));

    staticContainer.addElement(new Toggle(mc.window, () => mc.gcvdHalfX(), () => mc.ggvdH1(), "UI_CENTER",
        () => mc.gcoStatic().brushMode == 1,  (v) => mc.gcoStatic().brushMode = 1, 
        "fill", () => "#2a615a", () => "#bbd3d0")); 
}