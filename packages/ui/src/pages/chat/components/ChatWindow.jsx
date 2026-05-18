import { useEffect, useRef } from "react";
import { Button, Input, Spinner } from "@heroui/react";
import { useGetMessagesQuery, useSendMessageMutation, useMarkReadMutation } from "../../../api";
import { Clock10, SendIcon, CircleX, Check, RotateCcw } from "lucide-react";
import {
  useChatInput,
  useChatSender,
  useDebouncedMarkRead,
  useInfiniteScrollPaginate,
  useOptimisticMessages,
  useSelector,
  useUpdateRTKCache,
} from "../../../hooks";
import { EmptyContent } from "../../../components";
import { useDayjs } from "../../../lib";
import { DATE_FORMATS } from "../../../../../config";
import { CursorPagination } from "../../../components/Table/components/CursorPagination";
import { ActiveUserAvatar } from "./ActiveUserAvatar";

export function ChatWindow({ conversation, myUserId, otherUser, externalLoading, emitTyping, isOtherUserActive }) {
  const { _id: conversationId, lastMessage, unreadCounts } = conversation;
  const { format, isSameDay } = useDayjs();

  const { items, pagination, isLoading } = useInfiniteScrollPaginate(
    useGetMessagesQuery,
    { limit: 20, conversation: conversationId },
    { skip: externalLoading }
  );
  const messages = useOptimisticMessages(items, conversationId);
  const latestMessage = messages[0];

  const [sendMessage] = useSendMessageMutation();
  const [markRead] = useMarkReadMutation();

  const bottomRef = useRef(null);

  const { updateCache } = useUpdateRTKCache();

  useDebouncedMarkRead({
    skip: !lastMessage || externalLoading || !unreadCounts?.[myUserId],
    fn: markRead,
    conversationId,
    myUserId,
    messages,
    updateCacheCallback: () => {
      const update = { _id: conversationId, unreadCounts: { [myUserId]: 0 } };
      updateCache("getInbox", {}, { update });
      updateCache("getConversationById", { conversationId }, { update });
    },
  });

  useEffect(() => {
    if (latestMessage) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [latestMessage, conversationId]);

  const { sendMessage: handleSendMessage } = useChatSender({
    fn: sendMessage,
    conversationId,
    myUserId,
    targetUserId: otherUser._id,
    updateCacheFn: data => {
      updateCache("getMessages", { conversation: conversationId }, { idempotentPrepend: data });
      if (!lastMessage) {
        updateCache("getInbox", {}, { idempotentPrepend: { ...conversation, lastMessage: data } });
        updateCache("getConversationById", { conversationId }, { update: { _id: conversationId, lastMessage: data } });
      } else updateCache("getInbox", {}, { updateAndReorder: { _id: conversationId, lastMessage: data } }); // edge case to handle in case ghost chat returned
    },
  });

  const { text, handleInputChange, handleSend, handleKeyPress } = useChatInput({
    emitTyping,
    sendMessage: handleSendMessage,
  });

  if (isLoading)
    return (
      <div className="h-full flex items-center justify-center">
        <Spinner />
      </div>
    );

  return (
    <>
      {messages?.length ? (
        <div className="flex-1 flex flex-col-reverse gap-4 overflow-y-auto max-sm:px-4 sm:px-6 py-4 bg-slate-50 custom-scroll">
          <div ref={bottomRef} />
          {messages?.map((msg, index) => {
            const isMe = msg.sender === myUserId;
            const olderMsg = messages[index + 1];
            let showDateHeader = false;
            if (olderMsg) {
              showDateHeader = !isSameDay(msg.createdAt, olderMsg.createdAt);
            } else {
              showDateHeader = !pagination.hasMore;
            }

            return (
              <div key={index} className={`flex flex-col gap-4 w-full`}>
                {showDateHeader && (
                  <div className="flex justify-center self-center mx-auto">
                    <div className="bg-white text-gray-600 text-[12px] font-medium px-3 py-1 rounded-full border border-gray-200">
                      {format(msg.createdAt, DATE_FORMATS.INFO)}
                    </div>
                  </div>
                )}
                <div className={`w-full gap-2 flex items-center ${isMe ? "justify-end" : "justify-start"}`}>
                  {isMe && msg.status === "failed" && (
                    <Button onPress={() => msg?.tempId && handleSendMessage(msg.content, msg?.tempId)} isIconOnly radius="full" variant="light" size="sm">
                      <RotateCcw size={18} className="text-gray-600" />
                    </Button>
                  )}
                  <div className={`flex max-sm:max-w-[85%] sm:max-w-[70%] gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                    {!isMe && (
                      <div>
                        <ActiveUserAvatar user={otherUser} isActive={isOtherUserActive} className="shrink-0" size="sm" />
                      </div>
                    )}

                    <div
                      className={`p-3 rounded-xl text-base ${
                        isMe ? "bg-primary text-white rounded-tr-none" : "bg-white border border-default-200 rounded-tl-none"
                      }`}
                    >
                      <div className={`${isMe ? "" : ""} break-all`}>{msg.content}</div>

                      <div className={`text-[12px] mt-1 text-right ${isMe ? "text-gray-100" : "text-gray-400"}`}>
                        {isMe ? (
                          <div className="flex gap-1 items-center justify-end">
                            {format(msg.createdAt, DATE_FORMATS.TIME)}
                            {msg.status === "pending" && <Clock10 size={14} />}
                            {msg.status === "failed" && <CircleX size={14} className="text-red-600" />}
                            {!msg.tempId && !msg.status && <Check size={14} />}
                          </div>
                        ) : (
                          format(msg.createdAt, DATE_FORMATS.TIME)
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <CursorPagination
            pagination={pagination}
            nextLoader={
              <div className="flex items-center justify-center">
                <Spinner />
              </div>
            }
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <EmptyContent heading={!lastMessage ? "Start Chat" : "No Messages"} description="You currently don't have any chat with this user" />
        </div>
      )}

      <div className="max-sm:px-4 sm:px-6 py-5 bg-white border-t border-default-200 shadow-sm sticky bottom-0 left-0 right-0 mt-auto">
        <div className="flex gap-4 items-center">
          <Input
            value={text}
            onValueChange={handleInputChange}
            placeholder="Type a message..."
            radius="full"
            color="primary"
            variant="bordered"
            classNames={{ inputWrapper: "bg-slate-50 h-12" }}
            onKeyDown={handleKeyPress}
          />
          <Button onClick={handleSend} className="sm:h-11.5 sm:w-12" isIconOnly color="primary" type="submit" radius="full">
            <SendIcon />
          </Button>
        </div>
      </div>
    </>
  );
}
