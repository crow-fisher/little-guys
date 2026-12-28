import { clamp } from "../../../../util/func.js";
import { ConditionalContainer } from "../../../ConditionalContainer.js";
import { Container } from "../../../Container.js";
import { ColorActiveColor } from "../../../elements/color/ColorActiveColor.js";
import { ColorHueSliderWheel } from "../../../elements/color/ColorHueSliderWheel.js";
import { ColorInputTarget } from "../../../elements/color/ColorInputTarget.js";
import { ColorSaturationValueArea } from "../../../elements/color/ColorSaturationValueArea.js";
import { SoilHueSlider } from "../../../elements/manipulation/SoilHueSlider.js";
import { SliderGradientBackground } from "../../../elements/SliderGradientBackground.js";
import { TextBackground } from "../../../elements/TextBackground.js";
import { Toggle } from "../../../elements/Toggle.js";

export function populateManipulationComponentLiveContainer(mc, liveContainer) {
    let r1 = new Container(0);
    let r2 = new Container(0);

    liveContainer.addElement(r1);
    liveContainer.addElement(r2);

    r1.addElement(new Toggle(mc.window, () => mc.gcvdHalfX(), () => mc.ggvdH1(), "UI_CENTER",
        () => mc.gcoLive().material == 1, (v) => mc.gcoLive().material = 1,
        "soil", () => "#744b22", () => "#9b6630"));

    r1.addElement(new Toggle(mc.window, () => mc.gcvdHalfX(), () => mc.ggvdH1(), "UI_CENTER",
        () => mc.gcoLive().material == 2, (v) => mc.gcoLive().material = 2,
        "rock", () => "#2a615a", () => "#bbd3d0"));
        
    r2.addElement(new Toggle(mc.window, () => mc.gcvdHalfX(), () => mc.ggvdH1(), "UI_CENTER",
        () => mc.gcoLive().material == 4, (v) => mc.gcoLive().material = 4,
        "air", () => "#744b22", () => "#9b6630"));

    r2.addElement(new Toggle(mc.window, () => mc.gcvdHalfX(), () => mc.ggvdH1(), "UI_CENTER",
        () => mc.gcoLive().material == 8, (v) => mc.gcoLive().material = 8,
        "water", () => "#2a615a", () => "#bbd3d0"));

    let soilRockConditionalContainer = new ConditionalContainer(1, () => (mc.gcoLive().material & 3) > 0);
    let airWaterConditionalContainer = new ConditionalContainer(1, () => (mc.gcoLive().material & 12) > 0);

    liveContainer.addElement(soilRockConditionalContainer);
    liveContainer.addElement(airWaterConditionalContainer);

    soilRockConditionalContainer.addElement(new SoilHueSlider(mc.window, () => mc.gcvSizeX(), () => mc.ggvdH1()));
}