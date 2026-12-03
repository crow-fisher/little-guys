
import { rgbToRgba } from "../../../../color/color.js";
import { hsvToRgb, rgb2hsv } from "../../../../common.js";
import { clamp } from "../../../../util/func.js";
import { addVectors, getVec2LengthSquared, multiplyVectorByScalarCopy, multiplyVectorByScalarDest, multiplyVectorsDest, multiplyVectorsMultDest } from "../../../../util/vector.js";
import { PID_WATER_LIVE_SQUARE } from "../../const/squarePID.js";
import { LiveSquare } from "./LiveSquare.js";

// maps in form "water containment" / "matric pressure in atmospheres"
export const clayMatricPressureMap = [
    [0, -7],
    [0.28, -4.2],
    [0.45, -2.5],
    [0.48, -2],
    [0.5, 0]
];
export const siltMatricPressureMap = [
    [0, -7],
    [0.09, -4.2],
    [0.15, -2.3],
    [0.26, -2],
    [0.5, 0]
];
export const sandMatricPressureMap = [
    [0, -7],
    [0.06, -2],
    [0.5, 0]
]

export class SoilSquare extends LiveSquare {
    constructor(posX, posY, materialConfig) {
        super(posX, posY, materialConfig);

        this.colorSand = [0, 0, 0];
        this.colorSilt = [0, 0, 0];
        this.colorClay = [0, 0, 0];

        this.waterflowRate = 1;
        this.waterContainment = 0;

        this.setMaterialConfig(materialConfig);
    }
    update(box) {
        super.update(box);
        this.percolateInnerMoisture(box);
        this.outflowWater(box);
        this.cascadePhysics(box);
    }
    render(planeManager) {
        if (planeManager.mcc.live.visibilityMask & 1 == 1)
            super.render(planeManager);
    }

    setMaterialConfig(materialConfig) {
        if (materialConfig) {
            this.processMaterialConfig(materialConfig);
            this.processMaterialColor();
            this.processMaterialProperties();
        }
    }
    processRenderColor(box) {
        this.renderColor = rgbToRgba(...multiplyVectorsMultDest(this.materialColorRgb, box.lighting, 1 - (this.waterContainment * .5), this.renderColorRgb), this.opacity);
    }
    processMaterialConfig(materialConfig) {
        this.type = materialConfig.type;
        this.sand = materialConfig.sand;
        this.silt = materialConfig.silt;
        this.clay = materialConfig.clay;

        this.waterContainment = this.getInverseMatricPressure(materialConfig.waterContainment);
        this.randomize(materialConfig);

        this.offsetHue = materialConfig.offsetHue;
        this.offsetSaturation = materialConfig.offsetSaturation;
        this.offsetValue = materialConfig.offsetValue;
        if (this.type == 1) {
            this.gravity = false;
        } else {
            this.gravity = true;
        }
    }
    randomize(materialConfig) {
        if (materialConfig.randFactor == 0) {
            return;
        }
        let rand1 = (Math.random() - 0.5) * materialConfig.randFactor;
        let rand2 = (Math.random() - 0.5) * materialConfig.randFactor;
        let rand3 = (Math.random() - 0.5) * materialConfig.randFactor;
        this.clay *= (1 + rand1);
        this.silt *= (1 + rand2);
        this.sand *= (1 + rand3);
        let sum = this.clay + this.silt + this.sand;
        this.clay *= (1 / sum);
        this.silt *= (1 / sum);
        this.sand *= (1 / sum);
        this.clay = clamp(this.clay);
        this.silt = clamp(this.silt, 0, 1 - this.clay);
        this.sand = 1 - (this.clay + this.silt);
    }
    processMaterialColor() {
        this.materialColorBaseArr = [[[201, 144, 98], [61, 45, 33], [139, 76, 51]], [[60, 71, 134], [3, 0, 3], [130, 130, 151]]];
        multiplyVectorByScalarDest(this.materialColorBaseArr[this.type][0], this.sand, this.colorSand);
        multiplyVectorByScalarDest(this.materialColorBaseArr[this.type][1], this.silt, this.colorSilt);
        multiplyVectorByScalarDest(this.materialColorBaseArr[this.type][2], this.clay, this.colorClay);
        this.materialColorRaw = [
            this.colorSand[0] + this.colorSilt[0] + this.colorClay[0],
            this.colorSand[1] + this.colorSilt[1] + this.colorClay[1],
            this.colorSand[2] + this.colorSilt[2] + this.colorClay[2]
        ]
        this.materialColorHsv = rgb2hsv(...this.materialColorRaw)
        this.materialColorHsvAdj = addVectors(this.materialColorHsv, [this.offsetHue, this.offsetSaturation, this.offsetValue]);
        this.materialColorRgb = hsvToRgb(...this.materialColorHsvAdj);
    }
    processMaterialProperties() {
        this.processWaterflowProperties();
    }
    processWaterflowProperties() {
        let clayRate = 2;
        let siltRate = 1.5;
        let sandRate = 0.92;
        let power = 10;
        let baseRet = (
            this.sand * sandRate +
            this.silt * siltRate +
            this.clay * clayRate) ** power;
        let sandMult = 1 + Math.max(0, this.sand - 0.9) * 40;
        baseRet *= sandMult;
        this.waterflowRate = Math.max(1, baseRet) * (1 + 100 * this.type)
    }
    percolateInnerMoisture(box) {
        this.percolateNeighborMoisture(this.nbLeftS)
        this.percolateNeighborMoisture(this.nbRightS)
        this.percolateNeighborMoisture(this.nbBotS)
        this.percolateNeighborMoisture(this.nbTopS)
    }
    percolateNeighborMoisture(neighbor) {
        if (neighbor == null)
            return;
        this._smp = this.getMatricPressure() + this.getGravitationalPressure();
        this._nmp = neighbor.getMatricPressure() + neighbor.getGravitationalPressure();
        if (this._nmp > this._smp)
            return;
        this._mpd = (this._smp - this._nmp) / ((this.waterflowRate + neighbor.waterflowRate) / 2);
        this._wfr = clamp(this._mpd / 100, 0, this.waterContainment, (.5 - neighbor.waterContainment))
        this.waterContainment -= this._wfr;
        neighbor.waterContainment += this._wfr;
    }
    outflowWater(box) {
        if (this.nbCentW != null)
            return;
        if (this.waterContainment >= .47) {
            box.addSquare(PID_WATER_LIVE_SQUARE, box.posX, box.posY, .01);
            this.waterContainment -= .01;
        }
    }

