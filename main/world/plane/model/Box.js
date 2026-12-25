import { hsvToHex, hsvToRgba } from "../../../color/color.js";
import { clamp } from "../../../util/func.js";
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
        // this.lighting = [.1, .1, .1];
        this.lighting = [1, 1, 1];
        this.squares = new Map();
        this.lfrSquare = 0;
        this.plfrSquare = 0;
        this.lastTouched = Date.now();

        this.airPressureReturnRate = 0.7;
        this.airPressure = 1;
        this.airFlow = [0, 0];

        this.airFlowPath = [];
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
        planeManager.canvasManager.context.fillStyle = hsvToRgba(this.airPressure * 360, clamp(this.airPressure / 5), .8, .1);
        planeManager.canvasManager.renderSquare2D(this.posX, this.posY, atmScale, atmScale);

        planeManager.canvasManager.context.strokeStyle = "#ffffff";
        planeManager.canvasManager.context.lineWidth = 4;

        this.airFlowPath[0] = this.airFlowPath[0] ?? [0, 0];
        this.airFlowPath[1] = this.airFlowPath[1] ?? [0, 0];

        this.airFlowPath[0][0] = this.posX
        this.airFlowPath[0][1] = this.posY

        this.airFlowPath[1][0] = this.posX + clamp((this.airFlow[0] * 100), -4, 4);
        this.airFlowPath[1][1] = this.posY + clamp((this.airFlow[1] * 100), -4, 4);

        planeManager.canvasManager.renderLine(this.airFlowPath);

    }

    render(planeManager) {
        this.squares.get(PID_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_STATIC_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_LIVE_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_SOIL_LIVE_SQUARE)?.render(planeManager, this);
        this.squares.get(PID_WATER_LIVE_SQUARE)?.render(planeManager, this);
        this.lightSource?.render(planeManager, this);
    }
    nbAtm() {
        return this.plane.getBox(
            this.posX - this.posX % this.plane.atmScale, 
            this.posY - this.posY % this.plane.atmScale,
            true 
        );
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
        this.airPressure = this.airPressure * this.airPressureReturnRate + (1 - this.airPressureReturnRate);
        this.airFlow[0] = 0;
        this.airFlow[1] = 0;
        this.prepareAtmosphereNb(atmScale, isNewScale);
        this.atmosphereTickNeighbor(this.c_nbLeft, -1, 0);
        this.atmosphereTickNeighbor(this.c_nbRight, 1, 0);
        this.atmosphereTickNeighbor(this.c_nbBot, 0, 1);
        this.atmosphereTickNeighbor(this.c_nbTop, 0, -1);
    }

    atmosphereTickNeighbor(nb, relX, relY) {
        if (this.airPressure > nb.airPressure) {
            this._t1 = (this.airPressure + nb.airPressure) / 2;

            this.airFlow[0] += relX * (this.airPressure - this._t1);
            this.airFlow[1] += relY * (this.airPressure - this._t1);

            this.airPressure = this._t1;
            nb.airPressure = this._t1;
        }
    }

    align(alignFunc) {
        this.squares.get(PID_LIVE_SQUARE)?.align(alignFunc);
        this.squares.get(PID_SOIL_LIVE_SQUARE)?.align(alignFunc);
        this.squares.get(PID_WATER_LIVE_SQUARE)?.align(alignFunc);
    }

}