import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Mail,
  Clock3,
  ShieldCheck,
} from "lucide-react";

const TOTAL_TIME = 10 * 60 * 1000; // 10 minutes

export default function VerifyEmailPage() {
  const { state } = useLocation();

  const email = state?.result?.data?.email || "your email";

  const [timeLeft, setTimeLeft] = useState(0);

  /*
   * ============================================================
   * PERSISTENT 10-MINUTE TIMER
   *
   * sessionStorage is specific to the current browser tab.
   *
   * Refresh same tab:
   *     Timer continues.
   *
   * Open in new tab:
   *     New 10-minute timer starts.
   *
   * Close tab:
   *     Timer is removed with the tab.
   * ============================================================
   */
  useEffect(() => {
    if (!email || email === "your email") {
      return;
    }

    const storageKey =
      `authorization_verification_expiry_${email
        .toLowerCase()
        .trim()}`;

    /*
     * Check whether this tab already has an expiry time.
     */
    let expiryTime = sessionStorage.getItem(storageKey);

    /*
     * No expiry means this is a fresh tab/session.
     * Start a new 10-minute countdown.
     */
    if (!expiryTime) {
      expiryTime = String(Date.now() + TOTAL_TIME);

      sessionStorage.setItem(
        storageKey,
        expiryTime
      );
    }

    const expiry = Number(expiryTime);

    /*
     * Update remaining seconds.
     */
    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil((expiry - Date.now()) / 1000)
      );

      setTimeLeft(remaining);
    };

    // Run immediately
    updateTimer();

    // Update every second
    const timer = window.setInterval(
      updateTimer,
      1000
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [email]);

  /*
   * ============================================================
   * TIMER CALCULATIONS
   * ============================================================
   */

  const minutes = Math.floor(timeLeft / 60);

  const seconds = timeLeft % 60;

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

  /*
   * Progress percentage.
   *
   * 600 seconds = 100%
   * 0 seconds   = 0%
   */
  const progress = Math.min(
    100,
    Math.max(
      0,
      (timeLeft / 600) * 100
    )
  );

  const expired = timeLeft <= 0;

  const warning =
    timeLeft <= 120 && !expired;

  /*
   * ============================================================
   * COLORS
   * ============================================================
   */

  const timerColor = expired
    ? "text-red-600"
    : warning
    ? "text-orange-600"
    : "text-blue-600";

  const ringColor = expired
    ? "text-red-500"
    : warning
    ? "text-orange-500"
    : "text-blue-600";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-xl">

        {/* =====================================================
            MAIN CARD
        ====================================================== */}
        <div className="bg-white rounded-[32px] shadow-2xl border border-white overflow-hidden">

          {/* ===================================================
              HEADER
          ==================================================== */}
          <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 px-6 py-10 text-center text-white overflow-hidden">

            {/* Decorative background */}
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-white/10 rounded-full" />

            <div className="absolute -bottom-24 -left-16 w-56 h-56 bg-white/10 rounded-full" />

            <div className="relative">

              {/* Email Icon */}
              <div className="mx-auto w-20 h-20 rounded-full bg-white/15 backdrop-blur flex items-center justify-center border border-white/20 shadow-lg">

                <Mail className="w-10 h-10 text-white" />

              </div>

              {/* Heading */}
              <h1 className="mt-6 text-3xl md:text-4xl font-bold">
                Check Your Email
              </h1>

              <p className="mt-3 text-blue-100 text-sm md:text-base max-w-md mx-auto leading-6">
                We've sent a verification link to your email address.
              </p>

            </div>
          </div>

          {/* ===================================================
              CONTENT
          ==================================================== */}
          <div className="px-6 md:px-10 py-8">

            {/* =================================================
                EMAIL ADDRESS
            ================================================== */}
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-4">

              <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">

                <Mail className="w-5 h-5 text-blue-600" />

              </div>

              <div className="text-left min-w-0">

                <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">
                  Verification Email
                </p>

                <p className="font-semibold text-slate-800 truncate">
                  {email}
                </p>

              </div>

            </div>

            {/* =================================================
                COUNTDOWN
            ================================================== */}
            <div className="mt-8 text-center">

              <p className="text-sm font-medium text-slate-500 mb-5">
                Verification link expires in
              </p>

              {/* Circular Timer */}
              <div className="relative mx-auto w-48 h-48">

                <svg
                  className="w-full h-full -rotate-90"
                  viewBox="0 0 120 120"
                >

                  {/* Background Ring */}
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-100"
                  />

                  {/* Progress Ring */}
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    className={`${ringColor} transition-all duration-1000`}
                    strokeDasharray={
                      2 * Math.PI * 52
                    }
                    strokeDashoffset={
                      2 *
                      Math.PI *
                      52 *
                      (1 - progress / 100)
                    }
                  />

                </svg>

                {/* Timer Center */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">

                  <Clock3
                    className={`w-6 h-6 mb-2 ${timerColor} ${
                      warning
                        ? "animate-pulse"
                        : ""
                    }`}
                  />

                  <span
                    className={`text-3xl font-black tracking-wider font-mono ${timerColor} ${
                      warning
                        ? "animate-pulse"
                        : ""
                    }`}
                  >
                    {formattedTime}
                  </span>

                  <span className="text-[10px] uppercase tracking-widest text-slate-400 mt-1">
                    Remaining
                  </span>

                </div>

              </div>

              {/* Timer Status */}
              <div className="mt-5">

                {expired ? (

                  <div className="inline-flex items-center gap-2 rounded-full bg-red-50 border border-red-100 px-4 py-2">

                    <Clock3 className="w-4 h-4 text-red-500" />

                    <span className="text-sm font-semibold text-red-600">
                      Verification link expired
                    </span>

                  </div>

                ) : warning ? (

                  <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 border border-orange-100 px-4 py-2">

                    <Clock3 className="w-4 h-4 text-orange-500" />

                    <span className="text-sm font-semibold text-orange-600">
                      Please verify your email soon
                    </span>

                  </div>

                ) : (

                  <p className="text-slate-500 text-sm">
                    Please verify your email before the timer expires.
                  </p>

                )}

              </div>

            </div>

            {/* =================================================
                NEXT STEP
            ================================================== */}
            <div className="mt-8 rounded-2xl bg-blue-50 border border-blue-100 p-5">

              <div className="flex gap-4">

                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">

                  <CheckCircle2 className="w-5 h-5 text-white" />

                </div>

                <div className="text-left">

                  <h3 className="font-bold text-slate-800">
                    What to do next?
                  </h3>

                  <p className="mt-1 text-sm text-slate-600 leading-6">

                    Open your inbox and look for the verification email from{" "}

                    <strong>Vayubooking</strong>.

                    {" "}Click the verification link to complete your
                    authorization.

                  </p>

                </div>

              </div>

            </div>

            {/* =================================================
                EMAIL NOT RECEIVED
            ================================================== */}
            <div className="mt-6 text-center">

              <p className="text-sm text-slate-500">
                Didn't receive the email?
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Check your Spam or Junk folder.
              </p>

            </div>

            {/* =================================================
                SECURITY
            ================================================== */}
            <div className="mt-6 flex justify-center">

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-100">

                <ShieldCheck className="w-4 h-4 text-green-600" />

                <span className="text-xs font-medium text-green-700">
                  Secure verification • Valid for 10 minutes
                </span>

              </div>

            </div>

          </div>

          {/* ===================================================
              FOOTER
          ==================================================== */}
          <div className="border-t bg-slate-50 px-6 py-4 text-center">

            <p className="text-xs text-slate-400">
              Please do not share your verification link with anyone.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}