import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { User, Lock, Save } from "lucide-react";
import { change_password, profile } from "@/api/Index";

export default function MyProfile() {
   const { user,token } = useAuth();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
// const user= JSON.parse(localStorage.getItem("user"))
// console.log(user.email)
  useEffect(() => {
    if (user?.user_id) fetchProfile();
  }, [user]);

 const fetchProfile = async () => {
  try {
    const res = await fetch(`${profile}/by-user/${user?.user_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    const data = await res.json();

    if (res.ok && data.data) {
      const p = data.data;
      setName(p.name || "");
      setMobile(p.mobile || "");
      setGender(p.gender || "");
    }
  } catch (err) {
    console.error(err);
    toast.error("Failed to load profile");
  }
};

const handleSaveProfile = async () => {
  if (!user?.user_id) return;

  setLoading(true);

  try {
    console.log(user.user_id)
    const res = await fetch(`${profile}/${user.user_id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: user.user_id, // ✅ FIXED
        name,
        mobile,
        gender,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to update profile");
    }

    toast.success("Profile updated successfully");
  } catch (err: any) {
    console.error(err);
    toast.error(err.message || "Failed to update profile");
  } finally {
    setLoading(false);
  }
};

const handleChangePassword = async () => {
  if (newPassword.length < 6) {
    toast.error("Password must be at least 6 characters");
    return;
  }

  if (newPassword !== confirmPassword) {
    toast.error("Passwords do not match");
    return;
  }

  setPasswordLoading(true);

  try {
    const res = await fetch(change_password, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        newPassword,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.message || "Failed to change password");
      return;
    }

    toast.success("Password changed successfully");

    setNewPassword("");
    setConfirmPassword("");

  } catch (error) {
    console.error(error);
    toast.error("Something went wrong");
  } finally {
    setPasswordLoading(false);
  }
};
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile Info */}
      <Card>
        <CardHeader className="bg-[hsl(174,42%,41%)] rounded-t-lg">
          <CardTitle className="text-white flex items-center gap-2 text-base">
            <User className="w-5 h-5" /> My Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label>Email</Label>
            <Input value={user?.email || ""} disabled className="bg-muted" />
          </div>
          <div>
            <Label>Full Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
          </div>
          <div>
            <Label>Mobile</Label>
            <Input value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Enter mobile number" />
          </div>
          <div>
            <Label>Gender</Label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <Button onClick={handleSaveProfile} disabled={loading} className="gap-2">
            <Save className="w-4 h-4" /> {loading ? "Saving..." : "Save Profile"}
          </Button>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader className="bg-[hsl(174,42%,41%)] rounded-t-lg">
          <CardTitle className="text-white flex items-center gap-2 text-base">
            <Lock className="w-5 h-5" /> Change Password
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div>
            <Label>New Password</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" />
          </div>
          <div>
            <Label>Confirm New Password</Label>
            <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" />
          </div>
          <Button onClick={handleChangePassword} disabled={passwordLoading} variant="destructive" className="gap-2">
            <Lock className="w-4 h-4" /> {passwordLoading ? "Changing..." : "Change Password"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
