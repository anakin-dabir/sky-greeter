import { EventEmitter } from "events";
import toast from "react-hot-toast";
import Peer from "simple-peer";

class PeerService extends EventEmitter {
  constructor() {
    super();
    this.peer = null;
    this.localStream = null;
    this.remoteAudioEl = null;
  }

  setAudioElement(element) {
    this.remoteAudioEl = element;
  }

  async startLocalStream() {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      return this.localStream;
    } catch (error) {
      toast.error("Call Failed: Microphone permission denied");
      throw error;
    }
  }

  init(initiator) {
    if (this.peer) this.destroy();

    if (!this.localStream) {
      console.warn("Peer init failed: No local stream");
      return;
    }

    this.peer = new Peer({
      initiator,
      trickle: true,
      stream: this.localStream,
      config: {
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:global.stun.twilio.com:3478" }],
      },
    });

    this.peer.on("signal", data => this.emit("signal", data));

    this.peer.on("stream", stream => {
      this.emit("stream", stream);
      if (this.remoteAudioEl) {
        this.remoteAudioEl.srcObject = stream;
        this.remoteAudioEl.play().catch(e => console.error("Autoplay blocked:", e));
      }
    });

    this.peer.on("connect", () => this.emit("connect"));

    this.peer.on("error", err => {
      console.error("Peer connection error:", err);
      this.emit("error", err);
    });
  }

  signal(data) {
    if (this.peer && !this.peer.destroyed) {
      this.peer.signal(data);
    }
  }

  toggleMic() {
    if (this.localStream) {
      const track = this.localStream.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        return !track.enabled;
      }
    }
    return true;
  }

  async setSpeaker(isActive) {
    if (!this.remoteAudioEl || typeof this.remoteAudioEl.setSinkId !== "function") {
      return;
    }

    try {
      if (!isActive) {
        await this.remoteAudioEl.setSinkId("default");
      } else {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const outputs = devices.filter(d => d.kind === "audiooutput" && d.deviceId !== "default");
        if (outputs.length > 0) {
          await this.remoteAudioEl.setSinkId(outputs[0].deviceId);
        }
      }
    } catch (error) {
      console.error("Error setting audio output:", error);
    }
  }

  destroy() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(t => t.stop());
      this.localStream = null;
    }
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
    if (this.remoteAudioEl) {
      this.remoteAudioEl.srcObject = null;
    }
    this.removeAllListeners();
  }
}

export const peerService = new PeerService();
