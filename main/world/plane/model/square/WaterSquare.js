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
        if (box.plane.planeManager.mainManager.timeManager.curDate != this.lastWaterTick) 
            this.flowTick(box);
    }
    flowTick(box) {
        this.discoverGroup(box);
    }

    discoverGroup(box) {
        this.nbLeft = box.nbLeft()?.squares.get(this.PID)
        this.nbRight = box.nbRight()?.squares.get(this.PID)
        this.nbBot = box.nbBot()?.squares.get(this.PID)
        this.nbTop = box.nbTop()?.squares.get(this.PID)
    }

    processColor () {
        this.colorRgb = [78, 201, 195]
    }
}