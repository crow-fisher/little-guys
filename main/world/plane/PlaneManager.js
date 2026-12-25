import { processRangeToOne } from "../../common.js";
import { RuntimeComponent } from "../../runtimeComponent.js";
import { clamp } from "../../util/func.js";
import { addVec4Mult, multiplyVectorByScalar } from "../../util/vector.js";
import { Plane } from "./model/Plane.js";
import { StaticSquare } from "./model/square/StaticSquare.js";
import { PathTracedLightSource } from "./model/lighting/lightSource/PathTracedLightSource.js";
import { Square } from "./model/square/Square.js";
import { WaterSquare } from "./model/square/WaterSquare.js";
import { SoilSquare } from "./model/square/SoilSquare.js";
import { PID_LIVE_SQUARE, PID_SOIL_LIVE_SQUARE, PID_STATIC_SQUARE, PID_WATER_LIVE_SQUARE } from "./const/squarePID.js";
import { LiveSquare } from "./model/square/LiveSquare.js";

export class PlaneManager extends RuntimeComponent {
    constructor(blockManager) {
        super();
        this.blockManager = blockManager;
        this.staticPlanes = [];
        this.livePlanes = [];
        this.planes = [null, this.staticPlanes, this.livePlanes];
    }

    di(mainManager) {
        super.di(mainManager)
        this.uiManager = this.mainManager.uiManager;
        this.inputManager = this.mainManager.inputManager;
        this.mouseManager = this.mainManager.inputManager.mouseManager;
        this.canvasManager = this.mainManager.canvasManager;
        this.cameraManager = this.mainManager.cameraManager;
    }

    postConstruct() {
        this.lightSourceId = 0;

        this.clickTime = 0;
        this.clickPoints = [];
        this.clickIdx = -1;
    }

    update() {
        this.mcc = this.uiManager.manipulationComponent.config();
        this.prepareBrushes();
        this.clickRoutine();
        this.flagRoutine();
        this.staticPlanes.forEach((plane) => plane.update());
        this.livePlanes.forEach((plane) => plane.update());
    }

    render() {
        this.staticPlanes.forEach((plane) => plane.render());
        this.livePlanes.forEach((plane) => plane.render());
    }

    clickRoutine() {
        if (this.uiManager.frameLastTouched) {
            return;
        }
        if (this.mouseManager.isButtonPressed(0) || this.mouseManager.isButtonPressed(2)) {
            if (this.clickTime != this.mouseManager.time) {
                this.clickTime = this.mouseManager.time;
                this.clickIdx = 0;
            }
            this.clickPoints[this.clickIdx] = this.clickPoints[this.clickIdx] ?? structuredClone(this.mouseManager.offset);
            this.clickPoints[this.clickIdx].x = this.mouseManager.offset.x;
            this.clickPoints[this.clickIdx].y = this.mouseManager.offset.y;

            if (this.clickIdx > 1) {
                this.traceLineBetweenPoints(this.clickPoints[this.clickIdx - 1], this.clickPoints[this.clickIdx])
            }

            this.clickIdx++;
        }
    }

    activePlane() {
        if (this.mcc.plane.active == 0) {
            this.staticPlanes[this.mcc.plane.staticIdx] = this.staticPlanes[this.mcc.plane.staticIdx] ?? new Plane(this);
            return this.staticPlanes[this.mcc.plane.staticIdx];
        }
        if (this.mcc.plane.active == 1) {
            this.livePlanes[this.mcc.plane.liveIdx] = this.livePlanes[this.mcc.plane.liveIdx] ?? new Plane(this);
            return this.livePlanes[this.mcc.plane.liveIdx];
        }
    }

    brush(box) {
        if (this.mcc.plane.active == 0) {
            return this.staticBrush(box);
        }
        if (this.mcc.plane.active == 1) {
            return this.liveBrush(box);
        }
    }

    prepareBrushes() {
        this.prepareStaticBrush();
    }

    prepareStaticBrush() {
        this._sbColor = this.mcc.colorConfig.rgbaArr;
        this._sbColorNewSquare = structuredClone(this.mcc.colorConfig.rgbaArr);

        if (this.mcc.static.replaceMode == 0) {
            this._sbColorNewSquare[3] = 0;
        }
    }

