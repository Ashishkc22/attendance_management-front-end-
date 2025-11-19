"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/app/store/store";
import {
  requestOtp,
  verifyOtp,
  forgotPassword,
} from "@/app/features/auth/authThunk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const dispatch = useDispatch<AppDispatch>();
  const authState = useSelector((state: RootState) => state.auth.otp);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleRequestOtp = () => {
    if (email) {
      dispatch(requestOtp({ email }));
    }
  };

  const handleVerifyOtp = () => {
    if (email && otp) {
      dispatch(verifyOtp({ email, otp }));
    }
  };

  const handleResetPassword = () => {
    if (email && otp && newPassword) {
      dispatch(
        forgotPassword({ token: authState.token, email, otp, newPassword })
      );
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <div className="w-96 bg-white p-6 rounded-lg shadow-md space-y-4">
        <h2 className="text-xl font-semibold">Forgot Password</h2>

        {!authState.otpSent && (
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {authState.error && (
              <p className="text-red-500 text-xs">
                {authState.error || "Something went wrong."}
              </p>
            )}
            <Button onClick={handleRequestOtp} disabled={authState.loading}>
              {authState.loading ? "Sending OTP..." : "Send OTP"}
            </Button>
          </div>
        )}

        {authState.otpSent && !authState.otpVerified && (
          <div className="space-y-2">
            <Label>OTP</Label>
            <Input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            {authState.error && (
              <p className="text-red-500 text-xs">{authState.error}</p>
            )}
            <Button onClick={handleVerifyOtp} disabled={authState.loading}>
              {authState.loading ? "Verifying..." : "Verify OTP"}
            </Button>
          </div>
        )}

        {authState.otpVerified && (
          <div className="space-y-2">
            <Label>New Password</Label>
            <Input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {authState.error && (
              <p className="text-red-500 text-xs">{authState.error}</p>
            )}
            <Button onClick={handleResetPassword} disabled={authState.loading}>
              {authState.loading ? "Resetting..." : "Reset Password"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
