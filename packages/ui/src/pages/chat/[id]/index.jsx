import { useParams } from "react-router";
import { ChatWindow } from "../components/ChatWindow";
import { useSelector } from "react-redux";
import { getChatParticipants } from "../../../utils/getChatParticipants";
import { useMemo } from "react";
import { useGetConversationByIdQuery } from "../../../api";
import { ChatTopBar } from "../components/ChatTopBar";
import { EmptyChatState } from "../components/EmptyChatState";
import { useActiveChat } from "../../../hooks/chat/useActiveChat";

export function ChatPage({ userDashboard }) {
  const { conversationId } = useParams();

  const { data, isLoading, isFetching } = useGetConversationByIdQuery({ conversationId }, { skip: !conversationId });
  const externalLoading = isLoading || isFetching;

  const myUserId = useSelector(state => state.auth.user._id);
  const { otherUser } = useMemo(() => getChatParticipants(data?.data?.participants, myUserId), [data]);

  const { isOtherUserActive, isTyping, emitTyping } = useActiveChat({
    conversationId,
    otherUserId: otherUser?._id,
    skip: !conversationId || externalLoading || !otherUser,
  });

  return !conversationId || !otherUser ? (
    <EmptyChatState userDashboard={userDashboard} loading={externalLoading} errorMode />
  ) : (
    <div className="flex flex-col bg-white rounded-xl border border-gray-200 w-full h-full overflow-hidden relative">
      <ChatTopBar
        userDashboard={userDashboard}
        key={otherUser?._id}
        otherUser={otherUser}
        isLoading={externalLoading}
        isOtherUserActive={isOtherUserActive}
        isTyping={isTyping}
      />
      <ChatWindow
        key={conversationId}
        myUserId={myUserId}
        otherUser={otherUser}
        isOtherUserActive={isOtherUserActive}
        emitTyping={emitTyping}
        conversation={data?.data}
      />
    </div>
  );
}
