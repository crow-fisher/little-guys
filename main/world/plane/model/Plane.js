import { lerp } from "../../../common.js";
import { Box } from "./Box.js";
import { LightEmitter } from "./lighting/lightEmitter/LightEmitter.js";
import { PathTracedLightSource } from "./lighting/lightSource/PathTracedLightSource.js";

export class Plane {
    constructor(planeManager) {
        this.planeManager = planeManager;
        this.boxes = new Map();
        this.lightEmitters = [];
        this.bid = 0;
        this.gid = 0;
        this.tickBoxes = new Set();
        this.dirtyBoxes = new Set();

        this.initPlaneLightEmitters();
    }

    updateLightEmitters() {
        this.lightEmitters.forEach((le) => le.update());
    }

    initPlaneLightEmitters() {
        this.initSunLightEmitter();
    }
    initSunLightEmitter() {
        let sunLightEmitter = new LightEmitter();
        let px, py, ls, box, num = 10;
        for (let i = 0; i < num; i++) {
            px = Math.floor(lerp(this.wws(), this.wwe(), (i / num)));
            py = this.whs() - 10;
            ls = new PathTracedLightSource(this.bid << 4 + i);
            ls.color = [1, 1, 1, 1];
            ls.strength = 40;
            ls.numRays = 70;
            box = this.getBox(px, py, true);
            box.lightSource = ls;
            sunLightEmitter.lightSourceBoxes.push(box);
        }
        this.lightEmitters.push(sunLightEmitter);
    }

    add(square, toBox) {
        if (toBox.squares.get(square.pid) == null) {
            toBox.squares.set(square.pid, square);
            toBox.lfrSquare += square.lfr;
            this.tickBoxes.add(toBox);
        }
    }
    delete(square, fromBox) {
        if (fromBox.squares.get(square.pid)) {
            fromBox.squares.delete(square.pid);
            fromBox.lfrSquare -= square.lfr;
        }
    }
    move(square, fromBox, toBox) {
        if (!square || fromBox == toBox) {
            return;
        }
        if (fromBox && !toBox.squares.get(square.pid)) {
            this.delete(square, fromBox);
        }
        if (toBox && toBox.squares.get(square.pid) == null) {
            this.add(square, toBox);
        } else {
            square.destroy();
        }
    }

    getBox(px, py, create = false) {
        px = Math.ceil(px);
        py = Math.ceil(py);

        this.boxes.set(px, this.boxes.get(px) ?? new Map());
        if (create && this.boxes.get(px).get(py) == null) {
            this._b = new Box(this, this.bid++, px, py);
            this.boxes.get(px).set(py, this._b);
            this.dirtyBoxes.add(this._b);
            this.tickBoxes.add(this._b);
        } else {
            this._b = this.boxes.get(px).get(py);
        }
        return this._b
    }

    update() {
        this.updateTickBoxes();
        this.updateBoxes();
        this.updateLightEmitters();
        this.updateAtmosphere();
        this.dirtyBoxes.clear();
    }

    wws() {
        return this.planeManager.cameraManager.windowWidthStart;
    }
    wwe() {
        return this.planeManager.cameraManager.windowWidthEnd;
    }
    whs() {
        return this.planeManager.cameraManager.windowHeightStart;
    }
    whe() {
        return this.planeManager.cameraManager.windowHeightEnd;
    }

    updateTickBoxes() {
        this.tickBoxes.clear();
        for (let i = this.wws(); i <= this.wwe(); i++) {
            if (this.boxes.get(i) == null)
                continue;
            for (let j = this.whe(); j >= this.whs(); j--) {
                let b = this.getBox(i, j, true);
                if (b && b.squares.size > 0) {
                    this.tickBoxes.add(b);
                }
            }
        }
    }

    updateBoxes() {
        this.tickBoxes.forEach((b) => {
            if (b.update(this)) {
                this.dirtyBoxes.add(b);
            }
        });
    }

    updateAtmosphere() {
        for (let i = this.wws(); i <= this.wwe(); i++) {
            if (this.boxes.get(i) == null)
                continue;
            for (let j = this.whe(); j >= this.whs(); j--) {
                this.getBox(i, j)?.atmosphereTick();
            }
        }
    }

    render() {
        this.tickBoxes.forEach((b) => b.render(this.planeManager));
    }
}