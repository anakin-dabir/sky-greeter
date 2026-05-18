import { useGetConversationByIdQuery } from "@/api";
import { getChatParticipants } from "@ui/utils/getChatParticipants";
import { useMemo } from "react";
import { useAppSelector } from "../redux";

export function useGetConversation({ id }: { id: string }) {
  const myUserId = useAppSelector(state => state.auth.user._id);
  const { data, isLoading: isUpperLoading, isFetching } = useGetConversationByIdQuery({ conversationId: id });

  const externalLoading = isUpperLoading || isFetching;

  // @ts-ignore
  const conversation = useMemo(() => data?.data, [data]);
  const { _id: conversationId, lastMessage, unreadCounts } = conversation || {};
  const { otherUser } = useMemo(() => getChatParticipants(conversation?.participants, myUserId), [data]);

  return { otherUser, conversationId, lastMessage, unreadCounts, conversation, externalLoading };
}
