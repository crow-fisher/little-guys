import { clamp } from "../../../../util/func.js";
import { ColorActiveColor } from "../../../elements/color/ColorActiveColor.js";
import { ColorHueSliderWheel } from "../../../elements/color/ColorHueSliderWheel.js";
import { ColorInputTarget } from "../../../elements/color/ColorInputTarget.js";
import { ColorSaturationValueArea } from "../../../elements/color/ColorSaturationValueArea.js";
import { SliderGradientBackground } from "../../../elements/SliderGradientBackground.js";
import { TextBackground } from "../../../elements/TextBackground.js";
import { Toggle } from "../../../elements/Toggle.js";

export function populateManipulationComponentLiveContainer(mc, liveContainer) {
    // liveContainer.addElement(new ColorHueSliderWheel(mc.window, () => mc.gcvSizeX(), () => mc.gcvSizeX()));
    // liveContainer.addElement(new ColorSaturationValueArea(mc.window, () => mc.gcvSizeX(), () => mc.gcvSizeX()));
    // liveContainer.addElement(new ColorInputTarget(mc.window, () => mc.gcvSizeX(), () => mc.gcvSizeX()));
    // liveContainer.addElement(new TextBackground(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH1(), "UI_CENTER", () => mc.uiManager.getColorInactive(1.4), .75, "active"))
    // liveContainer.addElement(new ColorActiveColor(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH1()));
    // liveContainer.addElement(new SliderGradientBackground(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH3(), () => mc.gcoColorConfig().a, (a) => mc.setOpacity(clamp(a)),
    //     -.1, 1.1, 150, 0.2));

}