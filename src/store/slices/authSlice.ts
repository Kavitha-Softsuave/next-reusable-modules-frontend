import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { User, Root } from "@/interfaces/auth.interface";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  sessionId: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  sessionId: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<Root & User>) {
      const { accessToken, refreshToken, sessionId, ...user } = action.payload;
      state.user = user as User;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.sessionId = sessionId;
    },
    clearCredentials(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.sessionId = null;
    },
  },
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
