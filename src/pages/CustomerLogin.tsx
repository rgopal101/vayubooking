import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, User, Lock } from "lucide-react";
import {
  login as login_Api,
  login_otp,
} from "@/api/Index";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import Swal from "sweetalert2";
import fallbackLogo from "@/assets/logo.png";

export default function CustomerLogin() {
  const { login } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  const [showOtp, setShowOtp] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otp, setOtp] = useState("");

  const { settings } = useSettings();
  const site_logo = settings.site_logo || fallbackLogo;

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const sendOtp = async () => {
    try {
      const generated = Math.floor(
        100000 + Math.random() * 900000
      ).toString();

      const otpRes = await fetch(login_otp, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          otp: generated,

          // IMPORTANT
          userType: "customer",
        }),
      });

      const otpData = await otpRes.json();

      if (!otpRes.ok) {
        throw new Error(
          otpData.message || "Failed to send OTP"
        );
      }

      setGeneratedOtp(
        String(otpData.otp || generated)
      );

      setOtp("");
      setShowOtp(true);
      setTimer(60);

      Swal.fire({
        icon: "success",
        title: "OTP Sent",
        text: "OTP has been sent to your email.",
        timer: 2000,
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer: "small-swal-text",
          actions: "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "OTP Failed",
        text:
          err.message || "Failed to send OTP.",
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer: "small-swal-text",
          actions: "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });
    }
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    // --------------------------------
    // FIRST STEP - SEND OTP
    // --------------------------------
    if (!showOtp) {
      if (!email.trim()) {
        Swal.fire({
          icon: "error",
          title: "Email Required",
          text: "Please enter your email address.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer: "small-swal-text",
            actions: "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      if (!password.trim()) {
        Swal.fire({
          icon: "error",
          title: "Password Required",
          text: "Please enter your password.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer: "small-swal-text",
            actions: "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      setLoading(true);

      try {
        await sendOtp();
      } finally {
        setLoading(false);
      }

      return;
    }

    // --------------------------------
    // OTP VALIDATION
    // --------------------------------
    if (!otp.trim()) {
      Swal.fire({
        icon: "error",
        title: "OTP Required",
        text: "Please enter the OTP.",
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer: "small-swal-text",
          actions: "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });

      return;
    }

    if (timer <= 0) {
      Swal.fire({
        icon: "error",
        title: "OTP Expired",
        text: "Please request a new OTP.",
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer: "small-swal-text",
          actions: "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });

      return;
    }

    if (
      otp.trim() !== generatedOtp.trim()
    ) {
      Swal.fire({
        icon: "error",
        title: "Invalid OTP",
        text: "The OTP you entered is incorrect.",
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer: "small-swal-text",
          actions: "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });

      return;
    }

    // --------------------------------
    // LOGIN
    // --------------------------------
    setLoading(true);

    try {
      const res = await fetch(login_Api, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          otp,

          // IMPORTANT
          userType: "customer",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text:
            data.message ||
            "Invalid email or password.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer: "small-swal-text",
            actions: "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      const role = String(
        data.user?.role || ""
      )
        .trim()
        .toLowerCase();

      // --------------------------------
      // CUSTOMER ROLES ONLY
      // --------------------------------
      const customerTypes = [
        "user",
        "customer",
      ];

      // --------------------------------
      // ADMIN ROLES
      // --------------------------------
      const adminTypes = [
        "admin",
        "editor",
        "author",
      ];

      // --------------------------------
      // BLOCK ADMIN FROM CUSTOMER LOGIN
      // --------------------------------
      if (adminTypes.includes(role)) {
        console.error(
          "Admin account cannot login from customer login."
        );

        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text:
            "Admin accounts cannot login from the customer portal. Please use the admin login.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer: "small-swal-text",
            actions: "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        // DO NOT CALL login()
        // DO NOT navigate to /control
        return;
      }

      // --------------------------------
      // BLOCK UNKNOWN ROLE
      // --------------------------------
      if (!customerTypes.includes(role)) {
        console.error(
          "Invalid customer account type:",
          role
        );

        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text:
            "This account is not allowed to login through the customer portal.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer: "small-swal-text",
            actions: "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      // --------------------------------
      // CUSTOMER LOGIN ONLY
      // --------------------------------
      login(
        data.token,
        data.user,
        role
      );

      await Swal.fire({
        icon: "success",
        title: "Login Successful",
        text: "Welcome back!",
        timer: 1500,
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer: "small-swal-text",
          actions: "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });

      navigate(
        "/customer/dashboard",
        { replace: true }
      );
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          err.message ||
          "Something went wrong.",
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer: "small-swal-text",
          actions: "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-gradient opacity-5 pointer-events-none" />

      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden">

          <div className="bg-brand-gradient px-8 py-6 text-center">
            <Link to="/">
              <img
                src={site_logo}
                alt="Vayubooking"
                className="h-10 w-auto object-contain mx-auto mb-3 brightness-0 invert"
              />
            </Link>

            <h1 className="font-display text-xl font-bold text-white">
              Welcome Back
            </h1>

            <p className="text-white/70 text-sm mt-1">
              Sign in to your account
            </p>
          </div>

          <div className="px-8 py-6">

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Email */}
              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                  Email
                </label>

                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    placeholder="Enter Email"
                    className="login-form-input pl-10"
                  />
                </div>
              </div>

              {/* Password / OTP */}
              {!showOtp ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-semibold text-foreground/80">
                      Password
                    </label>

                    <Link
                      to="/customer/forgot-password"
                      className="text-xs text-primary font-medium hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                    <input
                      type={
                        showPass
                          ? "text"
                          : "password"
                      }
                      value={password}
                      onChange={(e) =>
                        setPassword(e.target.value)
                      }
                      placeholder="••••••••"
                      className="login-form-input pl-10 pr-10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPass(!showPass)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showPass ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                    Enter OTP
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                    <input
                      type="text"
                      value={otp}
                      onChange={(e) =>
                        setOtp(
                          e.target.value.replace(
                            /\D/g,
                            ""
                          )
                        )
                      }
                      placeholder="Enter OTP"
                      className="login-form-input pl-10"
                      maxLength={6}
                    />
                  </div>

                  {/* Resend OTP */}
                  <div className="mt-2 flex items-center justify-between">

                    <button
                      type="button"
                      disabled={timer > 0}
                      onClick={sendOtp}
                      className={`text-sm font-medium ${
                        timer > 0
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-primary hover:underline"
                      }`}
                    >
                      Resend OTP
                    </button>

                    {timer > 0 && (
                      <span className="text-xs text-muted-foreground">
                        Resend in {timer}s
                      </span>
                    )}

                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-semibold text-sm bg-cta-gradient text-cta-foreground"
              >
                {loading
                  ? showOtp
                    ? "Verifying..."
                    : "Sending OTP..."
                  : showOtp
                  ? "Verify & Sign In"
                  : "Sign In"}
              </button>

            </form>

            <p className="text-center text-sm text-muted-foreground mt-5">
              Don't have an account?{" "}

              <Link
                to="/customer/signup"
                className="text-primary font-semibold hover:underline"
              >
                Sign Up
              </Link>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}