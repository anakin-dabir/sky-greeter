import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  // Statuses: "IDLE" | "INCOMING" | "OUTGOING" | "CONNECTING" | "CONNECTED" | "BUSY"
  status: "IDLE",
  callerInfo: null,
  isMicMuted: false,
  isSpeakerOn: false,
  roomId: null,
  isIdle: true,
};

const callSlice = createSlice({
  name: "call",
  initialState,
  reducers: {
    setCallStatus: (state, action) => {
      state.status = action.payload.status;
      if (action.payload.callerInfo) {
        state.callerInfo = action.payload.callerInfo;
      }
      if (action.payload.roomId) state.roomId = action.payload.roomId;

      if (["INCOMING", "OUTGOING", "CONNECTING", "CONNECTED"].includes(action.payload.status) && state.isIdle) {
        state.isIdle = false;
      } else state.isIdle = true;
    },
    resetCall: state => {
      state.status = "IDLE";
      state.callerInfo = null;
      state.isMicMuted = false;
      state.isSpeakerOn = false;
      state.roomId = null;
      state.isIdle = true;
    },
    setMicState: (state, action) => {
      state.isMicMuted = action.payload;
    },
    setSpeakerState: (state, action) => {
      state.isSpeakerOn = action.payload;
    },
    setCallUIStatus: (state, action) => {
      state.isCallUIActive = action.payload;
    },
  },
});

export const { setCallStatus, resetCall, setMicState, setSpeakerState, setCallUIStatus } = callSlice.actions;
export default callSlice.reducer;
