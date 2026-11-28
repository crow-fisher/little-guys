import { RuntimeComponent } from "../../runtimeComponent.js";

// https://gist.github.com/torgeir/6627296
export class AudioInputManager extends RuntimeComponent {
    constructor(audioManager) {
        super();
        this.audioManager = audioManager;
    }

    postConstruct() {
        this.audioCtx = new AudioContext();
        console.log(this.audioCtx.sampleRate);
        this.audioAnalyser = this.audioCtx.createAnalyser();
        this.frameData = new Uint8Array(this.audioCtx.sampleRate / 2);

        for (let i = 0; i < this.frameData.length; i++) {
            this.frameData[i] = 0;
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
            this.audioAnalyser.getByteFrequencyData(this.frameData);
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