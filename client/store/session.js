import { createSlice } from "@reduxjs/toolkit";

const session = createSlice({
  name: "session",
  initialState: { user: null, checking: true },
  reducers: {
    setSession(state, action) {
      state.user = action.payload;
      state.checking = false;
    },
  },
});

export const { setSession } = session.actions;
export const sessionReducer = session.reducer;
