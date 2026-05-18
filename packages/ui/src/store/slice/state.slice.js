import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  customer: {},
};

const stateSlice = createSlice({
  name: "state",
  initialState,
  reducers: {
    setStateCustomer: (state, action) => {
      state.customer = action.payload;
    },
  },
});

export const { setStateCustomer } = stateSlice.actions;

export default stateSlice.reducer;
