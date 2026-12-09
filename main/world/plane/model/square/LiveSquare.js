
import { rgbToRgba } from "../../../../color/color.js";
import { clamp } from "../../../../util/func.js";
import { addFFVec2Dest, addFFVec2DestMult, addVec2Dest, copyVecValue, getVec2Length, getVec2LengthSquared, multiplyVectorByScalar, multiplyVectorByScalarDest, multiplyVectorsDest, normalizeVec2, normalizeVec2Dest } from "../../../../util/vector.js";
import { PID_LIVE_SQUARE, PID_SOIL_LIVE_SQUARE, PID_WATER_LIVE_SQUARE } from "../../const/squarePID.js";
import { Square } from "./Square.js";

export class LiveSquare extends Square {
    constructor(posX, posY) {
        super(posX, posY);
        this.gravity = true;
        this.height = 1;
        this.pid = PID_SOIL_LIVE_SQUARE;
        this.lfr = 1;
    }
    update(box) {
        super.update(box);
        this.processNeighbors(box);
        this.processRenderColor(box);
        this.movementPhysics(box);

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
    movementPhysics(box) {
        if (!this.gravity || box.plane.planeManager.mainManager.inputManager.mouseManager.isButtonPressed(0)) {
            return;
        }
        this.speed = this.speed ?? [0, 0]
        this.grounded = this.grounded ?? [0, 0];

        this.speedTick = this.speedTick ?? [0, 0]
        this.speedTickNorm = this.speedTickNorm ?? [0, 0]

        this.speedEnd = this.speedEnd ?? [0, 0]
        this.speedEndNorm = this.speedEndNorm ?? [0, 0]

        this.speed[1] += 1 / 9806.65;

        multiplyVectorByScalarDest(this.speed, box.plane.planeManager.mainManager.timeManager.dt, this.speedTick);
        this.speedTickLen = getVec2Length(this.speedTick);
        multiplyVectorByScalarDest(this.speedTick, 1 / this.speedTickLen, this.speedTickNorm);

        for (let i = 0; i < this.speedTickLen; i++) {
            addFFVec2DestMult(this.posX, this.posY, this.speedTickNorm, this.speedEnd, ((i + 1) > this.speedTickLen ? (this.speedTickLen % 1) : 1));
            this.next = box.plane.getBox(...this.speedEnd, true);
            if (this.next == box) {
                this.posX = this.speedEnd[0];
                this.posY = this.speedEnd[1];
            } else {
                this.nextSq = this.next.squares.get(PID_SOIL_LIVE_SQUARE);
                if (this.nextSq) {
                    this.speedEnd[1] = Math.min(this.speedEnd[1], this.nextSq.posY - 1);
                    this.next = box.plane.getBox(...this.speedEnd, true);
                }
                box.plane.move(this, box, this.next);
                box = this.next;
                this.posX = this.speedEnd[0];
                this.posY = this.speedEnd[1];
            }
        }

        // this.nextNorm = box.plane.getBox(...this.speedEndNorm, true);
        // this.nextSqNorm = this.nextNorm.squares.get(PID_SOIL_LIVE_SQUARE);

        // if (getVec2LengthSquared(this.speedTick) > 1 && this.nextNorm != box && this.nextNorm != this.next && this.nextSqNorm) {
        //     this.speed = [0, 0];
        //     return;
        // }
        // if (this.nextSq == this) {
        //     this.posX = this.speedEnd[0];
        //     this.posY = this.speedEnd[1];
        // } else if (this.nextSq == null) {
        //     this.posX = this.speedEnd[0];
        //     this.posY = this.speedEnd[1];
        //     box.plane.move(this, box, this.next, PID_SOIL_LIVE_SQUARE)
        // } else {
        //     this.speed = [0, 0];
        // }

        // this.posY = clamp(this.posY, (this.nbBotS?.posY ?? -(10 ** 8), (this.nbTopS?.posY ?? (10 ** 8))))
    }
}