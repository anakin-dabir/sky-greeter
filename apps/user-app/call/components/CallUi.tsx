import { TouchableOpacity, View } from "react-native";
import { StyleSheet } from "react-native";
import { AppText } from "@/components/StyledText";
import { Avatar } from "@/components/Avatar";
import { getFullName } from "@ui/utils/getFullName";
import { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { acceptCall, endCall, rejectCall } from "@/services/webrtc/utils/index";

interface Props {
  onBack: () => void;
  localData?: any;
  callOptions: { isMicMuted: boolean; isSpeakerOn: boolean };
  onMicToggle: () => void;
  onSpeakerToggle: () => void;
  updateStatus: (status: string) => void;
  isAnswerPressed?: boolean;
}

export const CallUI = ({ localData, onBack, callOptions, onMicToggle, onSpeakerToggle, updateStatus, isAnswerPressed }: Props) => {
  const { roomId, callerInfo, status } = localData || {};
  const { isMicMuted, isSpeakerOn } = callOptions;

  const callEnded = useMemo(() => ["ENDED", "FAILED", "BUSY", "DECLINED", "MISSED"].includes(status), [status]);

  useEffect(() => {
    if (isAnswerPressed) {
      acceptCall(roomId, updateStatus);
    }
  }, [isAnswerPressed]);

  useEffect(() => {
    if (callEnded) {
      const timeout = setTimeout(() => onBack(), 1000);

      return () => clearTimeout(timeout);
    }
  }, [callEnded]);

  const [duration, setDuration] = useState(0);
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "CONNECTED") {
      timer = setInterval(() => setDuration(p => p + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const getStatusText = status => {
    switch (status) {
      case "OUTGOING":
        return "Calling...";
      case "INCOMING":
        return "Incoming Call...";
      case "CONNECTING":
        return "Connecting...";
      case "BUSY":
        return "User Busy on another call";
      case "FAILED":
        return "Call Failed";
      case "ENDED":
        return "Call Ended";
      case "DECLINED":
        return "Call has been declined";
      case "MISSED":
        return "Call Missed";
      case "CONNECTED":
        return formatTime(duration);
      default:
        return "";
    }
  };

  const statusText = useMemo(() => getStatusText(status), [status]);

  const renderActions = () => {
    if (status === "INCOMING") {
      return (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.btnDecline]}
            onPress={() => {
              updateStatus("ENDED");
              rejectCall(roomId);
            }}
          >
            <Ionicons name="call" size={32} color="#fff" style={{ transform: [{ rotate: "135deg" }] }} />
          </TouchableOpacity>

          <View style={{ width: 40 }} />

          <TouchableOpacity
            style={[styles.actionBtn, styles.btnAnswer]}
            onPress={() => {
              acceptCall(roomId, updateStatus);
            }}
          >
            <Ionicons name="call" size={32} color="#fff" />
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, isSpeakerOn ? styles.btnActive : styles.btnInactive, status !== "CONNECTED" && { opacity: 0.5 }]}
          onPress={onSpeakerToggle}
          disabled={status !== "CONNECTED"}
        >
          <Ionicons name={isSpeakerOn ? "volume-high" : "volume-low"} size={28} color={isSpeakerOn ? "#000" : "#fff"} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.btnEnd, callEnded && { opacity: 0.5 }]}
          disabled={callEnded}
          onPress={() => {
            updateStatus("ENDED");
            endCall({ roomId, targetUserId: callerInfo?._id }, true);
          }}
        >
          <Ionicons name="call" size={32} color="#fff" style={{ transform: [{ rotate: "135deg" }] }} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, isMicMuted ? styles.btnActive : styles.btnInactive, status !== "CONNECTED" && { opacity: 0.5 }]}
          onPress={onMicToggle}
          disabled={status !== "CONNECTED"}
        >
          <Ionicons name={isMicMuted ? "mic-off" : "mic"} size={28} color={isMicMuted ? "#000" : "#fff"} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.centerContent}>
        <View style={[styles.flexCenter, { gap: 10 }]}>
          <Avatar user={callerInfo} style={{ width: 150, height: 150, borderRadius: 75 }} initialsFontSize={40} />

          <View style={styles.flexCenter}>
            <AppText style={styles.name}>{getFullName(callerInfo) || "Unknown Caller"}</AppText>
            <AppText style={styles.statusText}>{callerInfo?.role}</AppText>
          </View>
        </View>
        <AppText style={[styles.statusText, status === "CONNECTED" && styles.timerText]}>{statusText}</AppText>
      </View>

      {renderActions()}
    </View>
  );
};

const styles = StyleSheet.create({
  flexCenter: {
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#00090D",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 80,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    gap: 40,
  },
  statusTitle: {
    color: "#9aa0a6",
    fontSize: 14,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  imageWrapper: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#303134",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    overflow: "hidden", // Ensures image stays in circle
  },
  connectedBorder: {
    borderWidth: 3,
    borderColor: "#4CAF50",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  name: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 10,
  },
  statusText: {
    color: "#9aa0a6",
    fontSize: 18,
    fontWeight: "500",
  },
  timerText: {
    color: "#fff",
    fontSize: 19,
    fontWeight: "600",
    letterSpacing: 1.5,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 35,
    width: "100%",
  },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  btnInactive: {
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  btnActive: {
    backgroundColor: "#fff",
  },
  btnEnd: {
    backgroundColor: "#FF453A", // Red
    width: 75,
    height: 75,
    borderRadius: 38,
    elevation: 5, // Android Shadow
    shadowColor: "#000", // iOS Shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  btnAnswer: {
    backgroundColor: "#4CAF50", // Green
    width: 75,
    height: 75,
    borderRadius: 38,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  btnDecline: {
    backgroundColor: "#FF453A",
    width: 75,
    height: 75,
    borderRadius: 38,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
