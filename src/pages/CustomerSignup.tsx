import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  Gift,
  CheckCircle2,
  MailCheck,
} from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import PhoneInput from "@/components/PhoneInput";
import Swal from "sweetalert2";
import {
  register as register_api,
  save_customer,
  registre_otp,
} from "@/api/Index";
import { ArrowLeft } from "lucide-react";
import fallbackLogo from "@/assets/logo.png";

export default function CustomerSignup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get("ref") || "";
  const [showOtp, setShowOtp] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [otp, setOtp] = useState("");
  const [userId, setUserId] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    referralCode: refCode,
    otp: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const { settings } = useSettings();
  const site_logo = settings.site_logo || fallbackLogo;
  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

const handleSubmit = async (e: React.FormEvent) => {
  console.log(form.referralCode)
  e.preventDefault();
 if (!emailVerified) {
  Swal.fire({
    icon: "error",
    title: "Verification Required",
    text: "Please verify your email first.",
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
    confirmButton: "small-swal-btn small-swal-confirm",
    cancelButton: "small-swal-btn small-swal-cancel",
  },
  });

  return;
}
 if (!form.otp.trim()) {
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
    confirmButton: "small-swal-btn small-swal-confirm",
    cancelButton: "small-swal-btn small-swal-cancel",
  },
});
return;
  }
    if (!form.mobile.trim()) {
Swal.fire({
  icon: "error",
  title: "Mobile Required",
  text: "Please enter your mobile number.",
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
    confirmButton: "small-swal-btn small-swal-confirm",
    cancelButton: "small-swal-btn small-swal-cancel",
  },
});
return
  }

  if (!form.password.trim()) {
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
    confirmButton: "small-swal-btn small-swal-confirm",
    cancelButton: "small-swal-btn small-swal-cancel",
  },
}); 
return; }

  if (!form.confirmPassword.trim()) {
Swal.fire({
  icon: "error",
  title: "Confirm Password",
  text: "Please confirm your password.",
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
    confirmButton: "small-swal-btn small-swal-confirm",
    cancelButton: "small-swal-btn small-swal-cancel",
  },
});return  }

  if (form.password.length < 6) {
Swal.fire({
  icon: "error",
  title: "Invalid Password",
  text: "Password must be at least 6 characters.",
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
    confirmButton: "small-swal-btn small-swal-confirm",
    cancelButton: "small-swal-btn small-swal-cancel",
  },
}); return }

  if (form.password !== form.confirmPassword) {
Swal.fire({
  icon: "error",
  title: "Password Mismatch",
  text: "Passwords do not match.",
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
    confirmButton: "small-swal-btn small-swal-confirm",
    cancelButton: "small-swal-btn small-swal-cancel",
  },
}); return  }
 

