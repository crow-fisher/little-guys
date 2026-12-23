import { HUEMAP } from "../color/hue.js";
import { hsvToHex } from "../color/color.js";
import { RuntimeComponent } from "../runtimeComponent.js";
import { invlerp } from "../common.js";

export class CanvasManager extends RuntimeComponent {
    constructor() {
        super();
        this.canvas = document.getElementById("main");
        this.pointerLock = false;
        this.addCallbacks();
        this.resize();
    }

    di(mainManager) {
        super.di(mainManager);
        this.cameraManager = mainManager.cameraManager;
    }

    tx(x) {
        return (x - this.cameraManager.windowWidthStart) * this.cameraManager.camera2Zoom;
    }

    ty(y) {
        return (y - this.cameraManager.windowHeightStart) * this.cameraManager.camera2Zoom;
    }

    renderSquare2D(px, py, sx, sy) {
        sx *= this.cameraManager.camera2Zoom;
        sy *= this.cameraManager.camera2Zoom;

        px = this.tx(px);
        py = this.ty(py);

        this.context.fillRect(
            px,
            py,
            sx,
            sy
        );
    }

    renderLine(pathRef) {
        this.context.beginPath();
        this.context.moveTo(this.tx(pathRef[0][0]), this.ty(pathRef[0][1]));
        this.context.lineTo(this.tx(pathRef[1][0]), this.ty(pathRef[1][1]));
        this.context.stroke();
    }

    renderPath(pathRef) {
        this.context.beginPath();
        this.context.moveTo(this.tx(pathRef[0][0]), this.ty(pathRef[0][1]));
        for (let i = 1; i < pathRef.length; i++) {
            this.context.lineTo(this.tx(pathRef[i][0]), this.ty(pathRef[i][1]));
        }
        this.context.closePath();
        this.context.fill();
    }

    renderText(px, py, size, text) {
        size *= this.cameraManager.camera2Zoom;
        px -= this.cameraManager.windowWidthStart;
        px *= this.cameraManager.camera2Zoom;
        py -= this.cameraManager.windowHeightStart;
        py *= this.cameraManager.camera2Zoom;
        this.context.font = size + "px courier";
        this.context.fillText(text, px, py);
    }

    postConstruct() {
        this.context = this.canvas.getContext('2d');
    }

    lockPointer() {
        try {
            this.canvas.requestPointerLock({ unadjustedMovement: true });
            this.pointerLock = true;
        } catch (error) {
            console.log("NotAllowedError or something....", error)
        }
    }

    unlockPointer() {
        if (document.pointerLockElement == this.canvas) {
            document.exitPointerLock();
        }
        this.pointerLock = false;
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight + 10;
    }

    render() {
        this.context.fillStyle = hsvToHex((Date.now() / 20) % 360 + 60, .3, .15)
        this.context.fillRect(
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );
        this.context.font = this.canvas.width / 20 + "px courier";
        this.context.fillStyle = "#000000"
        this.context.fillText((new Date()).toISOString(), 0, this.canvas.height / 10);
    }

    addCallbacks() {
        this.canvas.addEventListener('mousemove', (e) => this.mainManager.mousemove(e), false);
        this.canvas.addEventListener('mousedown', (e) => this.mainManager.mousedown(e));
        this.canvas.addEventListener('mouseup', (e) => this.mainManager.mouseup(e));

        // this.canvas.addEventListener('onkeydown', (e) => this.mainManager.onkeydown(e));
        // this.canvas.addEventListener('onkeyup', (e) => this.mainManager.onkeyup(e));
        this.canvas.onkeydown = (e) => this.mainManager.onkeydown(e);
        this.canvas.onkeyup = (e) => this.mainManager.onkeyup(e);
        this.canvas.onwheel = (e) => this.mainManager.onwheel(e);
    }
}