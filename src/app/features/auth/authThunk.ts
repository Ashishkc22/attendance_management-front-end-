import { createAsyncThunk } from "@reduxjs/toolkit";
import { loginCredentials,resetPasswordPayload,resetPasswordResponse } from "./authTypes";
import getAxiosBase from "@/lib/axios";

interface loginResponse {
  data: {
    accessToken: string;
    refreshToken: string;
    role: string
  };
}

interface ForgotPasswordPayload {
  email: string;
}

interface VerifyOtpPayload {
  email: string;
  otp: string;
}

interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
  token:string | null;
}

const AuthAxiosInstance = getAxiosBase({url:"auth"});

export const loginUser = createAsyncThunk<
  loginResponse,
  loginCredentials,
  { rejectValue: string }
>("auth/loginUser", async (credentials, thunkAPI) => {
  try {
    const response = await AuthAxiosInstance.post("api/v1/login", credentials);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      return thunkAPI.rejectWithValue(error.message || "Login failed"); // ✅ Safe
    }
    return thunkAPI.rejectWithValue("Login failed"); // ✅ Safe
  }
});

export const getAccesstoken = createAsyncThunk<
  loginResponse,
  void,
  { rejectValue: string }
>("auth/getAccessToken", async (_, thunkAPI) => {
  try {
    const response = await AuthAxiosInstance.get("api/v1/refresh-access-token", {
      withCredentials: true, // 👈 important!
    });
    console.log("refresh Token", response);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      return thunkAPI.rejectWithValue(
        error.message || "Failed to get accessToken."
      );
    }
    return thunkAPI.rejectWithValue("Failed to get accessToken.");
  }
});

export const resetPassword = createAsyncThunk<
  resetPasswordResponse,
  resetPasswordPayload,
  { rejectValue: string }
>("auth/passwordReset", async (payload, thunkAPI) => {
  try {
    const response = await AuthAxiosInstance.post("api/v1/password-reset",payload);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      return thunkAPI.rejectWithValue(
        error.message || "Failed to get accessToken."
      );
    }
    return thunkAPI.rejectWithValue("Failed to get accessToken.");
  }
});

// Send email to request OTP
export const requestOtp = createAsyncThunk(
  "auth/requestOtp",
  async (payload: ForgotPasswordPayload, { rejectWithValue }) => {
    try {
      const response = await AuthAxiosInstance.post("api/v1/send-otp", payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Failed to request OTP");
    }
  }
);

// Verify OTP
export const verifyOtp = createAsyncThunk(
  "auth/verifyOtp",
  async (payload: VerifyOtpPayload, { rejectWithValue }) => {
    try {
      const response = await AuthAxiosInstance.post("api/v1/verify-otp", payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

// Reset Password
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (payload: ResetPasswordPayload, { rejectWithValue }) => {
    try {
      const response = await AuthAxiosInstance.post("api/v1/forgot-password", payload);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);
