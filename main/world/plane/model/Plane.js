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
        this.tickBoxes = [];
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
        this.move(square, null, toBox);
    }
    delete(square, fromBox) {
        this.move(square, fromBox, null);
    }
    move(square, fromBox, toBox) {
        if (!square) {
            return;
        }
        if (fromBox) {
            fromBox.squares.delete(square.PID);
            this.dirtyBoxes.add(fromBox);
            fromBox.lfrSquare -= square.lfr;

            if (square.posY < this.planeManager.cameraManager.windowHeightStart) {
                square.destroy();
                return;
            }
        }
        if (toBox && toBox.squares.get(square.PID) == null) {
            toBox.squares.set(square.PID, square);
            this.dirtyBoxes.add(toBox);
            toBox.lfrSquare += square.lfr;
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
        } else {
            this._b = this.boxes.get(px).get(py);
            if (this._b && this.planeManager.mainManager.timeManager.curDay - this._b._ltt > this.planeManager.mainManager.timeManager.dt) {
                this.dirtyBoxes.add(this._b);
            }
        }
        return this._b
    }

    update() {
        this.updateTickBoxes();
        this.updateBoxes();
        this.updateLightEmitters();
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
        this.tickBoxes.length = 0;
        this.lightingHash = 0;
        for (let i = this.wws(); i <= this.wwe(); i++) {
            if (this.boxes.get(i) == null)
                continue;
            for (let j = this.whe(); j >= this.whs(); j--) {
                let b = this.getBox(i, j);
                if (b && b.squares.size > 0) {
                    this.tickBoxes.push(b);
                    this.lightingHash |= (b.lightingSource.size * i * j);
                }
            }
        }
    }

    updateBoxes() {
        this.tickBoxes.forEach((b) => {
            if (b.lightingHash != this.lightingHash) {
                this.dirtyBoxes.add(b);
            };
            b.update(this);
        });
    }

    render() {
        this.tickBoxes.forEach((b) => b.render(this.planeManager));
    }
}