//  if (form.otp.trim() !== otp) {
//   toast.error("Invalid OTP");
//   return;
// }
// setShowOtp(false);
// setEmailVerified(true);
// toast.success("Email verified successfully");
  setLoading(true);

    // ---------------- FIRST STEP ----------------
    if (!showOtp ) {
            setShowOtp(true);
 
      setShowOtp(true);

      return;
    }
    if (!form.otp.trim()) {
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      });
      return;
    }
    if (!form.mobile.trim()) {
      Swal.fire({
        icon: "error",
        title: "Mobile Required",
        text: "Please enter your mobile number.",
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      });
      return;
    }

    if (!form.password.trim()) {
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      });
      return;
    }

    if (!form.confirmPassword.trim()) {
      Swal.fire({
        icon: "error",
        title: "Confirm Password",
        text: "Please confirm your password.",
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      });
      return;
    }

    if (form.password.length < 6) {
      Swal.fire({
        icon: "error",
        title: "Invalid Password",
        text: "Password must be at least 6 characters.",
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      });
      return;
    }

    if (form.password !== form.confirmPassword) {
      Swal.fire({
        icon: "error",
        title: "Password Mismatch",
        text: "Passwords do not match.",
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      });
      return;
    }

    //  if (form.otp.trim() !== otp) {
    //   toast.error("Invalid OTP");
    //   return;
    // }
    // setShowOtp(false);
    // setEmailVerified(true);
    // toast.success("Email verified successfully");
    setLoading(true);

    try {
      // ---------------- FIRST STEP ----------------
      if (!showOtp) {
        setShowOtp(true);

        // const res = await fetch(register_api, {
        //   method: "POST",
        //   headers: {
        //     "Content-Type": "application/json",
        //   },
        //   body: JSON.stringify({
        //     name: form.name,
        //     email: form.email,
        //     password: form.password,
        //     mobile: form.mobile,
        //     referralCode: form.referralCode,
        //   }),
        // });

        // const data = await res.json();

        // if (!res.ok) {
        //   toast.error(data.message || data.error || "Signup failed");
        //   return;
        // }

        // // Save user id for second step
        // setUserId(data.user.user_id);

        // toast.success("OTP sent successfully");

        // Show OTP input
        setShowOtp(true);

        return;
      }

      // ---------------- SECOND STEP ----------------
      const otpRes = await fetch(register_api, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          mobile: form.mobile,
          otp: form.otp,
          referralCode: form.referralCode,
        }),
      });

      const otpData = await otpRes.json();
      setUserId(otpData.user.user_id);
      if (!otpRes.ok) {
        Swal.fire({
          icon: "error",
          title: "Registration Failed",
          text: otpData.message || otpData.error || "Invalid OTP.",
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
            confirmButton: "small-swal-btn small-swal-confirm",
            cancelButton: "small-swal-btn small-swal-cancel",
          },
        });
        return;
      }

      // ---------------- SAVE CUSTOMER ----------------
      const parts = form.name.trim().split(/\s+/);

      let firstName = "";
      let lastName = "";

      if (parts.length === 1) {
        firstName = parts[0];
      } else {
        lastName = parts.pop() || "";
        firstName = parts.join(" ");
      }

      console.log(firstName);
      console.log(lastName);
      const customerData = await fetch(save_customer, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          online_id: otpData.user.user_id, // stored after first API
          first_name: firstName,
          last_name: lastName,
          email: form.email,
          email2: "",
          phone1: form.mobile,
          phone2: "",
          company_name: "",
        }),
      });

      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Account created successfully.",
        timer: 2000,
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      }).then(() => {
        navigate("/customer/login");
      });
      navigate("/customer/login");
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong.",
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
          confirmButton: "small-swal-btn small-swal-confirm",
          cancelButton: "small-swal-btn small-swal-cancel",
        },
      });
    } finally {
      setLoading(false);
    }
  }
 const sendOtp = async () => {
  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

  const res = await fetch(registre_otp, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: form.name,
      email: form.email,
      password: form.password,
      mobile: form.mobile,
      referralCode: form.referralCode,
      otp: form.otp,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    Swal.fire({
      icon: "error",
      title: "OTP Failed",
      text: data.message || "Failed to send OTP.",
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
        confirmButton: "small-swal-btn small-swal-confirm",
        cancelButton: "small-swal-btn small-swal-cancel",
      },
    });

    return;
  }

  setOtp(generatedOtp);
  setShowOtp(true);
  setTimer(60);

  Swal.fire({
    icon: "success",
    title: "OTP Sent",
    text: "OTP has been sent to your email. Please check your inbox.",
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
      confirmButton: "small-swal-btn small-swal-confirm",
      cancelButton: "small-swal-btn small-swal-cancel",
    },
  });
};
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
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
              Create Account
            </h1>
            <p className="text-white/70 text-sm mt-1">
              Join Vayubooking for exclusive deals
            </p>
          </div>

          <div className="px-8 py-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    placeholder="John Doe"
                    className="signup-form-input pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    placeholder="you@example.com"
                    className="signup-form-input pl-10"
                  />
                </div>
              </div>
              {!emailVerified ? (
                <button
                  type="button"
                  onClick={async () => {
                    const emailInput = document.getElementById(
                      "email",
                    ) as HTMLInputElement;
                    const nameInput = document.getElementById(
                      "name",
                    ) as HTMLInputElement;

                    if (!nameInput.reportValidity()) return;
                    if (!emailInput.reportValidity()) return;

                    if (!form.name.trim()) {
                      Swal.fire({
                        icon: "error",
                        title: "Name Required",
                        text: "Please enter your full name.",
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
                          confirmButton: "small-swal-btn small-swal-confirm",
                          cancelButton: "small-swal-btn small-swal-cancel",
                        },
                      });
                      return;
                    }

                    if (!form.email.trim()) {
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
                          confirmButton: "small-swal-btn small-swal-confirm",
                          cancelButton: "small-swal-btn small-swal-cancel",
                        },
                      });
                      return;
                    }

                    if (!showOtp) {
                      await sendOtp();
                      return;
                    }

                    if (form.otp.trim() !== otp) {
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
                          confirmButton: "small-swal-btn small-swal-confirm",
                          cancelButton: "small-swal-btn small-swal-cancel",
                        },
                      });
                      return;
                    }

                    setEmailVerified(true);
                    setShowOtp(false);
                    setTimer(0);

                    await Swal.fire({
                      icon: "success",
                      title: "Email Verified",
                      text: "Your email has been verified successfully.",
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
                        confirmButton: "small-swal-btn small-swal-confirm",
                        cancelButton: "small-swal-btn small-swal-cancel",
                      },
                    });
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-all
      ${
        emailVerified
          ? "bg-green-100 text-green-700 border border-green-200 cursor-default"
          : "bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
      }`}
                >
                  {showOtp ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Verify OTP
                    </>
                  ) : (
                    <>
                      <MailCheck className="h-4 w-4" />
                      Verify Email
                    </>
                  )}
                </button>
              ) : null}
              {showOtp && (
                <div>
                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                    OTP
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

                    <input
                      type="text"
                      id="otp"
                      value={form.otp}
                      onChange={(e) => update("otp", e.target.value)}
                      placeholder="Enter OTP"
                      className="signup-form-input pl-10"
                    />
                  </div>
                </div>
              )}
              {showOtp && !emailVerified && (
                <button
                  type="button"
                  disabled={timer > 0}
                  onClick={sendOtp}
                  className="mt-2 text-sm text-primary disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  {timer > 0 ? `Resend OTP in ${timer}s` : "Resend OTP"}
                </button>
              )}
              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                  Mobile Number
                </label>
                <div className="relative signup-phone-wrapper">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
                  <PhoneInput
                    value={form.mobile}
                    onChange={(val) => update("mobile", val)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      id="password"
                      type={showPass ? "text" : "password"}
                      value={form.password}
                      onChange={(e) => update("password", e.target.value)}
                      placeholder="••••••"
                      className="signup-form-input pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                    Confirm
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => update("confirmPassword", e.target.value)}
                    placeholder="••••••"
                    className="signup-form-input"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">
                  Referral Code (optional)
                </label>
                <div className="relative">
                  <Gift className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={form.referralCode}
                    onChange={(e) => update("referralCode", e.target.value)}
                    placeholder="Enter referral code"
                    className="signup-form-input pl-10 uppercase"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-semibold text-sm bg-cta-gradient text-cta-foreground hover:shadow-lg hover:scale-[1.01] transition-all duration-200 disabled:opacity-60"
              >
                {loading ? "Creating Account…" : "Sign Up"}
              </button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-5">
              Already have an account?{" "}
              <Link
                to="/customer/login"
                className="text-primary font-semibold hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
