import { PID_LIVE_SQUARE, PID_SOIL_LIVE_SQUARE, PID_SQUARE, PID_STATIC_SQUARE, PID_WATER_LIVE_SQUARE } from "../const/squarePID.js";
import { LiveSquare } from "./square/LiveSquare.js";
import { SoilSquare } from "./square/SoilSquare.js";
import { Square } from "./square/Square.js";
import { WaterSquare } from "./square/WaterSquare.js";

export class Box {
    constructor(plane, bid, posX, posY) {
        this.plane = plane;
        this.bid = bid;
        this.posX = posX;
        this.posY = posY;
        this.lightSource = null;
        this.lightingSource = new Map();
        this.lightingSourcePrev = new Map();
        this.lightingSourceDelt = new Map();
        this.lighting = [.1, .1, .1];
        this.squares = new Map();
        this.lfrSquare = 0;
        this.plfrSquare = 0;
        this.lastTouched = Date.now();
        this.airPressure = 1;
    }
    update() {
        this._ltt = this.plane.planeManager.mainManager.timeManager.curDate;
        this.lightingHash = this.plane.lightingHash;
        this.squares.values().forEach((sq) => sq?.update(this));
        this.lightSource?.update(this.plane, this);

        this.dirty = (this.lfrSquare != this.plfrSquare);
        this.plfrSquare = this.lfrSquare;
        return this.dirty;
    }

    renderBox(planeManager) {
        planeManager.canvasManager.context.fillStyle = "rgba(255, 0, 0, .1)"
        planeManager.canvasManager.renderSquare2D(this.posX, this.posY, 1, 1);
    }

    render(planeManager) {
        this.squares.get(PID_SQUARE)?.render(planeManager);
        this.squares.get(PID_STATIC_SQUARE)?.render(planeManager);
        this.squares.get(PID_LIVE_SQUARE)?.render(planeManager);
        this.squares.get(PID_SOIL_LIVE_SQUARE)?.render(planeManager);
        this.squares.get(PID_WATER_LIVE_SQUARE)?.render(planeManager);
        this.lightSource?.render(planeManager, this);

        // this.renderBox(planeManager);

    }
    nbLeft(create = false) {
        return this.plane.getBox(this.posX - 1, this.posY, create)
    }
    nbRight(create = false) {
        return this.plane.getBox(this.posX + 1, this.posY, create)
    }
    nbBot(create = false) {
        return this.plane.getBox(this.posX, this.posY + 1, create)
    }
    nbTop(create = false) {
        return this.plane.getBox(this.posX, this.posY - 1, create)
    }
    addSquare(pid, posX, posY, param) {
        let sq = this._addSquare(pid, posX, posY, param);
        this.plane.add(sq, this);
    }
    _addSquare(pid, posX, posY, param) {
        switch (pid) {
            case PID_SQUARE:
                return new Square(posX, posY);
            case PID_SOIL_LIVE_SQUARE: // todo: fix 
                return new SoilSquare(posX, posY, param);
            case PID_WATER_LIVE_SQUARE:
                return new WaterSquare(posX, posY, param);
        }
    }

    atmosphereTick() {

    }

}