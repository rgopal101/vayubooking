import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { admin_change_password } from "@/api/Index";

export default function SecuritySettings() {
  const { user ,logout,token} = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

  try {

  setChangingPassword(true);
  const response = await fetch(
   `${admin_change_password}`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "Failed to change password"
    );
  }

  toast.success(data.message);

  setCurrentPassword("");
  setNewPassword("");
  setConfirmPassword("");

} catch (error: any) {

  toast.error(error.message);

} finally {

  setChangingPassword(false);

}
  };
const handleForceLogout = async () => {
  const confirmed = window.confirm(
    "This will sign out all active sessions. Continue?"
  );

  if (!confirmed) return;

  logout();

  toast.success(
    "All sessions logged out. You will be redirected."
  );

  setTimeout(() => {
    window.location.reload();
  }, 1500);
};

  return (
    <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Security Settings</h2>

      {/* Change Password */}
      <div className="border border-border rounded-xl p-4 space-y-3">
        <Label className="text-base font-medium">Change Admin Password</Label>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Current Password</Label>
            <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">New Password</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Confirm Password</Label>
            <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>
        </div>
        <Button onClick={handleChangePassword} disabled={changingPassword} variant="outline">
          {changingPassword ? "Changing..." : "Change Password"}
        </Button>
      </div>

      {/* Force Logout */}
      <div className="border border-destructive/30 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          <Label className="text-base font-medium text-destructive">Danger Zone</Label>
        </div>
        <p className="text-sm text-muted-foreground">
          Force logout will sign out all active sessions across all devices.
        </p>
        <Button variant="destructive" onClick={handleForceLogout}>
          Force Logout All Sessions
        </Button>
      </div>
    </div>
  );
}
