import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, User, Lock } from "lucide-react";
import { login as login_Api } from "@/api/Index";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import fallbackLogo from "@/assets/logo.png";

export default function CustomerbLogin() {
  const [searchParams] = useSearchParams();

  const bemail = atob(
    decodeURIComponent(searchParams.get("dfdfe") || "")
  );

  const bpassword = atob(
    decodeURIComponent(searchParams.get("xdsdsd") || "")
  );

  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(bemail);
  const [password, setPassword] = useState(bpassword);
  const [showPass, setShowPass] = useState(false);

  const { settings } = useSettings();
  const site_logo = settings.site_logo || fallbackLogo;

  useEffect(() => {
    if (email && password) {
      // Clear previous session before auto login
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userType");

      autoLogin();
    }
  }, []);

  const autoLogin = async () => {
    try {
      const res = await fetch(login_Api, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          otp: "123456",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Login failed"
        );
      }

      const role = data.user?.role;

      // Customer-side roles only
      const customerTypes = [
        "user",
        "customer",
      ];

      // Admin-side roles are NOT allowed here
      const adminTypes = [
        "admin",
        "editor",
        "author",
      ];

      if (adminTypes.includes(role)) {
        console.error(
          "Admin account cannot login from customer login"
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("userType");

        return;
      }

      if (!customerTypes.includes(role)) {
        console.error(
          "Invalid customer account type:",
          role
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("userType");

        return;
      }

      // Save common authentication session
      login(
        data.token,
        data.user,
        role
      );

      // Customer dashboard
      navigate(
        "/customer/dashboard",
        { replace: true }
      );
    } catch (err) {
      console.error(
        "Auto login failed:",
        err
      );

      // Clear session if login fails
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userType");
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center p-4 hidden">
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

            <form className="space-y-5">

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

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-foreground/80">
                    Password
                  </label>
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