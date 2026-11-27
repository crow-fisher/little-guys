import { RuntimeComponent } from "../../runtimeComponent.js";

// https://gist.github.com/torgeir/6627296
export class AudioInputManager extends RuntimeComponent {
    constructor(audioManager) {
        super();
        this.audioManager = audioManager;
    }

    postConstruct() {
        this.audioCtx = new AudioContext();
        this.audioAnalyser = this.audioCtx.createAnalyser();
        this.audioAnalyser.fftSize = 64;
        this.frameData = new Float32Array(this.audioAnalyser.frequencyBinCount);

        for (let i = 0; i < this.frameData.length; i++) {
            this.frameData[i] = -127;
        }
        navigator.mediaDevices
            .getUserMedia({ video: false, audio: true })
            .then((stream) => {
                this.audioSrc = this.audioCtx.createMediaStreamSource(stream)
                this.audioSrc.connect(this.audioAnalyser);
            });

    }

    update() {
        if (this.mainManager.inputManager.mouseManager.isFrameButtonPressed(1)) {
            this.toggleRecording();
        }

        if (this.recording) {
            this.audioAnalyser.getFloatFrequencyData(this.frameData);

        }
        
    }

    toggleRecording() {
        if (this.recording) {
            this.recording = false;
        } else {
            this.recording = true;
        }
        console.log("toggle: " , this.recording);
    }

    onData(data) {
        console.log(data);
    }
}