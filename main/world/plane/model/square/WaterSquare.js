import { clamp } from "../../../../util/func.js";
import { multiplyVectorByScalar } from "../../../../util/vector.js";
import { PID_LIVE_SQUARE, PID_WATER_LIVE_SQUARE } from "../../const/squarePID.js";
import { WaterGroup } from "../WaterGroup.js";
import { LiveSquare } from "./LiveSquare.js";

export class WaterSquare extends LiveSquare {
    constructor(posX, posY, height = 1) {
        super(posX, posY);
        this.PID = PID_WATER_LIVE_SQUARE;
        this.height = height;
        this.opacity = .2;
        this.lfr = .41;
        this.waterGroup = new WaterGroup();
        this.lastWaterTick = 0;
        this.processMaterialColor();
    }

    update(box) {
        super.update(box);
        if (this.lastWaterTick != box.plane.planeManager.mainManager.timeManager.curDate)
            this.flowTick(box);

        this.neighborCollapse(box);

        this.materialColorRgb = multiplyVectorByScalar([78, 201, 195], .8 + .2 * this.waterGroup.getSound(this.posX, this.posY));
        this.processRenderColor(box);
    }
    flowTick(box) {
        if (this.speedY > 0) {
            return;
        }
        this.waterGroup.reset(box.plane.gid++);
        this.discoverGroup(box, this.waterGroup, box.plane.planeManager.mainManager.timeManager.curDate);
        this.waterGroup.flowTick();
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

        this.nbLeftW = this.nbLeft?.squares.get(PID_WATER_LIVE_SQUARE);
        this.nbRightW = this.nbRight?.squares.get(PID_WATER_LIVE_SQUARE);
        this.nbBotW = this.nbBot?.squares.get(PID_WATER_LIVE_SQUARE);
        this.nbTopW = this.nbTop?.squares.get(PID_WATER_LIVE_SQUARE);

        this.nbLeftL = this.nbLeft?.squares.get(PID_LIVE_SQUARE);
        this.nbRightL = this.nbRight?.squares.get(PID_LIVE_SQUARE);
        this.nbBotL = this.nbBot?.squares.get(PID_LIVE_SQUARE);
        this.nbTopL = this.nbTop?.squares.get(PID_LIVE_SQUARE);

        group.addSquare(box, this);

        this.nbLeftW?.discoverGroup(this.nbLeft, group, tickTime);
        this.nbRightW?.discoverGroup(this.nbRight, group, tickTime);
        this.nbBotW?.discoverGroup(this.nbBot, group, tickTime);
        this.nbTopW?.discoverGroup(this.nbTop, group, tickTime);
    }

    processMaterialColor() {
        this.materialColorRgb = [78, 201, 195]
    }

    render(planeManager) {
        if (this.nbTopW && (this.nbTopW.nbTopW ?? this.nbTopW.nbTopL))
            return super.render(planeManager)

        if (this.nbTopW && (!this.nbTopW.nbTopW)) {
            return;
        }
        this.wavePath = this.wavePath ?? new Array(5);

        this.wavePath[0] = this.wavePath[0] ?? [0, 0];
        this.wavePath[1] = this.wavePath[1] ?? [0, 0];
        this.wavePath[2] = this.wavePath[2] ?? [0, 0];
        this.wavePath[3] = this.wavePath[3] ?? [0, 0];
        this.wavePath[4] = this.wavePath[4] ?? [0, 0];

        this.wavePath[0][0] = this.posX;
        this.wavePath[0][1] = 1 - this.height + this.posY - this.waterGroup.getSound(this.posX, this.posY)

        this.wavePath[1][0] = this.posX + .5;
        this.wavePath[1][1] = 1 - this.height + this.posY - this.waterGroup.getSound(this.posX + 0.5, this.posY)

        this.wavePath[2][0] = this.posX + 1;
        this.wavePath[2][1] = 1 - this.height + this.posY - this.waterGroup.getSound(this.posX + 1, this.posY)

        this.wavePath[3][0] = this.posX + 1;
        this.wavePath[3][1] = 1 - this.height + this.posY + this.height + this.nbBotW?.height;

        this.wavePath[4][0] = this.posX;
        this.wavePath[4][1] = 1 - this.height + this.posY + this.height + this.nbBotW?.height;

        planeManager.canvasManager.context.fillStyle = this.renderColor;
        planeManager.canvasManager.renderPath(this.wavePath);

    }

    neighborCollapse(box) {
        if (this.height == 1) {
            return;
        }
        if (this.nbTopW == null) {
            return;
        }

        if (this.nbTopW.height <= 0) {
            box.plane.delete(this.nbTopW, this.nbTop)
            return;
        }
        if (this.height > 1) {
            this.nbTopW.height += (this.height - 1);
            this.height = 1;
        } else {
            let amount = Math.max(1 - this.height, this.nbTopW.height);
            this.height += amount;
            this.nbTopW.height -= amount;
        }
    }
}