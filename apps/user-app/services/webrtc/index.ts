import { RTCPeerConnection, RTCIceCandidate, RTCSessionDescription, mediaDevices, MediaStream } from "react-native-webrtc";
import InCallManager from "react-native-incall-manager";
import EventEmitter from "eventemitter3";
import { toast } from "@/components";

const CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:global.stun.twilio.com:3478" }],
};

class WebRTCService extends EventEmitter {
  private signalQueue: any[] = [];
  private peerConnection: any | null = null;
  private localStream: MediaStream | null = null;
  private iceCandidatesQueue: RTCIceCandidate[] = [];

  async startLocalStream(): Promise<MediaStream> {
    try {
      const stream = (await mediaDevices.getUserMedia({
        audio: true,
        video: false,
      })) as MediaStream;

      this.localStream = stream;

      InCallManager.start({ media: "audio", auto: true });
      InCallManager.setForceSpeakerphoneOn(false);
      InCallManager.setKeepScreenOn(false);

      return stream;
    } catch (error) {
      toast.error("Mic Permissions not granted!");
      console.error("Mic permission error:", error);
      throw error;
    }
  }

  async init(isInitiator: boolean): Promise<void> {
    if (this.peerConnection) this.destroy();

    this.peerConnection = new RTCPeerConnection(CONFIG);

    while (this.signalQueue.length > 0) {
      const pendingSignal = this.signalQueue.shift();
      await this.signal(pendingSignal);
    }

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => {
        this.peerConnection?.addTrack(track, this.localStream!);
      });
    }

    this.peerConnection.onicecandidate = event => {
      if (event.candidate) {
        this.emit("signal", {
          candidate: {
            candidate: event.candidate.candidate,
            sdpMid: event.candidate.sdpMid,
            sdpMLineIndex: event.candidate.sdpMLineIndex,
          },
        });
      }
    };

    this.peerConnection.onconnectionstatechange = () => {
      const state = this.peerConnection?.connectionState;
      if (state === "connected") this.emit("connect");
      if (state === "failed" || state === "closed") this.emit("close");
    };

    this.peerConnection.ontrack = () => {};

    if (isInitiator) {
      this.peerConnection.createDataChannel("chat");
      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);
      this.emit("signal", { type: offer.type, sdp: offer.sdp });
    }
  }

  async signal(data: any): Promise<void> {
    if (!this.peerConnection) {
      console.log("📥 Queuing signal - Connection not ready");
      this.signalQueue.push(data);
      return;
    }

    const signalingState = this.peerConnection.signalingState;

    try {
      if (data.type === "offer" || data.type === "answer") {
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data));

        if (data.type === "offer") {
          if (signalingState !== "stable") {
            console.log("⚠️ Signal: Received offer but state is:", signalingState);
            return;
          }

          const answer = await this.peerConnection.createAnswer();
          await this.peerConnection.setLocalDescription(answer);
          this.emit("signal", { type: answer.type, sdp: answer.sdp });
        }

        while (this.iceCandidatesQueue.length) {
          const c = this.iceCandidatesQueue.shift();
          if (c) await this.peerConnection.addIceCandidate(c);
        }
      } else if (data.candidate) {
        let candidateData = data.candidate;

        if (candidateData.candidate && typeof candidateData.candidate === "object") {
          candidateData = candidateData.candidate;
        }

        if (candidateData.candidate) {
          const candidate = new RTCIceCandidate(candidateData);
          if (this.peerConnection.remoteDescription) {
            await this.peerConnection.addIceCandidate(candidate);
          } else {
            this.iceCandidatesQueue.push(candidate);
          }
        }
      }
    } catch (error) {
      console.error("Signal handling error:", error);
    }
  }

  toggleMic(): boolean {
    if (this.localStream) {
      const audioTrack = this.localStream.getTracks().find(t => t.kind === "audio");
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        return !audioTrack.enabled;
      }
    }
    return true;
  }

  setSpeaker(isActive: boolean): void {
    InCallManager.setForceSpeakerphoneOn(isActive);
  }

  destroy(): void {
    InCallManager.stop();
    InCallManager.stopProximitySensor();
    InCallManager.setKeepScreenOn(false);

    if (this.localStream) {
      this.localStream.getTracks().forEach(t => t.stop());
      this.localStream.release();
      this.localStream = null;
    }
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    this.iceCandidatesQueue = [];
    this.removeAllListeners();
  }
}

export const webrtcService = new WebRTCService();
