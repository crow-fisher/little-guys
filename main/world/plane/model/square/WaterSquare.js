import { Group } from "../Group.js";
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
        this.text = this.group.gid;
    }
    flowTick(box) {
        this.group = this.group ?? new Group(box.plane.gid++);
        this.group.reset();
        this.discoverGroup(box, this.group, box.plane.planeManager.mainManager.timeManager.curDate);
    }

    discoverGroup(box, group, tickTime) {
        if (this.lastWaterTick == tickTime) {
            return;
        }
        this.lastWaterTick = tickTime;
        this.group = group;
        group.addSquare(this);

        this.nbLeft = box.nbLeft()
        this.nbRight = box.nbRight()
        this.nbBot = box.nbBot()
        this.nbTop = box.nbTop()

        this.nbLeftS = this.nbLeft?.squares.get(this.PID);
        this.nbRightS = this.nbRight?.squares.get(this.PID);
        this.nbBotS = this.nbBot?.squares.get(this.PID);
        this.nbTopS = this.nbTop?.squares.get(this.PID);

        this.nbLeftS?.discoverGroup(this.nbLeft, group, tickTime);
        this.nbRightS?.discoverGroup(this.nbRight, group, tickTime);
        this.nbBotS?.discoverGroup(this.nbBot, group, tickTime);
        this.nbTopS?.discoverGroup(this.nbTop, group, tickTime);
    }

    processColor () {
        this.colorRgb = [78, 201, 195]
    }
}