import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  loading: false,
  ratingModal: {
    state: false,
    bookingId: null,
    queryArgs: null,
    localQueryArgs: null,
    existingRating: 0,
    actionMode: "complete",
  },
};

const optionsSlice = createSlice({
  name: "option",
  initialState,
  reducers: {
    optionLoadingReducer: (state, action) => {
      state.loading = action.payload;
    },
    openRatingModal: (state, action) => {
      state.ratingModal = {
        state: true,
        ...action.payload,
      };
    },
    closeRatingModal: state => {
      state.ratingModal = initialState.ratingModal;
    },
  },
});

export const { optionLoadingReducer, closeRatingModal, openRatingModal } = optionsSlice.actions;

export default optionsSlice.reducer;
