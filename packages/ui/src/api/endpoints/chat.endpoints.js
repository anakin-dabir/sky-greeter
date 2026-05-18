import { buildQueryParams } from "../../utils/buildQueryParams";
import { cursor } from "../pagination/cursor";

export const injectChatEndpoints = build => ({
  getConversationById: build.query({
    query: ({ conversationId }) => `/chat/conversation/${conversationId}`,
  }),

  initChat: build.mutation({
    query: body => ({ url: "/chat/init", method: "POST", body }),
  }),

  getInbox: build.query({
    query: params => `/chat/inbox${buildQueryParams(params)}`,
    // providesTags: ["Inbox"],
    // Sockets will update this cache automatically!
    ...cursor(),
  }),

  getMessages: build.query({
    query: params => `/chat/messages${buildQueryParams(params)}`,
    // providesTags: ["Messages"],
    ...cursor(),
  }),

  // 3. Send Message
  sendMessage: build.mutation({
    query: body => ({ url: "/chat/message", method: "POST", body }),
    // ... (Include the optimistic update logic we discussed previously)
  }),

  // 4. Mark Read
  markRead: build.mutation({
    query: body => ({ url: "/chat/message/read", method: "POST", body }),
  }),
});
