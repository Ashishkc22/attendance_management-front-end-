"use client";
import { useState } from "react";
import Image from "next/image";
import { Label } from "@/components/ui/label";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AppDispatch } from "@/app/store/store";
import { loginUser } from "@/app/features/auth/authThunk";
import { tokenSelector } from "@/app/features/auth/authSelectors";

interface FormData {
  email: string;
  password: string;
}

const redirectRoutes = {
  TEACHER: "students",
  ADMIN: "user-management",
  STUDENT: "student",
};

export default function LoginPage() {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const token = useSelector(tokenSelector);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();

    if (formData.email && formData.password) {
      setLoading(true);
      const result = await dispatch(
        loginUser({ email: formData.email, password: formData.password })
      );

      if (loginUser.fulfilled.match(result)) {
        localStorage.setItem("refreshToken", result.payload.data.refreshToken);
        localStorage.setItem("accessToken", result.payload.data.accessToken);

        router.push(
          redirectRoutes[
            result.payload.data.role as keyof typeof redirectRoutes
          ]
        );
      }
      setLoading(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="w-92 rounded-2xl bg-white p-2">
        {/* Logo and Heading */}
        <div className="text-center">
          <div className="flex justify-center mt-5">
            <div className="bg-gray-200 rounded-full p-2">
              <Image src="/books.png" alt="Logo" width={40} height={40} />
            </div>
          </div>
          <div className="text-sm my-2 font-semibold">Welcome Back</div>
          <div className="text-xs opacity-50 my-1">
            Sign in to your attendance management account
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="my-4 mx-4">
          <div>
            <Label htmlFor="email" className="text-xs">
              Email
            </Label>
            <input
              type="email"
              name="email"
              id="email"
              onChange={handleFormChange}
              value={formData.email}
              placeholder="Enter your email."
              className="w-74 my-2 text-xs bg-gray-100 border border-transparent outline-none focus:border-gray-300 rounded-md px-2 py-1 transition-all duration-100"
              required
            />
          </div>

          <div>
            <Label htmlFor="password" className="text-xs">
              Password
            </Label>
            <input
              type="password"
              name="password"
              id="password"
              onChange={handleFormChange}
              value={formData.password}
              placeholder="Enter your password."
              className="w-74 my-2 text-xs bg-gray-100 border border-transparent outline-none focus:border-gray-300 rounded-md px-2 py-1 transition-all duration-100"
              required
            />
          </div>

          <div className="my-2">
            <Button
              type="submit"
              className="bg-black text-white w-74 rounded-md py-1 text-xs"
              disabled={loading}
            >
              {loading ? (
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                  ></path>
                </svg>
              ) : (
                "Login"
              )}
            </Button>
          </div>
        </form>

        {/* Footer Links */}
        {/* <div className="flex justify-center my-7">
          <Link
            href="/forgot-password"
            className="text-xs font-semibold opacity-60"
          >
            Forgot Password?
          </Link>
        </div> */}
      </div>
    </div>
  );
}
