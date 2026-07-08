import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { User } from "./types";

interface AuthState {
  accessToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  isAuthenticated: false,
  isBootstrapping: true,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ accessToken: string; user: User }>
    ) => {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.isBootstrapping = false;
    },
    setAccessToken: (state, action: PayloadAction<String | any>) => {
      state.accessToken = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isBootstrapping = false;
    },
    finishBootstrap: (state) => {
      state.isBootstrapping = false;
    },
    logout: (state) => {
      state.accessToken = null;
      state.user = null;
      state.isAuthenticated = false;
      state.isBootstrapping = false;
    },
  },
});

export const { setCredentials, setAccessToken, setUser, finishBootstrap, logout } =
  authSlice.actions;

export default authSlice.reducer;
