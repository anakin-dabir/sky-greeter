import { useDispatch } from "react-redux";
import { enqueueMessage, dequeueMessage, markMessageFailed, retryMessageStatus } from "../../store/slice/chat.slice";
import { generateId } from "../../utils/generateId";

export const useChatSender = ({ fn, conversationId, myUserId, targetUserId, updateCacheFn }) => {
  const dispatch = useDispatch();

  const sendMessage = async (content, existingTempId = null) => {
    const tempId = existingTempId || generateId();
    const timestamp = new Date().toISOString();

    if (existingTempId) {
      dispatch(retryMessageStatus({ conversationId, tempId, createdAt: timestamp }));
    } else {
      dispatch(
        enqueueMessage({
          conversationId,
          message: {
            tempId,
            content,
            sender: myUserId,
            createdAt: timestamp,
            status: "pending",
          },
        })
      );
    }

    try {
      const data = await fn({
        conversationId,
        content,
        targetUserId,
      }).unwrap();

      if (data?.data) {
        dispatch(dequeueMessage({ conversationId, tempId }));
        updateCacheFn?.(data?.data);
      }
    } catch (error) {
      console.log("Send failed, keeping in local store");
      dispatch(markMessageFailed({ conversationId, tempId }));
    }
  };

  return { sendMessage };
};
