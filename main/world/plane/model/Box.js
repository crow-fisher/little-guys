import { hsvToHex, hsvToRgba } from "../../../color/color.js";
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
        this.airFlow = [0, 0];
    }
    update() {
        this.lightSource?.update(this.plane, this);
        this.squares.values().forEach((sq) => sq?.update(this));

        this.dirty = (this.lfrSquare != this.plfrSquare);
        this.plfrSquare = this.lfrSquare;
        return this.dirty;
    }

    prepareAtmosphereNb(atmScale, isNewScale) {
        if (isNewScale) {
            this.c_nbLeft = this.nbLeft(true, atmScale)
            this.c_nbRight = this.nbRight(true, atmScale)
            this.c_nbBot = this.nbBot(true, atmScale)
            this.c_nbTop = this.nbTop(true, atmScale)
        } else {
            this.c_nbLeft = this.c_nbLeft ?? this.nbLeft(true, atmScale)
            this.c_nbRight = this.c_nbRight ?? this.nbRight(true, atmScale)
            this.c_nbBot = this.c_nbBot ?? this.nbBot(true, atmScale)
            this.c_nbTop = this.c_nbTop ?? this.nbTop(true, atmScale)
        }
    }

    renderAtmosphere(planeManager, atmScale) {
        planeManager.canvasManager.context.fillStyle = hsvToRgba(this.airPressure * 360, .8, .8, .2);
        planeManager.canvasManager.renderSquare2D(this.posX, this.posY, atmScale, atmScale);
    }

    render(planeManager) {
        this.squares.get(PID_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_STATIC_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_LIVE_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_SOIL_LIVE_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_WATER_LIVE_SQUARE)?.render(planeManager, this);
        this.lightSource?.render(planeManager, this);

    }
    nbLeft(create = false, d = 1) {
        return this.plane.getBox(this.posX - d, this.posY, create)
    }
    nbRight(create = false, d = 1) {
        return this.plane.getBox(this.posX + d, this.posY, create)
    }
    nbBot(create = false, d = 1) {
        return this.plane.getBox(this.posX, this.posY + d, create)
    }
    nbTop(create = false, d = 1) {
        return this.plane.getBox(this.posX, this.posY - d, create)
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

    atmosphereTick(atmScale, isNewScale) {
        this.prepareAtmosphereNb(atmScale, isNewScale);
        this.atmosphereTickNeighbor(this.c_nbLeft);
        this.atmosphereTickNeighbor(this.c_nbRight);
        this.atmosphereTickNeighbor(this.c_nbBot);
        this.atmosphereTickNeighbor(this.c_nbTop);
    }

    atmosphereTickNeighbor(nb, relX, relY) {
        this._t1 = (this.airPressure + nb.airPressure) / 2;
        this.airPressure = this._t1;
        nb.airPressure = this._t1;

    }

}