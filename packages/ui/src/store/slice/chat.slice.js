import { createSlice } from "@reduxjs/toolkit";

const chatQueueSlice = createSlice({
  name: "chatQueue",
  initialState: {
    // { "conversationId_1": [ { content: "hi", status: "pending", tempId: "uuid" } ] }
    outbox: {},
  },
  reducers: {
    enqueueMessage: (state, action) => {
      const { conversationId, message } = action.payload;
      if (!state.outbox[conversationId]) state.outbox[conversationId] = [];
      state.outbox[conversationId].push(message);
    },

    dequeueMessage: (state, action) => {
      const { conversationId, tempId } = action.payload;
      if (state.outbox[conversationId]) {
        state.outbox[conversationId] = state.outbox[conversationId].filter(m => m.tempId !== tempId);
      }
    },

    markMessageFailed: (state, action) => {
      const { conversationId, tempId } = action.payload;
      const msg = state.outbox[conversationId]?.find(m => m.tempId === tempId);
      if (msg) msg.status = "failed";
    },

    retryMessageStatus: (state, action) => {
      const { conversationId, tempId, createdAt } = action.payload;
      const msg = state.outbox[conversationId]?.find(m => m.tempId === tempId);
      if (msg) {
        msg.status = "pending";
        msg.createdAt = createdAt;
      }
    },
  },
});

export const { enqueueMessage, dequeueMessage, markMessageFailed, retryMessageStatus } = chatQueueSlice.actions;
export default chatQueueSlice.reducer;
