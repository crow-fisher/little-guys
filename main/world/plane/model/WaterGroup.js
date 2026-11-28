import { getDist, invlerp, processRangeToOne } from "../../../common.js";
import { clamp } from "../../../util/func.js";
import { PID_LIVE_SQUARE, PID_SOIL_LIVE_SQUARE, PID_WATER_LIVE_SQUARE } from "../const/squarePID.js";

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
        this.flowPrepare();
        this.flowWaterflow();
        this.flowTopLayer();
    }
    flowPrepare() {
        this.candKeys = Array.from(this.boxC.keys()).sort((a, b) => a - b);
        this.targKeys = Array.from(this.boxT.keys()).sort((a, b) => b - a);
    }
    flowWaterflow() {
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

    flowTopLayer() {
        if (this.candKeys.length <= 5) {
            return;
        }

        let layer0 = this.boxC.get(this.candKeys[0]);
        let layer1 = this.boxC.get(this.candKeys[1]);

        if (layer0.size + layer1.size < 10) {
            return;
        }

        if (layer0.size < (layer1.size * 0.8)) {
            layer0.values().forEach((box) => {
                let sq, sqn;
                if (sq = box.squares.get((PID_WATER_LIVE_SQUARE)) != null) {
                    sqn = sq.nbBotW ?? sq.nbLeftW ?? sq.nbRightW;
                    if (sqn == null) {
                        return;
                    }
                    let sh = this.height + sqn.height;
                    this.height = (sh / 2);
                    sqn.height = (sh / 2);
                }
            });
        }
        let layer0Filter = Array.from(layer0.values().filter((box) => box?.squares.get(PID_WATER_LIVE_SQUARE) != null))
        let layer1Filter = Array.from(layer1.values().filter((box) => box?.squares.get(PID_WATER_LIVE_SQUARE) != null))

        if (layer0Filter.length > 4) {
            let layer0Sum = layer0Filter.map((s) => s.squares.get(PID_WATER_LIVE_SQUARE).height).reduce((a, b) => a + b, 0);
            let layer1Sum = layer1Filter.map((s) => s.squares.get(PID_WATER_LIVE_SQUARE).height).reduce((a, b) => a + b, 0);

            layer0Filter.forEach((box) => {
                let boxW = box.squares.get(PID_WATER_LIVE_SQUARE);
                if (boxW.height > 0 && boxW.nbLeft.squares.get(PID_SOIL_LIVE_SQUARE) == null && boxW.nbLeft.squares.get(PID_WATER_LIVE_SQUARE) == null) {
                    boxW.height /= 2;
                    boxW.nbLeft.addSquare(PID_WATER_LIVE_SQUARE, boxW.nbLeft.posX, boxW.nbLeft.posY, boxW.height)
                }

                if (boxW.height > 0 && boxW.nbRight.squares.get(PID_SOIL_LIVE_SQUARE) == null && boxW.nbRight.squares.get(PID_WATER_LIVE_SQUARE) == null) {
                    boxW.height /= 2;
                    boxW.nbRight.addSquare(PID_WATER_LIVE_SQUARE, boxW.nbRight.posX, boxW.nbRight.posY, boxW.height)
                }
            })
            layer0Filter.forEach((box) => box.squares.get(PID_WATER_LIVE_SQUARE).height = layer0Sum / layer0Filter.length + ((layer1Sum - layer1Filter.length) / layer0Filter.length));
            layer1Filter.forEach((box) => box.squares.get(PID_WATER_LIVE_SQUARE).height = 1);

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

    getSound(aim, posX, posY) {
        let sum = 0;
        let sp = 4;

        this.sound.keys().forEach((x) => this.sound.get(x).keys().forEach((y) => this.sound.get(x).get(y).forEach((arr) => {
            let d = getDist(arr[0], arr[1], posX, posY);
            // 1 min, 100 max
            // sum += 0.125 * Math.sin(Date.now() / 50 + 1 * d ** 0.5);

            /// bounds: 
            // at freq .02, amp .03
            // at freq 1, 

            let amp = .3;
            let freq = .005;
            let offset = (d ** 0.5) * (freq * 1000);
            sum += amp * Math.sin(Date.now() * freq + offset);


            amp = .3
            freq = .01;
            offset = (d ** 0.5) * (freq * 1000);
            sum += amp * Math.sin(Date.now() * freq + offset);

            
            // for (let i = 2; i < aim.audioAnalyser.frequencyBinCount; i += 1) {
            //         // amp += .01 * aim.frameData[i] / 255;
            //     if ((i % sp == 0) && isFinite(aim.frameData[i]) && aim.frameData[i] != 0) {
            //         // freq = (1 - i / aim.audioAnalyser.frequencyBinCount) * .0001;
            //         freq = 100;
            //         sum += amp * Math.sin(Date.now() * freq + offset);
            //     }
            // }
        })))
        return sum

    }

    addSound(posX, posY, freq, db) {
        freq = 1;
        db = .1;

        this.sound.clear();

        this.sound.set(posX, this.sound.get(posX) ?? new Map());
        this._mx = this.sound.get(posX);
        this._mx.set(posY, this._mx.get(posY) ?? []);
        this._mx.get(posY)[0] = [posX, posY];
    }
}