import { useState, useRef, useCallback } from "react";

export const useChatInput = ({ emitTyping, sendMessage }) => {
  const [text, setText] = useState("");

  // Refs for logic that doesn't need to trigger re-renders
  const typingTimeoutRef = useRef(null);
  const isTyperActiveRef = useRef(false);

  // OPTIMIZATION 1: Stable Change Handler
  // We use the functional update form of setState if needed,
  // but more importantly, we keep the emitting logic cheap.
  const handleInputChange = useCallback(
    e => {
      // Handle both direct string (e.g. emoji picker) or Event object
      const value = e.target ? e.target.value : e;

      setText(value);

      // Typing Indicator Logic (Debounced)
      // We check Ref directly to avoid re-creating this function
      if (!isTyperActiveRef.current) {
        isTyperActiveRef.current = true;
        emitTyping(true);
      }

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      typingTimeoutRef.current = setTimeout(() => {
        isTyperActiveRef.current = false;
        emitTyping(false);
      }, 2000);
    },
    [emitTyping]
  ); // Ensure emitTyping is stable (wrapped in useCallback in parent)

  const handleSend = useCallback(async () => {
    // Use a temp variable because 'text' state might be stale in closures
    // if dependencies aren't perfect. Ideally, pass text in or use Ref.
    // But for simplicity, we rely on the state 'text' being current.
    if (!text.trim()) return;

    // 1. Clear State Immediately (Optimistic UI)
    const contentToSend = text.trim();
    setText("");

    // 2. Clear Typing Status
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    isTyperActiveRef.current = false;
    emitTyping(false);

    // 3. Send (Async)
    await sendMessage(contentToSend);
  }, [text, emitTyping, sendMessage]);

  const handleKeyPress = useCallback(
    e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  return {
    text,
    handleInputChange, // Pass this to <input onChange={...} />
    handleSend,
    handleKeyPress,
  };
};
