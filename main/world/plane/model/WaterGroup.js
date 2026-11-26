import { getDist } from "../../../common.js";
import { clamp } from "../../../util/func.js";
import { PID_LIVE_SQUARE, PID_WATER_LIVE_SQUARE } from "../const/squarePID.js";

export class WaterGroup {
    constructor() {
        this.gid = 0;
        this.boxC = new Map();
        this.boxT = new Map();
        this.sound = new Map();
    }
    reset(gid) {
        this.gid = gid;
        this.boxC.clear();
        this.boxT.clear();
    }

    flowTick() {
        this.doWaterflow();
        this.topLayerRoutine();
    }
    doWaterflow() {
        this.candKeys = Array.from(this.boxC.keys()).sort((a, b) => a - b);
        this.targKeys = Array.from(this.boxT.keys()).sort((a, b) => b - a);

        let i = 0;
        while (this.candKeys.length > i && this.targKeys.length > i) {
            let candKey = this.candKeys.at(i);
            let targKey = this.targKeys.at(i);
            i += 1;
            if (targKey <= candKey) {
                return;
            }
            let candIter = this.boxC.get(candKey).values();
            let targIter = this.boxT.get(targKey).values();

            let candBox, targBox, candSq;
            while (
                !(candBox = candIter.next()).done &&
                !(targBox = targIter.next()).done &&
                (candSq = candBox.value.squares.get(PID_WATER_LIVE_SQUARE)) &&
                Math.random() > .3) {
                candBox.value.plane.move(candSq, candBox.value, targBox.value);
                candSq.posX = targBox.value.posX;
                candSq.posY = targBox.value.posY;
            }
        }

    }

    topLayerRoutine() {
        if (this.candKeys.length <= 5) {
            return;
        }


        let l0, l1;
        if ((l0 = this.boxC.get(this.candKeys[0])).size < (l1 = this.boxC.get(this.candKeys[1])).size) {
            if (l0.size * l1.size < 64) {
                return;
            }

            let l0Sum = l0.values().reduce((b, a) => (a.squares?.get(PID_WATER_LIVE_SQUARE)?.height ?? 0) + b, 0);
            let l1Sum = l1.values().reduce((b, a) => (a.squares?.get(PID_WATER_LIVE_SQUARE)?.height ?? 0) + b, 0);

            let ts = (l0Sum + l1Sum) / l0.size;

            if (false && l0Sum > (l0.size * 1.5)) {
                l1Iter.forEach((box) => {
                    let above = box.nbTop(true);
                    let boxW = box.squares.get(PID_WATER_LIVE_SQUARE);
                    if (above.squares.get(PID_LIVE_SQUARE)) {
                        return;
                    }
                    let aboveW = above.squares.get(PID_WATER_LIVE_SQUARE);
                    if (aboveW) {
                        aboveW.height += (1 - boxW.height);
                    }
                })
            }
            l1.values().filter((box) => box.squares.get(PID_WATER_LIVE_SQUARE) != null).forEach((box) => box.squares.get(PID_WATER_LIVE_SQUARE).height = ts);
            l0.values().forEach((box) => box.squares.delete(PID_WATER_LIVE_SQUARE));

            console.log("Distributing ", ts , " water amongst " , l1.size, " boxes at Y ", this.candKeys[1])
        }
    }

    addSquare(box, square) {
        this.boxC.set(box.posY, this.boxC.get(box.posY) ?? new Set());
        this.boxC.get(box.posY).add(box);

        (square.nbLeftS == null && square.nbLeftW == null) ? this.boxT.set(square.nbLeft.posY, this.boxT.get(square.nbLeft.posY) ?? new Set()) : null;
        (square.nbRightS == null && square.nbRightW == null) ? this.boxT.set(square.nbRight.posY, this.boxT.get(square.nbRight.posY) ?? new Set()) : null;
        (square.nbBotS == null && square.nbBotW == null) ? this.boxT.set(square.nbBot.posY, this.boxT.get(square.nbBot.posY) ?? new Set()) : null;
        (square.nbTopS == null && square.nbTopW == null) ? this.boxT.set(square.nbTop.posY, this.boxT.get(square.nbTop.posY) ?? new Set()) : null;

        (square.nbLeftS == null && square.nbLeftW == null) ? this.boxT.get(square.nbLeft.posY).add(square.nbLeft) : null;
        (square.nbRightS == null && square.nbRightW == null) ? this.boxT.get(square.nbRight.posY).add(square.nbRight) : null;
        (square.nbBotS == null && square.nbBotW == null) ? this.boxT.get(square.nbBot.posY).add(square.nbBot) : null;
        (square.nbTopS == null && square.nbTopW == null) ? this.boxT.get(square.nbTop.posY).add(square.nbTop) : null;
    }

    getSound(posX, posY) {
        let sum = 0;
        this.sound.keys().forEach((x) => this.sound.get(x).keys().forEach((y) => this.sound.get(x).get(y).forEach((arr) => {
            let d = getDist(arr[0], arr[1], posX, posY);
            sum += Math.sin((Date.now() / 100) - d) / d;
        })))
        return clamp(sum, -1);
    }

    addSound(posX, posY, freq, db) {
        freq = 1;
        db = .1;

        this.sound.set(posX, this.sound.get(posX) ?? new Map());
        this._mx = this.sound.get(posX);
        this._mx.set(posY, this._mx.get(posY) ?? []);
        this._mx.get(posY)[0] = [posX, posY, Date.now(), freq, db];
    }
}