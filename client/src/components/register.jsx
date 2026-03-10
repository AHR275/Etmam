import { SERVER_URL } from "../middleware/config";
import { signInWithEmailAndPassword ,GoogleAuthProvider,OAuthProvider , signInWithPopup } from "firebase/auth";
import { getRedirectResult } from "firebase/auth";

import firebase from "../middleware/firebase";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import SignUp from "./singUp";
import SignIn from "./signIn";
import LoadingScreen from "./loadingScreen";
import Alert from "./alert";
import { useTranslation } from "react-i18next";
import { GoogleSignIn } from "./googleSignIn";
import { AppleSignIn } from "./appleSignIn";

export default function Register({ isSignin }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // if(!isOpen)return null;
  const [isLoading, setIsLoading] = useState(false);

  // alert
  const [isAlert, setIsAlert] = useState(false);
  const [alertVariant, setAlertVariant] = useState("info");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertDescription, setAlertDescription] = useState("");

  const [errors, setErrors] = useState({});

  const setAlert = (title, description, variant = "info") => {
    setIsAlert(true);
    setAlertTitle(title);
    setAlertDescription(description);
    setAlertVariant(variant);
  };

  const [isSigninCopy, setIsSigninCopy] = useState(isSignin);

  const handleToggle = () => {
    isSigninCopy ? setIsSigninCopy(false) : setIsSigninCopy(true);
  };




const loginWithGoogle = async () => {
  const provider = new GoogleAuthProvider();

  const result = await signInWithPopup(firebase, provider);

  const token = await result.user.getIdToken();

  await fetch(`${SERVER_URL}/users/signin/firebase`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ token }),
  });
};


 const loginWithApple = async () => {
  const provider = new OAuthProvider("apple.com");

  const result = await signInWithPopup(firebase, provider);

  const token = await result.user.getIdToken();

  await fetch(`${SERVER_URL}/users/signin/firebase`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ token }),
  });
};

