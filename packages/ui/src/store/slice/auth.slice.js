import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: {},
  sessionValid: false,
  sessionInvalid: true,
  loading: true,
  accessToken: null,
};

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginReducer: (state, action) => {
      state.user = action.payload.user;
      state.sessionValid = true;
      state.sessionInvalid = false;
      if (action.payload?.accessToken) {
        state.accessToken = action.payload?.accessToken;
      }
      state.loading = false;
    },
    logoutReducer: state => {
      state.user = {};
      state.sessionValid = false;
      state.sessionInvalid = true;
      state.accessToken = null;
      state.loading = false;
    },
    updateUserReducer: (state, action) => {
      state.user = {
        ...state.user,
        ...action.payload,
        notification: {
          ...state.user?.notification,
          ...action.payload?.notification,
        },
      };
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setAccessToken: (state, action) => {
      state.accessToken = action.payload;
      state.sessionInvalid = false;
    },
  },
});

export const { loginReducer, logoutReducer, updateUserReducer, setLoading, setAccessToken } = slice.actions;
export default slice.reducer;
