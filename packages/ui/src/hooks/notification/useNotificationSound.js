import { useCallback, useRef } from "react";
import soundFile from "../../assets/sounds/notification.mp3";

export function useNotificationSound() {
  const audioRef = useRef(new Audio(soundFile));

  const playNotificationSound = useCallback(() => {
    const audio = audioRef.current;
    audio.volume = 0.5;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);

  return { playNotificationSound };
}
