import {
  useState,
  useEffect,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Eye,
  EyeOff,
  User,
  Lock,
} from "lucide-react";

import {
  login as login_Api,
  login_otp,
} from "@/api/Index";

import {
  useAuth,
} from "@/contexts/AuthContext";

import {
  useSettings,
} from "@/hooks/useSettings";

import Swal from "sweetalert2";
import fallbackLogo from "@/assets/logo.png";

export default function AdminLogin() {
  // ==========================================
  // AUTH
  // ==========================================

  const {
    login,
    token,
    userType,
    loading: authLoading,
  } = useAuth();

  const navigate = useNavigate();

  // ==========================================
  // ADMIN ROLES
  // ==========================================

  const adminTypes = [
    "admin",
    "editor",
    "author",
  ];

  // ==========================================
  // STATES
  // ==========================================

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPass, setShowPass] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [timer, setTimer] =
    useState(0);

  const [showOtp, setShowOtp] =
    useState(false);

  const [generatedOtp, setGeneratedOtp] =
    useState("");

  const [otp, setOtp] =
    useState("");

  // ==========================================
  // SETTINGS
  // ==========================================

  const { settings } =
    useSettings();

  const site_logo =
    settings.site_logo || fallbackLogo;

  // ==========================================
  // REDIRECT IF ALREADY LOGGED IN
  // ==========================================

  useEffect(() => {
    if (authLoading) return;

    const currentUserType = (
      userType || ""
    )
      .toString()
      .trim()
      .toLowerCase();

    if (
      token &&
      adminTypes.includes(
        currentUserType
      )
    ) {
      navigate(
        "/control/dashboard",
        {
          replace: true,
        }
      );
    }
  }, [
    token,
    userType,
    authLoading,
    navigate,
  ]);

  // ==========================================
  // OTP TIMER
  // ==========================================

  useEffect(() => {
    if (timer <= 0) return;

    const interval =
      setInterval(() => {
        setTimer(
          (prev) => prev - 1
        );
      }, 1000);

    return () =>
      clearInterval(interval);
  }, [timer]);

  // ==========================================
  // SEND OTP
  // ==========================================

  const sendOtp = async () => {
    try {
      // ----------------------------------------
      // EMAIL VALIDATION
      // ----------------------------------------

      if (!email.trim()) {
        Swal.fire({
          icon: "error",
          title: "Email Required",
          text:
            "Please enter your email address.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer:
              "small-swal-text",
            actions:
              "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      // ----------------------------------------
      // PASSWORD VALIDATION
      // ----------------------------------------

      if (!password.trim()) {
        Swal.fire({
          icon: "error",
          title: "Password Required",
          text:
            "Please enter your password.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer:
              "small-swal-text",
            actions:
              "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      // ----------------------------------------
      // GENERATE OTP
      // ----------------------------------------

      const generated =
        Math.floor(
          100000 +
            Math.random() *
              900000
        ).toString();

      // ----------------------------------------
      // SEND OTP API
      // ----------------------------------------

      const otpRes =
        await fetch(
          login_otp,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              email,
              password,
              otp: generated,
            }),
          }
        );

      const otpData =
        await otpRes.json();

      // ----------------------------------------
      // API ERROR
      // ----------------------------------------

      if (!otpRes.ok) {
        throw new Error(
          otpData.message ||
            "Failed to send OTP"
        );
      }

      // ----------------------------------------
      // SAVE OTP
      // ----------------------------------------

      setGeneratedOtp(
        otpData.otp ||
          generated
      );

      setShowOtp(true);

      setTimer(60);

      // ----------------------------------------
      // SUCCESS ALERT
      // ----------------------------------------

      Swal.fire({
        icon: "success",
        title: "OTP Sent",
        text:
          "OTP has been sent to your email.",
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
          htmlContainer:
            "small-swal-text",
          actions:
            "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });

    } catch (err: any) {
      // ----------------------------------------
      // OTP ERROR
      // ----------------------------------------

      Swal.fire({
        icon: "error",
        title: "OTP Failed",
        text:
          err.message ||
          "Failed to send OTP.",
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer:
            "small-swal-text",
          actions:
            "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });
    }
  };

  // ==========================================
  // DEBUG OTP
  // ==========================================

  useEffect(() => {
    console.log(
      "Generated OTP:",
      generatedOtp
    );
  }, [generatedOtp]);

  useEffect(() => {
    console.log(
      "User OTP:",
      otp
    );
  }, [otp]);

  // ==========================================
  // LOGIN SUBMIT
  // ==========================================

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    // ========================================
    // FIRST SCREEN VALIDATION
    // ========================================

    if (!showOtp) {
      // EMAIL
      if (!email.trim()) {
        Swal.fire({
          icon: "error",
          title: "Email Required",
          text:
            "Please enter your email address.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer:
              "small-swal-text",
            actions:
              "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      // PASSWORD
      if (!password.trim()) {
        Swal.fire({
          icon: "error",
          title: "Password Required",
          text:
            "Please enter your password.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer:
              "small-swal-text",
            actions:
              "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }
    }

    // ========================================
    // OTP REQUIRED
    // ========================================

    if (
      showOtp &&
      !otp.trim()
    ) {
      Swal.fire({
        icon: "error",
        title: "OTP Required",
        text:
          "Please enter the OTP.",
        showCancelButton: true,
        showConfirmButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer:
            "small-swal-text",
          actions:
            "small-swal-actions",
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
      // ========================================
      // FIRST CLICK = SEND OTP
      // ========================================

      if (!showOtp) {
        await sendOtp();
        return;
      }

      // ========================================
      // VERIFY OTP
      // ========================================

      if (
        otp.trim() !=
        generatedOtp
      ) {
        Swal.fire({
          icon: "error",
          title: "Invalid OTP",
          text:
            "The OTP you entered is incorrect.",
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer:
              "small-swal-text",
          },
        });

        return;
      }

      // ========================================
      // LOGIN API
      // ========================================

      const res =
        await fetch(
          login_Api,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              email,
              password,
              otp,
            }),
          }
        );

      const data =
        await res.json();

      // ========================================
      // LOGIN ERROR
      // ========================================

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
            htmlContainer:
              "small-swal-text",
            actions:
              "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      // ========================================
      // USER CHECK
      // ========================================

      if (!data?.user) {
        throw new Error(
          "Invalid login response."
        );
      }

      // ========================================
      // TOKEN CHECK
      // ========================================

      if (!data?.token) {
        throw new Error(
          "Login token was not received."
        );
      }

      // ========================================
      // ROLE
      // ========================================

      const role = (
        data.user?.role || ""
      )
        .toString()
        .trim()
        .toLowerCase();

      // ========================================
      // ADMIN ROLE CHECK
      // ========================================

      if (
        !adminTypes.includes(
          role
        )
      ) {
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text:
            "You are not authorized to access the admin panel.",
          showCancelButton: true,
          showConfirmButton: true,
          confirmButtonText: "OK",
          cancelButtonText: "Cancel",
          buttonsStyling: false,
          customClass: {
            popup: "small-swal",
            icon: "small-swal-icon",
            title: "small-swal-title",
            htmlContainer:
              "small-swal-text",
            actions:
              "small-swal-actions",
            confirmButton:
              "small-swal-btn small-swal-confirm",
            cancelButton:
              "small-swal-btn small-swal-cancel",
          },
        });

        return;
      }

      // ========================================
      // SAVE AUTH
      // ========================================

      login(
        data.token,
        data.user,
        role
      );

      // ========================================
      // SUCCESS
      // ========================================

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
          htmlContainer:
            "small-swal-text",
          actions:
            "small-swal-actions",
          confirmButton:
            "small-swal-btn small-swal-confirm",
          cancelButton:
            "small-swal-btn small-swal-cancel",
        },
      });

      // ========================================
      // ADMIN DASHBOARD
      // ========================================

      navigate(
        "/control/dashboard",
        {
          replace: true,
        }
      );

    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          err.message ||
          "Something went wrong.",
        showCancelButton: true,
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        buttonsStyling: false,
        customClass: {
          popup: "small-swal",
          icon: "small-swal-icon",
          title: "small-swal-title",
          htmlContainer:
            "small-swal-text",
          actions:
            "small-swal-actions",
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

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center p-4">

      <div className="absolute inset-0 bg-brand-gradient opacity-5 pointer-events-none" />

      <div className="w-full max-w-md">

        <div className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden">

          {/* HEADER */}
          <div className="bg-brand-gradient px-8 py-6 text-center">

            <Link to="/">
              <img
                src={site_logo}
                alt="Vayubooking"
                className="h-10 w-auto object-contain mx-auto mb-3 brightness-0 invert"
              />
            </Link>

            <h1 className="font-display text-xl font-bold text-white">
              Admin Login
            </h1>

            <p className="text-white/70 text-sm mt-1">
              Sign in to your admin account
            </p>

          </div>

          {/* FORM */}
          <div className="px-8 py-6">

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* EMAIL */}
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
                      setEmail(
                        e.target.value
                      )
                    }
                    placeholder="Enter Email"
                    className="login-form-input pl-10"
                  />

                </div>

              </div>

              {/* PASSWORD */}
              {!showOtp && (
                <div>

                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                    Password
                  </label>

                  <div className="relative">

                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                    <input
                      id="password"
                      type={
                        showPass
                          ? "text"
                          : "password"
                      }
                      value={password}
                      onChange={(e) =>
                        setPassword(
                          e.target.value
                        )
                      }
                      placeholder="••••••••"
                      className="login-form-input pl-10 pr-10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPass(
                          !showPass
                        )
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
              )}

              {/* OTP */}
              {showOtp && (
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
                          e.target.value
                        )
                      }
                      placeholder="Enter OTP"
                      className="login-form-input pl-10"
                      maxLength={6}
                    />

                  </div>

                  {/* RESEND OTP */}
                  <div className="mt-2 flex items-center justify-between">

                    <button
                      type="button"
                      disabled={
                        timer > 0
                      }
                      onClick={
                        sendOtp
                      }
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
                        Resend in{" "}
                        {timer}s
                      </span>
                    )}

                  </div>

                </div>
              )}

              {/* SUBMIT */}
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

          </div>

        </div>

      </div>

    </div>
  );
}