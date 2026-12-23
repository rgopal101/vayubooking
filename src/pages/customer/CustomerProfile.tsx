import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { profile,change_password } from "@/api/Index";
export default function CustomerProfile() {
  const { user,token } = useAuth();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [gender, setGender] = useState("");
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);

 useEffect(() => {
  if (!user) return;

  const loadProfile = async () => {
    try {
      const res = await fetch(`${profile}/by-user/${user?.user_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      console.log(data)
      if (res.ok && data) {
        setName(data.data.name || "");
        setMobile(data.data.mobile || "");
        setGender(data.data.gender || "");
      }

    } catch (err) {
      console.error(err);
    }
  };

  loadProfile();
}, [user]);
const saveProfile = async () => {
  setSaving(true);

  try {

    const res = await fetch(`${profile}/${user.user_id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: name.trim(),
        mobile,
        gender,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.message || "Update failed");
    } else {
      toast.success("Profile updated!");
    }

  } catch (err) {
    toast.error("Something went wrong");
  }

  setSaving(false);
};

 const changePassword = async () => {
  if (newPassword.length < 6) {
    return toast.error("Password must be at least 6 characters");
  }

  setChangingPw(true);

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
      toast.error(data.message || "Failed to update password");
    } else {
      toast.success("Password updated!");
      setNewPassword("");
    }

  } catch (err) {
    toast.error("Something went wrong");
  }

  setChangingPw(false);
};
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">My Profile</h1>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4 mb-6">
        <div>
          <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Email</label>
          <input type="email" value={user?.email || ""} disabled className="form-input bg-muted text-muted-foreground cursor-not-allowed" />
        </div>
        <div>
          <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Full Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} className="form-input" />
        </div>
        <div>
          <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Mobile</label>
          <input type="tel" value={mobile} onChange={e => setMobile(e.target.value)} className="form-input" />
        </div>
        <div>
          <label className="text-sm font-semibold text-foreground/80 mb-1.5 block">Gender</label>
          <select value={gender} onChange={e => setGender(e.target.value)} className="form-input">
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <button onClick={saveProfile} disabled={saving} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
          {saving ? "Saving…" : "Update Profile"}
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-foreground">Change Password</h2>
        <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="New password (min 6 chars)" className="form-input" />
        <button onClick={changePassword} disabled={changingPw} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
          {changingPw ? "Updating…" : "Change Password"}
        </button>
      </div>
    </div>
  );
}
