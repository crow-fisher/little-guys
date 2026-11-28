import { RuntimeComponent } from "../../runtimeComponent.js";

// https://blog.addpipe.com/understanding-audio-frequency-analysis-in-javascript-a-guide-to-using-analysernode-and-getbytefrequencydata/
export class AudioInputManager extends RuntimeComponent {
    constructor(audioManager) {
        super();
        this.audioManager = audioManager;
    }

    postConstruct() {
        this.audioCtx = new AudioContext();
        this.audioAnalyser = this.audioCtx.createAnalyser();
        this.frameData = new Uint8Array(this.audioCtx.sampleRate / 2);

        this.audioAnalyser.fftSize = 512;
        
        this.sampleRate = this.audioCtx.sampleRate; // Usually 44100 or 48000
        this.fftSize = this.audioAnalyser.fftSize; // 2048
        this.frequencyBinCount = this.audioAnalyser.frequencyBinCount; // 1024
        this.frequencyPerBin = this.sampleRate / this.fftSize;

        for (let i = 0; i < this.frameData.length; i++) {
            this.frameData[i] = 0;
        }
        navigator.mediaDevices
            .getUserMedia({ video: false, audio: true })
            .then((stream) => {
                this.audioSrc = this.audioCtx.createMediaStreamSource(stream)
                this.audioSrc.connect(this.audioAnalyser);
                this.audioAnalyser.connect(this.audioCtx.destination);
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