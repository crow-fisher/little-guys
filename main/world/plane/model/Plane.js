import { lerp } from "../../../common.js";
import { Box } from "./Box.js";
import { LightEmitter } from "./lighting/lightEmitter/LightEmitter.js";
import { PathTracedLightSource } from "./lighting/lightSource/PathTracedLightSource.js";

export class Plane {
    constructor(planeManager, pid, type) {
        this.planeManager = planeManager;
        this.pid = pid;
        this.type = type;
        this.boxes = new Map();
        this.lightEmitters = [];
        this.bid = 0;
        this.gid = 0;
        this.tickBoxes = new Set();
        this.dirtyBoxes = new Set();
        this.atmScale = 4;

        // this.initPlaneLightEmitters();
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
        if (!this.isBoxOnScreen(toBox)) {
            square.destroy();
            return 1;
        }
        if (toBox.squares.get(square.pid) == null) {
            toBox.squares.set(square.pid, square);
            toBox.lfrSquare += square.lfr;
            this.tickBoxes.add(toBox);
            this.dirtyBoxes.add(toBox);
            return 1;
        }
        return 0
    }
    delete(square, fromBox) {
        if (fromBox.squares.get(square.pid)) {
            fromBox.squares.delete(square.pid);
            fromBox.lfrSquare -= square.lfr;
            return 2;
        }
        return 0;
    }
    move(square, fromBox, toBox) {
        if (fromBox == toBox) {
            return -1;
        }
        this._t1 = this.add(square, toBox);
        if (this._t1 == 0) 
            return this._t1;
        return this._t1 | this.delete(square, fromBox);
    }

    getBox(px, py, create = false) {
        px = Math.ceil(px);
        py = Math.ceil(py);

        this.boxes.set(px, this.boxes.get(px) ?? new Map());
        if ((this._b = this.boxes.get(px).get(py)) == null && create) {
            this._b = new Box(this, this.bid++, px, py);
            this.boxes.get(px).set(py, this._b);
            if (this.isBoxOnScreen(this._b)) {
                this.dirtyBoxes.add(this._b);
            }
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

    renderAtmosphere() {
        for (let i = this.wwsAtm(); i <= this.wweAtm(); i += this.atmScale) {
            for (let j = this.whsAtm(); j <= this.wheAtm(); j += this.atmScale) {
                this.getBox(i, j, true).renderAtmosphere(this.planeManager, this.atmScale);
            }
        }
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
    wwsAtm() {
        return this.wws() - this.wws() % this.atmScale;
    }
    wweAtm() {
        return this.wwe() - this.wwe() % this.atmScale;
    }
    whsAtm() {
        return this.whs() - this.whs() % this.atmScale;
    }
    wheAtm() {
        return this.whe() - this.whe() % this.atmScale;
    }
    isBoxOnScreen(box) {
        return box.posX >= this.wws() && box.posX <= this.wwe() &&
            box.posY >= this.whs() && box.posY <= this.whe();
    }

    updateTickBoxes() {
        this.tickBoxes.clear();
        for (let i = this.wws(); i <= this.wwe(); i++) {
            if (this.boxes.get(i) == null)
                continue;
            for (let j = this.whe(); j >= this.whs(); j--) {
                // for (let j = this.whs(); j <= this.whe(); j++) {
                let b = this.getBox(i, j, true);
                if (b.squares.size > 0) {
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
        let windowArea = this.planeManager.cameraManager.windowHeight * this.planeManager.cameraManager.windowWidth;
        let prevScale = this.atmScale;
        if (windowArea < 20000) {
            this.atmScale = 1;
        } else if (windowArea < 40000) {
            this.atmScale = 2;
        } else if (windowArea < 120000) {
            this.atmScale = 3;
        } else if (windowArea < 240000) {
            this.atmScale = 4;
        } else {
            this.atmScale = 5;
        }
            let isNewScale = this.atmScale != prevScale;
            for (let i = this.wwsAtm(); i <= this.wweAtm(); i += this.atmScale) {
                for (let j = this.whsAtm(); j <= this.wheAtm(); j += this.atmScale) {
                    this.getBox(i, j, true).atmosphereTick(this.atmScale, isNewScale);
                }
            }
        }

        render() {
            this.tickBoxes.forEach((b) => b.render(this.planeManager));
            // DEBUG
            // this.renderAtmosphere(this.atmScale);
        }
    }