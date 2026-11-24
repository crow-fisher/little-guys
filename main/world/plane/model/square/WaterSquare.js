import { multiplyVectorByScalar } from "../../../../util/vector.js";
import { PID_WATER_LIVE_SQUARE } from "../../const/squarePID.js";
import { WaterGroup } from "../WaterGroup.js";
import { LiveSquare } from "./LiveSquare.js";

export class WaterSquare extends LiveSquare {
    constructor(posX, posY, materialConfig) {
        super(posX, posY, materialConfig);
        this.PID = PID_WATER_LIVE_SQUARE;
        this.opacity = .2;
        this.lfr = .41;
        this.waterGroup = new WaterGroup();
        this.lastWaterTick = 0;
        this.processColor();
    }

    update(box) {
        super.update(box);
        if (this.lastWaterTick != box.plane.planeManager.mainManager.timeManager.curDate)
            this.flowTick(box);

        this.colorRgb = multiplyVectorByScalar([78, 201, 195], .8 + .2 * this.waterGroup.getSound(this.posX, this.posY));
        this.processLighting(box);
    }
    flowTick(box) {
        if (this.speedY > 0) {
            return;
        }
        this.waterGroup = this.waterGroup ?? new WaterGroup();
        this.waterGroup.reset(box.plane.gid++);

        this.discoverGroup(box, this.waterGroup, box.plane.planeManager.mainManager.timeManager.curDate);

        let candKeys = Array.from(this.waterGroup.boxC.keys()).sort((a, b) => a - b);
        let targKeys = Array.from(this.waterGroup.boxT.keys()).sort((a, b) => b - a);

        let i = 0;
        while (candKeys.length > i && targKeys.length > i) {
            let candKey = candKeys.at(i);
            let targKey = targKeys.at(i);
            i += 1;
            if (targKey <= candKey) {
                return;
            }
            let candIter = this.waterGroup.boxC.get(candKey).values();
            let targIter = this.waterGroup.boxT.get(targKey).values();

            let candBox, targBox, candSq;
            while (
                !(candBox = candIter.next()).done &&
                !(targBox = targIter.next()).done &&
                (candSq = candBox.value.squares.get(this.PID)) &&
                Math.random() > .3) {
                candBox.value.plane.move(candSq, candBox.value, targBox.value);
                candSq.posX = targBox.value.posX;
                candSq.posY = targBox.value.posY;
            }
        }

    }

    discoverGroup(box, group, tickTime) {
        if (this.lastWaterTick == tickTime) {
            return;
        }
        this.lastWaterTick = tickTime;
        this.waterGroup = group;

        this.nbLeft = box.nbLeft(true)
        this.nbRight = box.nbRight(true)
        this.nbBot = box.nbBot(true)
        this.nbTop = box.nbTop(true)

        this.nbLeftW = this.nbLeft?.squares.get(this.PID)
        this.nbRightW = this.nbRight?.squares.get(this.PID)
        this.nbBotW = this.nbBot?.squares.get(this.PID)
        this.nbTopW = this.nbTop?.squares.get(this.PID)

        this.nbLeftS = this.nbLeft?.squares.get(Math.floor(this.PID))
        this.nbRightS = this.nbRight?.squares.get(Math.floor(this.PID))
        this.nbBotS = this.nbBot?.squares.get(Math.floor(this.PID))
        this.nbTopS = this.nbTop?.squares.get(Math.floor(this.PID))

        group.addSquare(box, this);

        this.nbLeftW?.discoverGroup(this.nbLeft, group, tickTime);
        this.nbRightW?.discoverGroup(this.nbRight, group, tickTime);
        this.nbBotW?.discoverGroup(this.nbBot, group, tickTime);
        this.nbTopW?.discoverGroup(this.nbTop, group, tickTime);
    }

    processColor() {
        this.colorRgb = [78, 201, 195]
    }
}