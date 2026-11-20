export class Group {
    constructor(gid) {
        this.gid = gid;
        this.squares = new Set();
        this.minY = 10 ** 8;
        this.maxY = -(10 ** 8);
    }
    reset() {
        this.squares.clear();
        this.minY = 10 ** 8;
        this.maxY = -(10 ** 8);
    }
    addSquare(square) {
        this.squares.add(square);
        this.minY = Math.min(this.minY, square.posY);
        this.maxY = Math.max(this.maxY, square.posY);
    }
}