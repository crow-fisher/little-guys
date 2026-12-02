export class CameraControlManager {
    constructor(cameraManager) {
        this.cameraManager = cameraManager;
    }
    isActive() {
        return false;
    }

    process() {
        if (this.isActive()) {
            this.controlRoutine();
        }
    }
    
    controlRoutine() {
    }

    isPointerLocked() {
        return this.mainManager.canvasManager.pointerLock;
    }
}