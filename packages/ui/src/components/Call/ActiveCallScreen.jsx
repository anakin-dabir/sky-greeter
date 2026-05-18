import React, { useEffect, useState } from "react";
import { PhoneOff, Mic, MicOff, Volume2, VolumeX, Loader2 } from "lucide-react";
import { UserAvatar } from "../UserAvatar";
import { getFullName } from "../../utils";

export function ActiveCallScreen({ status, caller, isMicMuted, isSpeakerOn, onToggleMic, onToggleSpeaker, onHangup }) {
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let timer;
    if (status === "CONNECTED") {
      timer = setInterval(() => setDuration(p => p + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status]);

  const format = s => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const getStatusText = () => {
    if (status === "OUTGOING") return "Calling...";
    if (status === "CONNECTING") return "Connecting...";
    if (status === "BUSY") return "User Busy on another call";
    if (status === "FAILED") return "Call failed";
    if (status === "ENDED") return "Call Ended";
    if (status === "DECLINED") return "Call has been declined";
    return format(duration);
  };

  return (
    <div className="flex flex-col items-center gap-6 justify-center h-full text-white animate-fade-in">
      <div className="relative">
        <UserAvatar user={caller} className="size-32 text-3xl *:font-bold!" />

        {(status === "OUTGOING" || status === "CONNECTING") && (
          <div className="absolute inset-0 rounded-full border-4 border-white animate-ping opacity-20"></div>
        )}
      </div>

      <div className="flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-1">
          <h2 className="text-3xl font-bold">{getFullName(caller)}</h2>
          <h2 className="text-sm">{caller?.role}</h2>
        </div>

        <div className="text-lg opacity-70 flex items-center gap-2">
          {status === "CONNECTING" && <Loader2 className="animate-spin w-4 h-4" />}
          {getStatusText()}
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button onClick={onToggleMic} className={`p-5 rounded-full transition-all ${isMicMuted ? "bg-white text-black" : "bg-white/10"}`}>
          {isMicMuted ? <MicOff size={28} /> : <Mic size={28} />}
        </button>

        <button onClick={onHangup} className="p-6 rounded-full bg-red-500 hover:bg-red-600 shadow-xl shadow-red-500/40">
          <PhoneOff size={36} fill="currentColor" />
        </button>

        <button onClick={onToggleSpeaker} className={`p-5 rounded-full transition-all ${isSpeakerOn ? "bg-white text-black" : "bg-white/10"}`}>
          {isSpeakerOn ? <Volume2 size={28} /> : <VolumeX size={28} />}
        </button>
      </div>
    </div>
  );
}