    staticBrush(box) {
        if (this.mouseManager.isButtonPressed(0))
            box.squares.set(PID_STATIC_SQUARE, box.squares.get(PID_STATIC_SQUARE) ?? new StaticSquare(this._sxc, this._syc, this._sbColorNewSquare));

        if (box.squares.get(PID_STATIC_SQUARE) && this.mouseManager.isButtonPressed(2)) {
            box.squares.get(PID_STATIC_SQUARE).materialColor[3] -= processRangeToOne(this.mcc.brush.brushStrength * 1);
            if (this.mcc.brush.brushStrength > 80 || box.squares.get(PID_STATIC_SQUARE).renderColor[3] < 0) {
                box.squares.delete(PID_STATIC_SQUARE);
                return;
            }
        }
        if (this.mcc.static.replaceMode == 0 && this.mouseManager.isButtonPressed(0)) {
            let fv = clamp(processRangeToOne(this.mcc.brush.brushStrength * 1));
            multiplyVectorByScalar(box.squares.get(PID_STATIC_SQUARE).materialColor, (1 - fv), 4);
            addVec4Mult(box.squares.get(PID_STATIC_SQUARE).materialColor, this._sbColor, fv);

        }
        box.squares.get(PID_STATIC_SQUARE)?.updateColor();


    }

    waterBrush(box) {
        let newSq, boxSoilSq = box.squares.get(PID_SOIL_LIVE_SQUARE);
        if (boxSoilSq == null || boxSoilSq.waterContainment >= 0.5) {
            newSq = new WaterSquare(this._sxc, this._syc, 1);
            this.activePlane().add(newSq, box);
        } else {
            boxSoilSq.waterContainment += Math.min((.001 / (1 + 100 * boxSoilSq.type)), (0.5 - boxSoilSq.waterContainment));
        }
    }
    airBrush(box) {
        box.airPressure += processRangeToOne(this.mcc.brush.brushStrength);
    }
    liveBrush(box) {
        if (box == null) {
            return;
        }
        switch (this.mcc.live.mode) {
            case 0:
                if (this.mouseManager.isButtonPressed(2)) {
                    if (box.squares.get(PID_SOIL_LIVE_SQUARE) != null) {
                        this.activePlane().delete(box.squares.get(PID_SOIL_LIVE_SQUARE), box);
                    }
                } else {
                    let newSq = new SoilSquare(this._sxc, this._syc, this.mcc.live.materialConfig);
                    this.activePlane().add(newSq, box);
                }
                break;
            case 1:
                if (this.mouseManager.isButtonPressed(2)) {
                    if (box.lightSource != null) {
                        box.lightSource.destroy(this.activePlane());
                        box.lightSource = null;
                    }
                } else {
                    if (box.lightSource == null) {
                        box.lightSource = new PathTracedLightSource(this.lightSourceId++, this.mcc);
                    }
                }
                break;

            case 2:
                // sound
                let waterSq = box.squares.get(PID_WATER_LIVE_SQUARE);
                if (waterSq == null)
                    break;
                waterSq.waterGroup?.addSound(box.posX, box.posY, .001, .00001);
                break;
            case 3:
                return this.waterBrush(box);
            case 4:
                return this.airBrush(box);
            default:
                return;
        }
    }

    traceLineBetweenPoints(p1, p2) {
        let dx = (p2.x - p1.x)
        let dy = (p2.y - p1.y)

        let d = (dx ** 2 + dy ** 2) ** 0.5;
        let cx = p1.x, cy = p1.y;

        for (let i = 0; i <= d; i++) {
            this.doBrushAtPoint(cx, cy);
            cx += (dx / d);
            cy += (dy / d);
        }
    }

    doBrushAtPoint(px, py) {
        this._s = this.mcc.brush.brushSize;
        let cx = this.cameraManager.windowWidthStart + (px / this.cameraManager.totalWidth) * this.cameraManager.windowWidth;
        let cy = this.cameraManager.windowHeightStart + (py / this.cameraManager.totalHeight) * this.cameraManager.windowHeight;

        if (this.mcc.live.mode >= 1 && this.mcc.live.mode < 4) { // light, sound
            return this.liveBrush(this.activePlane().getBox(cx, cy))
        }

        let points = new Set();

        for (let i = 0; i <= this._s; i++) {
            for (let j = 0; j <= this._s; j++) {
                this._d = (i - (this._s / 2)) ** 2 + (j - (this._s / 2)) ** 2;
                if (this._d > this._s)
                    continue;

                this._sx = cx + i - (this._s / 2);
                this._sy = cy + j - (this._s / 2);
                this._sxc = Math.ceil(this._sx);
                this._syc = Math.ceil(this._sy);

                let h = this._sx * 100000 + this._sy
                if (this.mcc.live.mode == 1 && points.has(h)) {
                    continue;
                }
                points.add(h)
                this.brush(this.activePlane().getBox(this._sx, this._sy, true));
            }
        }
    }

    alignSquares(alignFunc) {
        this.activePlane().tickBoxes.forEach((tb) => tb.align(alignFunc));
    }

    flagRoutine() {
        switch (this.mcc.flags.align) {
            case 1:
                this.alignSquares(Math.round);
                break;
            case 2:
                this.alignSquares(Math.ceil);
                break;  
            default:
                break;
        }
        
        this.mcc.flags.align = null;
    }

}