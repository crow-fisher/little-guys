import { WaterGroup } from "../WaterGroup.js";
import { LiveSquare } from "./LiveSquare.js";

export class WaterSquare extends LiveSquare {
    constructor(posX, posY, materialConfig) {
        super(posX, posY, materialConfig);
        this.PID = 2.1;
        this.opacity = .2;
        this.lfr = .41;
        this.gravity = true;
        this.lastWaterTick = 0;
    }


    update(box) {
        super.update(box);
        if (this.lastWaterTick != box.plane.planeManager.mainManager.timeManager.curDate) 
            this.flowTick(box);
        // this.text = this.waterGroup.gid;
    }
    flowTick(box) {
        this.waterGroup = this.waterGroup ?? new WaterGroup(box.plane.gid++);
        this.waterGroup.reset();
        this.discoverGroup(box, this.waterGroup, box.plane.planeManager.mainManager.timeManager.curDate);
        let candKeys = Array.from(this.waterGroup.boxC.keys()).sort();
        let targKeys = Array.from(this.waterGroup.boxT.keys()).sort((a, b) => b - a);

        let i = 0;
        while (candKeys.length > i && targKeys.length > i) {
            let candIter = this.waterGroup.boxC.get(candKeys.at(i)).values();
            let targIter = this.waterGroup.boxT.get(targKeys.at(i)).values();
            let candBox, targBox, sq;
            while (!(candBox = candIter.next()).done && !((targBox = targIter.next())).done && (sq = candBox.value.squares.get(this.PID))) {
                candBox.value.plane.move(candBox.value.squares.get(this.PID), targBox.value, candBox.value);
            }
            i += 1;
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

        this.nbLeftS = this.nbLeft?.squares.get(this.PID);
        this.nbRightS = this.nbRight?.squares.get(this.PID);
        this.nbBotS = this.nbBot?.squares.get(this.PID);
        this.nbTopS = this.nbTop?.squares.get(this.PID);

        group.addSquare(box, this);

        this.nbLeftS?.discoverGroup(this.nbLeft, group, tickTime);
        this.nbRightS?.discoverGroup(this.nbRight, group, tickTime);
        this.nbBotS?.discoverGroup(this.nbBot, group, tickTime);
        this.nbTopS?.discoverGroup(this.nbTop, group, tickTime);
    }

    processColor () {
        this.colorRgb = [78, 201, 195]
    }
}