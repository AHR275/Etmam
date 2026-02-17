import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LoadingScreen from "../components/loadingScreen";
import Alert from "../components/alert";
import { SERVER_URL } from "../app/js/config";
import IsAuth from "../app/js/Auth";
import uploadAvatar from "../app/js/uploadAvatar";

export default function Profile() {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);

  const [user, setUser] = useState(null);
  const [errors, setErrors] = useState({});

  // profile fields
  const [name, setName] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");

  // password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // alert
  const [isAlert, setIsAlert] = useState(false);
  const [alertVariant, setAlertVariant] = useState("info");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertDescription, setAlertDescription] = useState("");

  const setAlert = (title, description, variant = "info") => {
    setIsAlert(true);
    setAlertTitle(title);
    setAlertDescription(description);
    setAlertVariant(variant);
  };

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const [isAuthed, userinfo] = await IsAuth();
        if (!isAuthed) {
          navigate("/login");
          return;
        }
        setUser(userinfo);
        setName(userinfo?.name || "");
        setAvatarPreview(userinfo?.avatar_url || "");
      } catch (e) {
        console.error(e);
        setAlert("Error", "Failed to load profile", "error");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [navigate]);

  const onAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrors({});
    setIsLoading(true);

    try {
      let avatar_url = user?.avatar_url || null;

      const file = document.getElementById("avatar-input")?.files?.[0];
      if (file) {
        avatar_url = await uploadAvatar(file);
        if (!avatar_url) {
          setAlert("Upload Failed", "Could not upload avatar", "error");
          return;
        }
      }

      const res = await fetch(`${SERVER_URL}/users/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, avatar_url }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data?.errors || {});
        setAlert("Update Failed", data?.message || "Something went wrong", "error");
        return;
      }

      setUser(data); // backend should return updated user
      setAlert("Saved", "Profile updated successfully", "success");
    } catch (err) {
      console.error(err);
      setAlert("Error", "Request failed", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErrors({});

    if (newPassword !== confirmNewPassword) {
      setErrors((p) => ({ ...p, confirmNewPassword: "Passwords do not match" }));
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/users/password`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data?.errors || {});
        setAlert("Password Failed", data?.message || "Something went wrong", "error");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");

      setAlert("Success", "Password changed successfully", "success");
    } catch (err) {
      console.error(err);
      setAlert("Error", "Request failed", "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <LoadingScreen show={true} />;

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <LoadingScreen show={isLoading} />

      {isAlert && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] w-[92%] max-w-xl">
          <Alert
            title={alertTitle}
            description={alertDescription}
            variant={alertVariant}
            onClose={() => setIsAlert(false)}
            isOpen={isAlert}
          />
        </div>
      )}

      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold">Profile</h1>
          <button
            className="px-4 py-2 rounded-xl hover:bg-accent transition-colors"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>

        {/* Profile info */}
        <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl border border-border space-y-5">
          <h2 className="text-xl font-semibold">Basic Info</h2>

          <div className="flex items-center gap-4">
            <img
              src={avatarPreview || user.avatar_url || ""}
              alt="avatar"
              className="w-20 h-20 rounded-full border border-border object-cover"
            />
            <div>
              <label className="block text-sm text-muted-foreground mb-2">Avatar</label>
              <input
                id="avatar-input"
                type="file"
                accept="image/*"
                onChange={onAvatarChange}
              />
              {errors.avatar_url && <p className="text-sm text-red-500 mt-1">{errors.avatar_url}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">Name</label>
            <input
              className="w-full p-3 rounded-xl border border-border bg-background"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
            {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
          </div>

          <div className="flex gap-3">
            <button className="px-5 py-3 rounded-xl bg-primary text-primary-foreground">
              Save Changes
            </button>
          </div>
        </form>

        {/* Password */}
        <form onSubmit={handleChangePassword} className="p-6 rounded-2xl border border-border space-y-5">
          <h2 className="text-xl font-semibold">Change Password</h2>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">Current Password</label>
            <input
              type="password"
              className="w-full p-3 rounded-xl border border-border bg-background"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            {errors.currentPassword && <p className="text-sm text-red-500 mt-1">{errors.currentPassword}</p>}
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">New Password</label>
            <input
              type="password"
              className="w-full p-3 rounded-xl border border-border bg-background"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {errors.newPassword && <p className="text-sm text-red-500 mt-1">{errors.newPassword}</p>}
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">Confirm New Password</label>
            <input
              type="password"
              className="w-full p-3 rounded-xl border border-border bg-background"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
            {errors.confirmNewPassword && <p className="text-sm text-red-500 mt-1">{errors.confirmNewPassword}</p>}
          </div>

          <button className="px-5 py-3 rounded-xl bg-primary text-primary-foreground">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
