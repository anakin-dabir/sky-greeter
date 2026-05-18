import { useCallManager, useDispatch, useSelector } from "../../hooks";
import { peerService } from "../../peer";
import { endCall } from "../../peer/utils";
import toast from "react-hot-toast";
import { setCallStatus } from "../../store";

export const CallInitializer = () => {
  const dispatch = useDispatch();
  const callState = useSelector(state => state.call);
  const { remoteStream } = useCallManager({
    peerService,
    toast,
    currentCallState: callState,
    onStatusUpdate: payload => dispatch(setCallStatus(payload)),
    onCallEnd: () => endCall(dispatch),
  });

  return (
    remoteStream && (
      <audio
        autoPlay
        playsInline
        controls={false}
        ref={audioEl => {
          if (audioEl && audioEl.srcObject !== remoteStream) {
            audioEl.srcObject = remoteStream;
          }
        }}
        style={{ display: "none" }}
      />
    )
  );
};
