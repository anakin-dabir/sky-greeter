import { MediaStream, RTCIceCandidate, RTCSessionDescription } from "react-native-webrtc";

export type CallStatus = "IDLE" | "OUTGOING" | "INCOMING" | "CONNECTING" | "CONNECTED" | "BUSY" | "FAILED";

export interface CallState {
  status: CallStatus;
  roomId: string | null;
  callerInfo: any | null;
  isMuted: boolean;
  isSpeakerOn: boolean;
}

export interface SignalData {
  type: "sdp" | "candidate";
  sdp?: RTCSessionDescription;
  candidate?: RTCIceCandidate;
}

export interface CallStartPayload {
  targetUserId: string;
  roomId: string;
  isVideo?: boolean;
}
export interface CallAcceptPayload {
  roomId: string;
}
export interface CallSignalPayload {
  roomId: string;
  signalData: SignalData;
}
