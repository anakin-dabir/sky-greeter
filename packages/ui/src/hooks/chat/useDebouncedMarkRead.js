import { useEffect, useRef } from "react";

export const useDebouncedMarkRead = ({ fn, conversationId, messages = [], myUserId, updateCacheCallback, skip }) => {
  const timerRef = useRef(null);
  const hasMarkedInitialRead = useRef(false);

  const skipRef = useRef(skip);

  useEffect(() => {
    skipRef.current = skip;
  }, [skip]);

  useEffect(() => {
    hasMarkedInitialRead.current = false;
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId || messages.length === 0) return;

    const latestMessage = messages[0];
    const isMyMessage = latestMessage?.sender === myUserId;

    const triggerMarkRead = () => {
      if (skipRef.current) return;

      updateCacheCallback?.();
      fn({ conversationId })
        .unwrap()
        .catch(e => console.error("Mark read failed", e));
    };

    if (!hasMarkedInitialRead.current) {
      if (!isMyMessage && !skipRef.current) {
        triggerMarkRead();
      }
      hasMarkedInitialRead.current = true;
    } else {
      if (isMyMessage) return;

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        triggerMarkRead();
      }, 2000);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [conversationId, messages.length, myUserId]);
};