    getInversePressureGeneric(waterContainment, refArr) {
        return this.getPressureGeneric(waterContainment, Array.from(refArr.map((vec) => [vec[1], vec[0]])));
    }
    getPressureGeneric(waterContainment, refArr) {
        if (refArr.length === 0) {
            return 0;
        }

        let lower = refArr[0];
        let upper = refArr[refArr.length - 1];

        if (waterContainment <= lower[0]) {
            return lower[1];
        }
        if (waterContainment >= upper[0]) {
            return upper[1];
        }

        for (let i = 0; i < refArr.length; i++) {
            let entry = refArr[i];
            if (entry[0] < waterContainment && entry[0] > lower[0]) {
                lower = entry;
            }
            if (entry[0] > waterContainment && entry[0] < upper[0]) {
                upper = entry;
            }
        }

        let t = (waterContainment - lower[0]) / (upper[0] - lower[0]);
        let interpolated = lower[1] + t * (upper[1] - lower[1]);
        return interpolated;
    }
    getInverseMatricPressure(waterPressure) {
        return (
            this.clay * this.getInversePressureGeneric(waterPressure, clayMatricPressureMap)
            + this.silt * this.getInversePressureGeneric(waterPressure, siltMatricPressureMap)
            + this.sand * this.getInversePressureGeneric(waterPressure, sandMatricPressureMap)
        );
    }
    getMatricPressure() {
        return (
            this.clay * this.getPressureGeneric(this.waterContainment, clayMatricPressureMap)
            + this.silt * this.getPressureGeneric(this.waterContainment, siltMatricPressureMap)
            + this.sand * this.getPressureGeneric(this.waterContainment, sandMatricPressureMap)
        );
    }
    getGravitationalPressure() {
        return -0.02 * 9.8 * this.posY;
    }

    cascadePhysics(box) {
        if (!this.gravity) 
            return;
        if (this.force[1] <= 1) {
            return;
        }
        if (getVec2LengthSquared(this.speed) != 0) {
            return;
        }

        this.cascadeNeighbor(box, this.nbLeft);
        this.cascadeNeighbor(box, this.nbRight);

    }

    cascadeNeighbor(box, nb) {
        if (nb.squares.get(this.pid) == null) {
            box.plane.move(this, box, nb);
            this.posX = nb.posX + (this.posX % 1);
            this.posY = nb.posY + (this.posY % 1);
            this.text = this.posY;
        }
    }

}   