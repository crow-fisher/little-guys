
import { rgbToRgba } from "../../../../color/color.js";
import { hsvToRgb, rgb2hsv } from "../../../../common.js";
import { clamp } from "../../../../util/func.js";
import { addVectors, multiplyVectorByScalarCopy, multiplyVectorByScalarDest, multiplyVectorsDest, multiplyVectorsMultDest } from "../../../../util/vector.js";
import { LiveSquare } from "./LiveSquare.js";

// maps in form "water containment" / "matric pressure in atmospheres"
export const clayMatricPressureMap = [
    [0, -7],
    [0.28, -4.2],
    [0.45, -2.5],
    [0.48, -2],
    [0.49, 0]
];
export const siltMatricPressureMap = [
    [0, -7],
    [0.09, -4.2],
    [0.15, -2.3],
    [0.26, -2],
    [0.42, 0]
];
export const sandMatricPressureMap = [
    [0, -7],
    [0.06, -2],
    [0.40, 0]
]

export class SoilSquare extends LiveSquare {
    constructor(posX, posY, materialConfig) {
        super(posX, posY, materialConfig);

        this.colorSand = [0, 0, 0];
        this.colorSilt = [0, 0, 0];
        this.colorClay = [0, 0, 0];

        this.processMaterialConfig(materialConfig);
        this.processMaterialColor();

    }
    update(box) {
        super.update(box);
    }
    render(planeManager) {
        if (planeManager.mcc.live.visibilityMask & 1 == 1)
            super.render(planeManager);
    }
    processRenderColor(box) {
        this.renderColor = rgbToRgba(...multiplyVectorsMultDest(this.materialColorRgb, box.lighting, 1 - (this.waterContainment * .5), this.renderColorRgb), this.opacity);
    }
    // variants
    processMaterialConfig(materialConfig) {
        this.type = materialConfig.type;
        this.sand = materialConfig.sand;
        this.silt = materialConfig.silt;
        this.clay = materialConfig.clay;
        this.waterContainment = this.getInverseMatricPressure(materialConfig.waterContainment + 3 * Math.sin(Date.now() / 100));

        this.randomize();

        this.offsetHue = materialConfig.offsetHue;
        this.offsetSaturation = materialConfig.offsetSaturation;
        this.offsetValue = materialConfig.offsetValue;
        if (this.type >= 1) {
            this.gravity = false;
        } else {
            this.gravity = true;
        }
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
    randomize() {
        let rand1 = (Math.random() - 0.5) * 0.4;
        let rand2 = (Math.random() - 0.5) * 0.4;
        let rand3 = (Math.random() - 0.5) * 0.4;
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
    // waterflow mechanics
    percolateInnerMoisture() {
        let startWaterContainment = this.waterContainment;
        getNeighbors(this.posX, this.posY)
            .filter((sq) => sq.proto == this.proto)
            .filter((sq) => {
                if (sq.waterContainment < sq.waterContainmentMax) {
                    return true;
                } else {
                    return false;
                }
            })
            .forEach((sq) => {
                let thisWaterPressure = this.getMatricPressure(this.waterContainment);
                let sqWaterPressure = sq.getMatricPressure(sq.waterContainment) + (sq.getGravitationalPressure() - this.getGravitationalPressure());

                if (isNaN(thisWaterPressure) || isNaN(sqWaterPressure)) {
                    return;
                }
                if (thisWaterPressure < sqWaterPressure || thisWaterPressure < -2) {
                    return;
                }
                let meanPressure = (thisWaterPressure + sqWaterPressure) / 2;
                let meanPressureWaterContainment = this.getInverseMatricPressure(meanPressure);
                let thisDiff = (this.waterContainment - meanPressureWaterContainment) / this.getWaterflowRate();
                let sqDiff = (this.waterContainment - meanPressureWaterContainment) / sq.getWaterflowRate();
                let diff = Math.min(thisDiff, sqDiff) / 2;
                diff = Math.min(this.waterContainment, Math.max(0, Math.min(diff, sq.waterContainmentMax - sq.waterContainment)));
                this.waterContainment -= diff;
                sq.waterContainment += diff;
            });

        let endWaterContainment = this.waterContainment;
        let diff = startWaterContainment - endWaterContainment;

        let min = 0.00001;
        let max = 0.001;
        let minP = 0.97;
        let maxP = 0;

        let nextPercolationFactor = null;
        if (diff < min) {
            nextPercolationFactor = minP;
        } else if (diff > max) {
            nextPercolationFactor = maxP;
        } else {
            let invLerp = (diff - min) / (max - min);
            nextPercolationFactor = (maxP - minP) * invLerp + minP;
        }

        nextPercolationFactor ** 0.1;
        this.percolationFactor = this.percolationFactor * 0.5 + 0.5 * nextPercolationFactor;

        if (this.waterContainment < this.waterContainmentMax) {
            return;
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
    getMatricPressure(waterContainment) {
        return (
            this.clay * this.getPressureGeneric(waterContainment, clayMatricPressureMap)
            + this.silt * this.getPressureGeneric(waterContainment, siltMatricPressureMap)
            + this.sand * this.getPressureGeneric(waterContainment, sandMatricPressureMap)
        );
    }
    getGravitationalPressure() {
        return -0.02 * 9.8 * this.posY;
    }

}   