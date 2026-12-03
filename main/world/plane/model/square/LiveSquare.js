
import { rgbToRgba } from "../../../../color/color.js";
import { addVec2Dest, multiplyVectorByScalar, multiplyVectorByScalarDest, multiplyVectorsDest, normalizeVec2, normalizeVec2Dest } from "../../../../util/vector.js";
import { PID_LIVE_SQUARE, PID_SOIL_LIVE_SQUARE, PID_WATER_LIVE_SQUARE } from "../../const/squarePID.js";
import { Square } from "./Square.js";

export class LiveSquare extends Square {
    constructor(posX, posY) {
        super(posX, posY);
        this.gravity = true;
        this.grounded = false;
        this.height = 1;
        this.pid = PID_SOIL_LIVE_SQUARE;
        this.lfr = 1;
        this.speed = [0, 0];
        this.speedTick = [0, 0];
        this.speedEnd = [0, 0];
        this.speedNorm = [0, 0];
        this.force = [0, 0];
    }
    update(box) {
        super.update(box);
        this.processNeighbors(box);
        this.processRenderColor(box);
        this.gravityPhysics(box);
        this.forcePhysics(box);
    }
    render(planeManager) {
        if (planeManager.mcc.live.visibilityMask & 1 == 1)
            super.render(planeManager);
    }
    processNeighbors(box) {
        if (box.plane.planeManager.mainManager.timeManager.curDate == this.lnt)
            return;
        
        this.nbLeft = box.nbLeft(true)
        this.nbRight = box.nbRight(true)
        this.nbBot = box.nbBot(true)
        this.nbTop = box.nbTop(true)

        this.nbCentW = box.squares.get(PID_WATER_LIVE_SQUARE);
        this.nbLeftW = this.nbLeft?.squares.get(PID_WATER_LIVE_SQUARE);
        this.nbRightW = this.nbRight?.squares.get(PID_WATER_LIVE_SQUARE);
        this.nbBotW = this.nbBot?.squares.get(PID_WATER_LIVE_SQUARE);
        this.nbTopW = this.nbTop?.squares.get(PID_WATER_LIVE_SQUARE);
        
        this.nbCentS = box.squares.get(PID_SOIL_LIVE_SQUARE);
        this.nbLeftS = this.nbLeft?.squares.get(PID_SOIL_LIVE_SQUARE);
        this.nbRightS = this.nbRight?.squares.get(PID_SOIL_LIVE_SQUARE);
        this.nbBotS = this.nbBot?.squares.get(PID_SOIL_LIVE_SQUARE);
        this.nbTopS = this.nbTop?.squares.get(PID_SOIL_LIVE_SQUARE);
        
        this.lnt = box.plane.planeManager.mainManager.timeManager.curDate;
    }
    processMaterialColor() {
        this.materialColorRgb = [25, 173, 173];
    }
    processRenderColor(box) {
        this.renderColor = rgbToRgba(...multiplyVectorsDest(this.materialColorRgb, box.lighting, this.renderColorRgb), this.opacity);
    }
    gravityPhysics(box) {
        if (!this.gravity) {
            return;
        }
        multiplyVectorByScalarDest(this.speed, box.plane.planeManager.mainManager.timeManager.dt, this.speedTick)
        addVec2Dest([this.posX, this.posY], this.speedTick, this.speedEnd);

        this._next = box.plane.getBox(...this.speedEnd, true);
        this._nextColSq = this._next.squares.get(this.pid) ?? this._next.squares.get(PID_SOIL_LIVE_SQUARE);

        if (this._next == box) {
            this.posX = this.speedEnd[0];
            this.posY = this.speedEnd[1];
        } else {
            if (this._nextColSq == null) {
                this.grounded = false;
                this.posX = this.speedEnd[0];
                this.posY = this.speedEnd[1];
                box.plane.move(this, box, this._next);
                this.processNeighbors(box);
            } else {
                if (!this._nextColSq.gravity) {
                    this.speed = [0, 0];
                    this.posY = Math.ceil(this.posY);
                    return;
                } else {
                    this._t1 = this.speed[0] + this._nextColSq.speed[0]
                    this._t2 = this.speed[1] + this._nextColSq.speed[1];
                    this.speed[0] = this._t1;
                    this.speed[1] = this._t2;
                    this._nextColSq[0] = this._t1;
                    this._nextColSq[1] = this._t2;
                    return;
                }
            }
        }
        this.speed[1] += .01;
    }
    forcePhysics(box) {
        if (this.nbTopS == null) {
            this.force[1] = 0;
        } else {
            this.force[1] = 1 + (this.nbTopS ? this.nbTopS.force[1] : 0);
        }
    }
}