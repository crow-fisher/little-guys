
import { rgbToRgba } from "../../../../color/color.js";
import { randNumber, randRange } from "../../../../common.js";
import { clamp, side } from "../../../../util/func.js";
import { addFFVec2Dest, addFFVec2DestMult, addVec2, addVec2Dest, addVectors, copyVecValue, getVec2Length, getVec2LengthSquared, multiplyVectorByScalar, multiplyVectorByScalarClampDest, multiplyVectorByScalarDest, multiplyVectorsDest, normalizeVec2, normalizeVec2Dest } from "../../../../util/vector.js";
import { PID_LIVE_SQUARE, PID_SOIL_LIVE_SQUARE, PID_WATER_LIVE_SQUARE } from "../../const/squarePID.js";
import { Square } from "./Square.js";

const G = .0002;

export class LiveSquare extends Square {
    constructor(posX, posY) {
        super(posX, posY);
        this.gravity = true;
        this.height = 1;
        this.pid = PID_SOIL_LIVE_SQUARE;
        this.lfr = 1;
        this.force = [0, 0];
        this.speed = [0, 0];
        this.speedTick = [0, 0]
        this.speedIncrement = [0, 0];
        this.impulseSide = [0, 0]
    }
    update(box) {
        if (super.update(box)) {
            this.processNeighbors(box);
            this.movementPhysics(box);
            this.atmospherePhysics(box);
        }
    }
    render(planeManager, box) {
        if (planeManager.mcc.live.visibilityMask & 1 == 1) {
            this.processRenderColor(box);
            super.render(planeManager);
        }
    }
    processNeighbors(box) {
        if (box.plane.planeManager.mainManager.timeManager.curDate == this.lnt)
            return;

        this.nbAtm = this.nbAtm ?? box.nbAtm();
        this.nbLeft = this.nbLeft ?? box.nbLeft(true)
        this.nbRight = this.nbRight ?? box.nbRight(true)
        this.nbBot = this.nbBot ?? box.nbBot(true)
        this.nbTop = this.nbTop ?? box.nbTop(true)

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
        this.materialColor = [25, 173, 173];
    }
    processRenderColor(box) {
        this.renderColor = rgbToRgba(...multiplyVectorsDest(this.materialColor, box.lighting, this.renderColorRgb), this.opacity);
    }

    clampSpeedToTouchingNeighbor(nb, nbt, idx) {
        if (!nbt)
            return;

        if (this.impulseSide[idx] == 1) {
            this.speed[idx] = Math.min(this.speed[idx], nb.speed[idx])
        }
        if (this.impulseSide[idx] == -1) {
            this.speed[idx] = Math.max(this.speed[idx], nb.speed[idx])
        }
    }

    clampSpeedIncrementToNeighborDistance(nb, idx) {
        if (!nb || this.speed[idx] == 0)
            return;
        if (this.impulseSide[idx] == 1) {
            this.speedIncrement[idx] = Math.min(this.speedIncrement[idx], ((nb.pos[idx] - this.pos[idx]) - 1) * .9);
        }
        if (this.impulseSide[idx] == -1) {
            this.speedIncrement[idx] = Math.max(this.speedIncrement[idx], ((nb.pos[idx] - this.pos[idx]) + 1) * .9);
        }
    }
    squareMovement(box) {
        this.clampSpeedToTouchingNeighbor(this.nb0, this.nb0t, 0);
        this.clampSpeedToTouchingNeighbor(this.nb1, this.nb1t, 1);

        if (getVec2LengthSquared(this.speed) == 0)
            return;

        multiplyVectorByScalarDest(this.speed, box.plane.planeManager.mainManager.timeManager.dt, this.speedTick);

        this._speedLen = getVec2Length(this.speedTick);

        for (let i = 0; i < this._speedLen; i++) {
            this._speedApplied = ((i + 1) < this._speedLen ? 1 : (this._speedLen % 1)) / this._speedLen;
            multiplyVectorByScalarDest(this.speedTick, this._speedApplied, this.speedIncrement);

            this.clampSpeedIncrementToNeighborDistance(this.nb0, 0);
            this.clampSpeedIncrementToNeighborDistance(this.nb1, 1);
            box = this.moveSquare(box);
        }
    }

    moveSquare(box) {
        addVec2(this.pos, this.speedIncrement);
        this.next = box.plane.getBox(...this.pos, true);
        switch (box.plane.move(this, box, this.next)) {
            case 3:
                this.nbAtm = this.next.nbAtm()
                this.nbLeft = this.next.nbLeft(true)
                this.nbRight = this.next.nbRight(true)
                this.nbBot = this.next.nbBot(true)
                this.nbTop = this.next.nbTop(true)
                this.movementPrepare(box);
                return this.next;
            case 0:
                addVec2(this.pos, this.speedIncrement, -1);
            case -1: // returned if 'this.next' == 'box'
            default:
                return box;
        }
    }

    movementPrepare(box) {
        this.impulseSide[0] = side(this.nb0t ? this.force[0] : this.speed[0]);
        this.impulseSide[1] = side(this.nb1t ? this.force[1] : this.speed[1]);

        this.nb0 = (this.impulseSide[0] == 0) ? null : (this.impulseSide[0] == 1 ? this.nbRightS : this.nbLeftS);
        this.nb1 = (this.impulseSide[1] == 0) ? null : (this.impulseSide[1] == 1 ? this.nbBotS : this.nbTopS);

        this.nb0t = false;
        this.nb1t = false;
        if (this.nb0 && this.impulseSide[0] != 0) {
            this.nb0t = Math.abs(this.nb0.pos[0] - this.pos[0]) == 1;
        }
        if (this.nb1 && this.impulseSide[1] != 0) {
            this.nb1t = Math.abs(this.nb1.pos[1] - this.pos[1]) == 1;
        }

    }
    movementPhysics(box) {
        if (!this.gravity) {
            this.force = [0, 0];
            return;
        }
        this.force[1] += G * 8;
        this.squareFriction(this.nb1t, this.nb1, 0);
        this.squareFriction(this.nb0t, this.nb0, 1);
        this.movementPrepare(box);
        this.squareImpulse(box);
        this.squareMovement(box);
    }
    squareImpulse(box) {
        if (this.nb0t && side(this.force[0]) == this.impulseSide[0]) {
            this.nb0.force[0] += this.force[0];
        } else {
            this.speed[0] += this.force[0]
        }
        if (this.nb1t && side(this.force[1]) == this.impulseSide[1]) {
            this.nb1.force[1] += this.force[1];
        } else {
            this.speed[1] += this.force[1]
        }
        this.force[0] = 0;
        this.force[1] = 0;

    }
    squareFriction(refT, ref, idx, mult = .4) {
        if (refT) {
            this._t1 = mult * (this.speed[idx] - ref.speed[idx]);
            this.speed[idx] -= this._t1;
            ref.force[idx] += this._t1;
        }
    }
    atmospherePhysics(box) {
        this.force[0] += this.nbAtm.airFlow[0];
        this.force[1] += this.nbAtm.airFlow[1];
    }
}