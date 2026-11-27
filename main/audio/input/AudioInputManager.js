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
        this.audioAnalyser.fftSize = 512;
        this.frameData = new Float32Array(this.audioAnalyser.frequencyBinCount);

        navigator.mediaDevices
            .getUserMedia({ video: false, audio: true })
            .then((stream) => {
                this.audioSrc = this.audioCtx.createMediaStreamSource(stream)
                this.audioSrc.connect(this.audioAnalyser);

                // this.mediaRecorder = new MediaRecorder(stream);
                // this.mediaRecorder.ondataavailable = (evt) => this.onData(evt.data);
            });

    }

    update() {
        if (this.mainManager.inputManager.mouseManager.isButtonPressed(1)) {
            this.audioAnalyser.getFloatFrequencyData(this.frameData);
            console.log(this.frameData);
        }
    }

    toggleRecording() {
        if (this.recording) {
            this.recording = false;
        } else {
            this.recording = true;
        }
    }

    onData(data) {
        console.log(data);
    }
}