const handleSignin = async (e, username, password) => {
  e.preventDefault();
  setIsLoading(true);

  try {
    let firebaseTried = false;

    // Try Firebase first only if input looks like an email
    const looksLikeEmail = username.includes("@");

    if (looksLikeEmail) {
      try {
        firebaseTried = true;

        const firebaseRes = await signInWithEmailAndPassword(
          firebase,
          username,
          password 
          
        );

        const idToken = await firebaseRes.user.getIdToken();
        console.log("login with firebase");
        const res = await fetch(`${SERVER_URL}/users/signin/firebase`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ token: idToken }),
        });

        const data = await res.json().catch(() => ({}));
        setErrors(data.errors || {});

        if (!res.ok) {
          console.log("firebase is not ok ");
          setAlert(
            t("alerts.signInFailedTitle"),
            data.message || t("alerts.signInFailedDesc"),
            "error"
          );
          return;
        }
          console.log("firebase is  ok ");

        // setAlert(
        //   t("alerts.signInSuccessTitle"),
        //   t("alerts.signInSuccessDesc"),
        //   "success"
        // );

        navigate("/dashboard");
        return;
      } catch (firebaseErr) {
          console.log("Firebase sign-in full error:", firebaseErr);
  console.log("Firebase sign-in code:", firebaseErr?.code);
  console.log("Firebase sign-in message:", firebaseErr?.message);

        // Only fall back for "not found" style cases.
        // If password is wrong in Firebase, usually better to stop there.
        const fallbackAllowedCodes = [
          "auth/user-not-found",
          "auth/invalid-credential",
          "auth/invalid-email",
        ];

        if (!fallbackAllowedCodes.includes(firebaseErr.code)) {
          setAlert(
            t("alerts.signInFailedTitle"),
            t("alerts.signInFailedDesc"),
            "error"
          );
          return;
        }
      }
    }

    // Local fallback login
    const res = await fetch(`${SERVER_URL}/users/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json().catch(() => ({}));
    setErrors(data.errors || {});

    if (!res.ok) {
      console.log("Local login failed:", data);

      setAlert(
        t("alerts.signInFailedTitle"),
        data.message || t("alerts.signInFailedDesc"),
        "error"
      );
      return;
    }

    console.log(
      firebaseTried ? "Local fallback login success:" : "Local login success:",
      data
    );


  useEffect(() => {
  const handleRedirect = async () => {
    const result = await getRedirectResult(firebase);

    if (!result) return;

    const token = await result.user.getIdToken();

    await fetch(`${SERVER_URL}/users/signin/firebase`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token }),
    });

    navigate("/dashboard");
  };

  handleRedirect();
}, []);

    setAlert(
      t("alerts.signInSuccessTitle"),
      t("alerts.signInSuccessDesc"),
      "success"
    );

    navigate("/dashboard");
  } catch (err) {
    console.error(err);
    setAlert(
      t("alerts.signInFailedTitle"),
      t("alerts.signInFailedDesc"),
      "error"
    );
  } finally {
    setIsLoading(false);
  }
};
  const handleSignup = async (e, name, username, email, password, repeatePassword) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    if (password !== repeatePassword) {
      console.error("does not match ");
      setErrors((prev) => ({
        ...prev,
        repeatePassword: t("auth.errors.passwordsDontMatch"),
      }));
      setAlert(
        t("alerts.signUpFailedTitle"),
        t("alerts.passwordDoesNotMatchDesc"),
        "error"
      );

      setIsLoading(false);

      return;
    }

    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const body = { name, username, email, password, timezone };
      console.log("signup payload:", body);
      console.log("POST url:", `${SERVER_URL}/users/signup`);

      const res = await fetch(`${SERVER_URL}/users/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsLoading(false);

        setErrors(data.errors || {});
        setAlert(
          t("alerts.signUpFailedTitle"),
          t("alerts.signUpFailedDesc"),
          "error"
        );

        return;
      }

      console.log("Success:", data);

      setAlert(
        t("alerts.signUpSuccessTitle"),
        t("alerts.signUpSuccessDesc"),
        "success"
      );
      setIsLoading(false);

      // onClose();
      // window.location.reload();
      // navigate("/dashboard");
      setIsSigninCopy(true);
    } catch (err) {
      console.error("Fetch failed:", err);
    } finally {
    }
  };

  return (
    <>
      {isLoading && <LoadingScreen show={isLoading}></LoadingScreen>}
      <div className="  min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <Alert
          title={alertTitle}
          description={alertDescription}
          variant={alertVariant}
          onClose={() => setIsAlert(false)}
          isOpen={isAlert}
        />
        {/* Backdrop */}

        <div className="relative bg-card border border-border rounded-2 shadow-lg max-w-[500px] w-full max-h-[90vh] overflow-y-auto p-6 z-1">
          <div className="flex items-center justify-between mb-6 sticky top-0 bg-card pb-2">
            <h2 className="text-xl font-semibold">
              {isSigninCopy ? t("auth.signInTitle") : t("auth.signUpTitle")}
            </h2>

            
          </div>

          {isSigninCopy ? (
            <SignIn setIsLoading={setIsLoading} onSubmit={handleSignin} errors={errors}></SignIn>
          ) : (
            <SignUp setIsLoading={setIsLoading} onSubmit={handleSignup} errors={errors}></SignUp>
          )}

          <div className="flex flex-row gap-2  justify-between">
            <p className="text-muted-foreground align-center my-auto">
              {isSigninCopy ? t("auth.noAccount") : t("auth.haveAccount")}
            </p>

            <button
              className="flex flex-auto items-center justify-center gap-2 px-2 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity "
              aria-label={t("auth.toggleAria")}
              onClick={handleToggle}
            >
              {isSigninCopy ? t("auth.createNewAccount") : t("auth.signInToAccount")}
            </button>
          </div>
          {/* conitnue with other auths providers  */}
          <div className="mt-3">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  {t("auth.orContinueWith", "or continue with")}
                </span>
              <div className="h-px flex-1 bg-border" />
            </div>


            {/* providers */}
            <div className="flex flex-row gap-3 mt-2">
              <GoogleSignIn onClick={loginWithGoogle}></GoogleSignIn>
              <AppleSignIn onClick={loginWithApple}></AppleSignIn>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}