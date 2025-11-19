import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  loginUser,
  getAccesstoken,
  resetPassword,
  requestOtp,
  verifyOtp,
  forgotPassword,
} from "./authThunk";

interface AuthState {
  token: string | null;
  userRole: string | null;
  otp: {
    loading: boolean;
    error: string | null;
    otpSent: boolean;
    otpVerified: boolean;
    token: string | null;
  };
}

const initialState: AuthState = {
  token: null,
  userRole: null,
  otp: {
    loading: false,
    error: null,
    otpSent: false,
    otpVerified: false,
    token: null,
  },
};

const authSlice = createSlice({
  name: "authSlice",
  initialState,
  reducers: {
    setToken: (state: AuthState, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.rejected, () => {
        console.log("Login failed");
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        console.log("action", action);
        state.token = action.payload.data.accessToken;
        state.userRole = action.payload.data.role;
      })
      .addCase(getAccesstoken.rejected, () => {
        console.log("Login failed");
      })
      .addCase(getAccesstoken.fulfilled, (state, action) => {
        state.token = action.payload.data.accessToken;
      })
      .addCase(resetPassword.rejected, () => {
        console.log("password reset failed failed.");
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        console.log("password reset successful.");
      }) // Request OTP
      .addCase(requestOtp.pending, (state) => {
        state.otp.loading = true;
        state.otp.error = null;
      })
      .addCase(requestOtp.fulfilled, (state) => {
        state.otp.loading = false;
        state.otp.otpSent = true;
      })
      .addCase(requestOtp.rejected, (state, action) => {
        state.otp.loading = false;
        state.otp.error = action.payload as string;
      }) // Verify OTP
      .addCase(verifyOtp.pending, (state) => {
        state.otp.loading = true;
        state.otp.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state,action) => {
        state.otp.loading = false;
        state.otp.otpVerified = true;
        console.log("action.payload",action);
        state.otp.token = action.payload.success.token;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.otp.loading = false;
        state.otp.error = action.payload as string;
      })
      .addCase(forgotPassword.pending, (state) => {
        state.otp.loading = true;
        state.otp.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.otp.loading = false;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.otp.loading = false;
        state.otp.error = action.payload as string;
      });
  },
});
export const { setToken } = authSlice.actions;
export default authSlice.reducer;
