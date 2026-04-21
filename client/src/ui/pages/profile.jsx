import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LoadingScreen from "../components/loadingScreen";
import Alert from "../components/baseComps/alert";
import { SERVER_URL } from "../../middleware/config";
import IsAuth from "../../middleware/Auth";
// import uploadAvatar from "../middleware/uploadAvatar";
import { User } from "lucide-react";
import { useTranslation } from "react-i18next";
import Settings from "../components/setting";

import { signOut } from "firebase/auth";
import firebase from "../../middleware/firebase";

export default function Profile() {
  const { t } = useTranslation();

  var winw = window.innerWidth;
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem("isDark")==='true' || false);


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

  const handleLogout = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signOut(firebase);
      await fetch(`${SERVER_URL}/users/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      navigate("/");
    }
  };

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const [isAuthed, userinfo] = await IsAuth();
        if (!isAuthed) {
          // navigate("/login");
          return;
        }
        setUser(userinfo);
        setName(userinfo?.name || "");
        setAvatarPreview(userinfo?.avatar_url || "");
      } catch (e) {
        console.error(e);
        setAlert(t("common.error"), t("profile.errors.loadFailed"), "error");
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
      let secure_url, public_id;
      const file = document.getElementById("avatar-input")?.files?.[0];
      if (file) {
        const formData = new FormData();

        formData.append("image", file); // 🔥 must match upload.single("image")
        formData.append("name", name);
        const res = await fetch(`${SERVER_URL}/users/profile/avatar`, {
          method: "PUT",
          credentials: "include",

          body: formData,
        });
        const data = await res.json();
        console.log("data avatar : \n", data);
        secure_url = data?.secure_url;
        public_id = data?.public_id;
        console.log("public id : ", public_id);
        if (!secure_url) {
          setAlert(t("profile.errors.uploadFailedTitle"), t("profile.errors.uploadFailedDesc"), "error");
          return;
        }
      }

      const res = await fetch(`${SERVER_URL}/users/profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, avatar_url: secure_url, avatar_public_id: public_id }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data?.errors || {});
        setAlert(t("profile.errors.updateFailedTitle"), data?.message || t("profile.errors.generic"), "error");
        return;
      }

      setUser(data); // backend should return updated user
      setAlert(t("profile.savedTitle"), t("profile.savedDesc"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("common.error"), t("profile.errors.requestFailed"), "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErrors({});

    if (newPassword !== confirmNewPassword) {
      setErrors((p) => ({ ...p, confirmNewPassword: t("profile.errors.passwordsDontMatch") }));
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
        setAlert(t("profile.errors.passwordFailedTitle"), data?.message || t("profile.errors.generic"), "error");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");

      setAlert(t("common.success"), t("profile.passwordChanged"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("common.error"), t("profile.errors.requestFailed"), "error");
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
          <h1 className="text-3xl font-semibold">{t("profile.title")}</h1>
          <div className="flex flex-row gap-2">
            <button
              className="px-2 md:px-4 py-2 rounded-2 border border-danger  text-danger  hover:bg-red-400 hover:!text-white transition-colors"
              onClick={handleLogout}
            >
              {t("profile.logout")}
            </button>

            <button
              className="px-2 md:px-4 py-2 rounded-2 border border-[var(--primary0)] text-[var(--primary0)]  hover:bg-[var(--primary0)] hover:!text-white transition-colors"
              onClick={() => navigate("/dashboard")}
            >
              {t("profile.backToDashboard")}
            </button>
          </div>
        </div>

        {/* Profile info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4  justify-between p-6 rounded-2xl border border-border space-y-5 bg-card shadow-sm">
          <form onSubmit={handleSaveProfile} className=" flex flex-column flex-auto gap-2  space-y-5 px-2 ">
            <h2 className="text-xl font-semibold">{t("profile.personalInfoTitle")}</h2>

            <div className="flex items-center gap-4 ">
              <div className="rounded-full border border-border">
                {user?.avatar_url ? (
                  <img
                    src={avatarPreview || user.avatar_url || ""}
                    alt="avatar"
                    className="w-20 h-20 rounded-full border border-border object-cover"
                  />
                ) : (
                  <User className="w-18 h-18" />
                )}
              </div>
              <div>
                <label className="inline-flex items-center gap-3 px-4 py-2 rounded-xl border border-border cursor-pointer hover:bg-accent transition-colors">
                  <span className="text-sm font-medium">{t("profile.uploadAvatar")}</span>
                  <input
                    id="avatar-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onAvatarChange}
                  />
                </label>
                {errors.avatar_url && <p className="text-sm text-red-500 mt-1">{errors.avatar_url}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm text-muted-foreground mb-2">{t("profile.nameLabel")}</label>
              <input
                className="w-full p-3 rounded-xl border border-border "
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("profile.namePlaceholder")}
              />
              {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div className="flex gap-3">
              <button className="px-5 py-3 rounded-2 bg-[var(--primary0)] text-[var(--primary0-foreground)]">
                {t("common.saveChanges")}
              </button>
            </div>
          </form>

          <div className="flex flex-column gap-4 mt-6 ">
            <div className="p-5 rounded-2xl bg-background/40 ">
              <p className="text-sm text-muted-foreground">{t("profile.currentStreak")}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-3xl font-bold text-primary">{user.streak_current}</span>
                <span className="text-lg">🔥</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-background/40 ">
              <p className="text-sm text-muted-foreground">{t("profile.bestStreak")}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-3xl font-bold text-yellow-400">{user.streak_best}</span>
                <span className="text-lg">🏆</span>
              </div>
            </div>
          </div>
        </div>

        {/* Settings */}
        <Settings user={user}/>

        {/* Password */}
        <form onSubmit={handleChangePassword} className="p-6 rounded-2xl border border-border space-y-5 bg-card shadow-sm">
          <h2 className="text-xl font-semibold">{t("profile.changePasswordTitle")}</h2>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">{t("profile.currentPassword")}</label>
            <input
              type="password"
              className="w-full p-3 rounded-xl border border-border "
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            {errors.currentPassword && <p className="text-sm text-red-500 mt-1">{errors.currentPassword}</p>}
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">{t("profile.newPassword")}</label>
            <input
              type="password"
              className="w-full p-3 rounded-xl border border-border "
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {errors.newPassword && <p className="text-sm text-red-500 mt-1">{errors.newPassword}</p>}
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-2">{t("profile.confirmNewPassword")}</label>
            <input
              type="password"
              className="w-full p-3 rounded-xl border border-border "
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
            {errors.confirmNewPassword && <p className="text-sm text-red-500 mt-1">{errors.confirmNewPassword}</p>}
          </div>

          <button className="px-5 py-3 rounded-2 bg-[var(--primary0)] text-[var(--primary0-foreground)]">
            {t("profile.updatePassword")}
          </button>
        </form>
      </div>
    </div>

    
  );
}
