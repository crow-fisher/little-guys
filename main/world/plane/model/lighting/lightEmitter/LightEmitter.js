export class LightEmitter {
    constructor() {
        this.lightSourceBoxes = [];
    }
    update() {
        this.lightSourceBoxes.forEach((box) => box.update());
    }
}