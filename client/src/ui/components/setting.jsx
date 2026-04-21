import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import LoadingScreen from "./loadingScreen";
import ToggleSwitch from "./toggleSwitch.jsx";
import Alert from "./baseComps/alert";
import LangSwitch from "./langs/langSwitch.jsx";
import ThemeSwitch from "./themeSwitch.jsx";

import { SERVER_URL } from "../../middleware/config.js";

function normalizePhone(s = "") {
  return s.replace(/\s+/g, "").replace(/^\+?/, "+");
}

export default function Settings({ user }) {
  const { t, i18n } = useTranslation();

  const [isLoading, setIsLoading] = useState(false);

  const [isAlert, setIsAlert] = useState(false);
  const [alertVariant, setAlertVariant] = useState("info");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertDescription, setAlertDescription] = useState("");

  const [errors, setErrors] = useState({});

  const [email, setEmail] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOptIn, setEmailOptIn] = useState(true);

  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappVerified, setWhatsappVerified] = useState(false);
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);

  const [initialSnapshot, setInitialSnapshot] = useState(null);

  const setAlert = (title, description, variant = "info") => {
    setIsAlert(true);
    setAlertTitle(title);
    setAlertDescription(description);
    setAlertVariant(variant);
  };

  useEffect(() => {
    if (!user) return;

    const emailContact = user.contacts?.find((c) => c.type === "email");
    const whatsappContact = user.contacts?.find((c) => c.type === "whatsapp");

    const uEmail = emailContact?.value || "";
    const uEmailVerified = !!emailContact?.verified;
    const uEmailOptIn = emailContact?.enabled ?? true;

    const uWhatsapp = whatsappContact?.value || "";
    const uWhatsappVerified = !!whatsappContact?.verified;
    const uWhatsappOptIn = whatsappContact?.enabled ?? false;

    setEmail(uEmail);
    setEmailVerified(uEmailVerified);
    setEmailOptIn(uEmailOptIn);

    setWhatsappNumber(uWhatsapp);
    setWhatsappVerified(uWhatsappVerified);
    setWhatsappOptIn(uWhatsappOptIn);

    setInitialSnapshot({
      email: (uEmail || "").trim(),
      emailOptIn: !!uEmailOptIn,
      whatsappNumber: normalizePhone(uWhatsapp || ""),
      whatsappOptIn: !!uWhatsappOptIn,
    });
  }, [user]);

  const snapshotNow = useMemo(() => {
    return {
      email: (email || "").trim(),
      emailOptIn: !!emailOptIn,
      whatsappNumber: normalizePhone(whatsappNumber || ""),
      whatsappOptIn: !!whatsappOptIn,
    };
  }, [email, emailOptIn, whatsappNumber, whatsappOptIn]);

  const isDirty = useMemo(() => {
    if (!initialSnapshot) return false;
    return JSON.stringify(snapshotNow) !== JSON.stringify(initialSnapshot);
  }, [snapshotNow, initialSnapshot]);

  const handleSave = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!isDirty) {
      setAlert(
        t("common.info") || "Info",
        t("common.noChanges") || "No changes to save.",
        "info"
      );
      return;
    }

    setIsLoading(true);

    try {
      const payload = {};
      const init = initialSnapshot || {};

      if ((email || "").trim() !== init.email) {
        payload.email = (email || "").trim();
      }

      if (!!emailOptIn !== !!init.emailOptIn) {
        payload.email_enabled = !!emailOptIn;
      }

      const waNorm = normalizePhone(whatsappNumber || "");
      if (waNorm !== init.whatsappNumber) {
        payload.whatsapp_number = waNorm;
      }

      if (!!whatsappOptIn !== !!init.whatsappOptIn) {
        payload.whatsapp_enabled = !!whatsappOptIn;
      }

      const res = await fetch(`${SERVER_URL}/users/settings`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrors(data?.errors || {});
        setAlert(
          t("common.error") || "Error",
          data?.message || t("profile.errors.generic") || "Failed.",
          "error"
        );
        return;
      }

      setInitialSnapshot(snapshotNow);

   

      setAlert(
        t("common.success") || "Success",
        t("common.saved") || "Saved.",
        "success"
      );
    } catch (err) {
      console.error(err);
      setAlert(
        t("common.error") || "Error",
        t("profile.errors.requestFailed") || "Request failed.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <LoadingScreen show={true} />;


    const handleVerifyEmail = async (e, email) => {
    const { name } = user;
    const userId = user.id;
    const body = { email, name, userId };
    console.log(body);
    try {
      setIsLoading(true);

      const res = await fetch(`${SERVER_URL}/verifications/email/send-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error("Send verification email fieled:", data);
        setAlert(t("dashboard.alerts.error"), data?.message || t("dashboard.alerts.failedToSendVerificationEmail"), "error");
        return;
      }

      
      setAlert(t("dashboard.alerts.emailSentTitle"), t("dashboard.alerts.emailSentDesc"), "success");
    } catch (err) {
      console.error(err);
      setAlert(t("dashboard.alerts.error"), t("dashboard.alerts.failedToSendVerificationEmail"), "error");
    } finally {
      setIsLoading(false);
     
    }
  };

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

      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold">
            {t("settings.title") || "Settings"}
          </h1>
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <LangSwitch />
            <ThemeSwitch />
          </div>

          <div className="border-t border-border" />

          <div className="divide-y divide-border">
            <div className="p-5">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-base font-semibold">
                    {t("settings.emailTitle") || "Email"}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("settings.emailOptIn") || "Receive reminders via email"}
                  </p>

                  <div className="mt-4">
                    <label className="block text-sm text-muted-foreground mb-2">
                      {t("settings.emailLabel") || "Email"}
                    </label>
                    <input
                      className="w-full p-3 rounded-2 border border-border bg-background"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                    />
                    {errors.email && (
                      <p className="text-sm text-red-500 mt-2">{errors.email}</p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className="text-sm">
                      <span className="font-medium">
                        {t("settings.verified") || "Verified"}:
                      </span>{" "}
                      <span
                        className={
                          emailVerified ? "text-green-600" : "text-muted-foreground"
                        }
                      >
                        {emailVerified
                          ? t("common.yes") || "Yes"
                          : t("common.no") || "No"}
                      </span>
                    </span>

                    <div className="sm:ml-auto">
                      <ToggleSwitch
                        checked={emailOptIn}
                        onChange={setEmailOptIn}
                        label={t("settings.emailOptIn") || "Receive reminders via email"}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full md:w-auto shrink-0 px-4 py-2 rounded-2 border border-border hover:bg-accent transition-colors"
                  onClick={() =>
                        handleVerifyEmail(event,email)
                  }
                >
                  {t("settings.verifyEmail") || "Verify email"}
                </button>
              </div>
            </div>

            <div className="p-5">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-base font-semibold">
                    {t("settings.whatsappTitle") || "WhatsApp"}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("settings.whatsappOptIn") ||
                      "Receive reminders via WhatsApp"}
                  </p>

                  <div className="mt-4">
                    <label className="block text-sm text-muted-foreground mb-2">
                      {t("settings.whatsappLabel") || "WhatsApp number"}
                    </label>
                    <input
                      className="w-full p-3 rounded-2 border border-border bg-background"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+9665xxxxxxxx"
                    />
                    {errors.whatsapp_number && (
                      <p className="text-sm text-red-500 mt-2">
                        {errors.whatsapp_number}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className="text-sm">
                      <span className="font-medium">
                        {t("settings.verified") || "Verified"}:
                      </span>{" "}
                      <span
                        className={
                          whatsappVerified
                            ? "text-green-600"
                            : "text-muted-foreground"
                        }
                      >
                        {whatsappVerified
                          ? t("common.yes") || "Yes"
                          : t("common.no") || "No"}
                      </span>
                    </span>

                    <div className="sm:ml-auto">
                      <ToggleSwitch
                        checked={whatsappOptIn}
                        onChange={setWhatsappOptIn}
                        label={
                          t("settings.whatsappOptIn") ||
                          "Receive reminders via WhatsApp"
                        }
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full md:w-auto shrink-0 px-4 py-2 rounded-2 border border-border hover:bg-accent transition-colors"
                  onClick={() =>
                    setAlert(
                      t("common.info") || "Info",
                      t("settings.verifyWhatsappHint") ||
                        "Add verify-whatsapp endpoint (OTP).",
                      "info"
                    )
                  }
                >
                  {t("settings.verifyWhatsapp") || "Verify number"}
                </button>
              </div>
            </div>

            <div className="p-5">
              <form
                onSubmit={handleSave}
                className="flex flex-col md:flex-row items-center justify-between gap-1 md:gap-3"
              >
                <p className="text-sm text-muted-foreground">
                  {isDirty
                    ? t("settings.unsaved") || "You have unsaved changes."
                    : t("settings.savedState") || "All changes are saved."}
                </p>

                <button
                  className="px-5 py-3 rounded-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] disabled:opacity-50"
                  disabled={!isDirty || isLoading}
                >
                  {t("common.saveChanges")}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
