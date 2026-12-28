import { Component } from "../../Component.js";
import { Container } from "../../Container.js";
import { ButtonToggle } from "../../elements/ButtonToggle.js";
import { TextBackground } from "../../elements/TextBackground.js";
import { Toggle } from "../../elements/Toggle.js";

export class LayerComponent extends Component {
    constructor(uiManager, activeFunc) {
        super(uiManager, activeFunc);
        this.name = "LayerComponent";
        this.configInit();
        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdBr2(), "UI_CENTER", () => this.uiManager.getColorNeutral(1, .6), .75, ""));
        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER", () => this.uiManager.getColorNeutral(1, 1), .75, "layer"));
        this.container.addElement(new TextBackground(this.window, () => this.gcvSizeX(), () => this.ggvdBr2(), "UI_CENTER", () => this.uiManager.getColorNeutral(1, .8), .75, ""));

        this.layerElementsContainer = new Container(1);
        this.container.addElement(this.layerElementsContainer);

        let addLayerButtonsRow = new Container(0);
        this.container.addElement(addLayerButtonsRow);
        addLayerButtonsRow.addElement(new ButtonToggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoFlags(), "static",
            "static", () => this.uiManager.getColorInactive(1, 1), () => this.uiManager.getColorActive(1, 1)));

        addLayerButtonsRow.addElement(new ButtonToggle(this.window, () => this.gcvdHalfX(), () => this.ggvdH1(), "UI_CENTER",
            () => this.gcoFlags(), "live",
            "live", () => this.uiManager.getColorInactive(1, 1), () => this.uiManager.getColorActive(1, 1)));
    }
    
    di(mainManager) {
        super.di(mainManager);
        this.planeManager = mainManager.worldManager.planeManager;
    }

    gcoFlags() {
        return this.config().flags;
    }

    update() {
        super.update();
        for (let i = 0; i < this.planeManager.planeOrder.length; i++) {
            let plane = this.planeManager.planes.get(this.planeManager.planeOrder[i]);
            let planeContainer = (this.layerElementsContainer.elements[i] = this.layerElementsContainer.elements[i] ?? new Container(1));
            if (plane.pid != planeContainer.pid) {
                planeContainer.pid = plane.pid;
                this.populateLayerElementContainer(plane, planeContainer); 
            }
        }
    }

    populateLayerElementContainer(plane, container) {
        container.elements.length = 0;
        container.elements.push(new Toggle(this.window, () => this.gcvSizeX(), () => this.ggvdH1(), "UI_CENTER", 
        () => this.planeManager.curPlane == plane.pid,() => this.planeManager.curPlane = plane.pid, 
        plane.pid + "|" + plane.type, () => this.uiManager.getColorInactive(1, 1), () => this.uiManager.getColorActive(1, 1)));
    }


    getDefaultConfig() {
        return { "offsetScale": { "offsetX": 16, "offsetY": 34, "sizeX": 408, "sizeY": 390 }, "flags": {"static": 0, "live": 0}}
    }
}