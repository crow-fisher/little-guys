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
    }
    flowTick(box) {
        box._lastWaterStep = 0;
        this.discoverGroup(box);
        box._lastWaterStep = 1;
        this.apply
    }

    discoverGroup(box) {
        if (this.lastWaterTick == box.plane.planeManager.mainManager.timeManager.curDate) {
            return;
        }
        this.lastWaterTick = box.plane.planeManager.mainManager.timeManager.curDate;
        this.nbLeft = box.nbLeft()?.squares.get(this.PID);
        this.nbRight = box.nbRight()?.squares.get(this.PID);
        this.nbBot = box.nbBot()?.squares.get(this.PID);
        this.nbTop = box.nbTop()?.squares.get(this.PID);
        this.nbLeft?.discoverGroup(box);
        this.nbRight?.discoverGroup(box);
        this.nbBot?.discoverGroup(box);
        this.nbTop?.discoverGroup(box);
    }

    processColor () {
        this.colorRgb = [78, 201, 195]
    }
}