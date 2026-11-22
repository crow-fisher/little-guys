export class Box {
    constructor(plane, bid, posX, posY) {
        this.plane = plane;
        this.bid = bid;
        this.posX = posX;
        this.posY = posY;
        this.lightSource = null;
        this.lightingSource = new Map();
        this.lightingSourcePrev = new Map();
        this.lightingSourceDelt = new Map();
        this.lighting = [.1, .1, .1];
        this.squares = new Map();
        this.lfrSquare = 0;
        this.lastTouched = Date.now();
    }
    update() {
        this._ltt = this.plane.planeManager.mainManager.timeManager.curDate;
        this.lightingHash = this.plane.lightingHash;
        this.lightSource?.update(this.plane, this);
        this.squares.values().forEach((sq) => sq?.update(this));
    }
    render(planeManager) {
        this.squares.values().forEach((sq) => sq?.render(planeManager));
        this.lightSource?.render(planeManager, this);
    }
    nbLeft(create = false) {
        return this.plane.getBox(this.posX - 1, this.posY, create)
    }
    nbRight(create = false) {
        return this.plane.getBox(this.posX + 1, this.posY, create)
    }
    nbBot(create = false) {
        return this.plane.getBox(this.posX, this.posY + 1, create)
    }
    nbTop(create=false) {
        return this.plane.getBox(this.posX, this.posY - 1, create)
    }

}