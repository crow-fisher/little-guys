import { RuntimeComponent } from "../runtimeComponent.js";
import { AudioInputManager } from "./input/AudioInputManager.js";

export class AudioManager extends RuntimeComponent {
    constructor() {
        super();
        this.audioInputManager = new AudioInputManager(this);
    }
    di(mainManager) {
        super.di(mainManager);
        this.audioInputManager.di(mainManager);
    }

    postConstruct() {
        this.audioInputManager.postConstruct();
    }

    update() {
        this.audioInputManager.update();
    }
}