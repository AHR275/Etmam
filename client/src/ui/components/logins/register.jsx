import { SERVER_URL } from "../../../middleware/config";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  GithubAuthProvider, 
  OAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup
} from "firebase/auth";

import firebase from "../../../middleware/firebase";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import SignUp from "./singUp";
import SignIn from "./signIn";
import LoadingScreen from "../loadingScreen";
import Alert from "../baseComps/alert";
import { useTranslation } from "react-i18next";

import  GoogleSignIn  from "./googleSignIn";
import  AppleSignIn  from "./appleSignIn";
import  GithubSignIn  from "./githubSignIn";

export default function Register({ isSignin }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [isAlert, setIsAlert] = useState(false);
  const [alertVariant, setAlertVariant] = useState("info");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertDescription, setAlertDescription] = useState("");
  const [errors, setErrors] = useState({});
  const [isSigninCopy, setIsSigninCopy] = useState(isSignin);

  // prevents repeated backend sync calls
  const backendSyncedRef = useRef(false);
  const backendSyncInFlightRef = useRef(false);

  const setAlert = (title, description, variant = "info") => {
    setIsAlert(true);
    setAlertTitle(title);
    setAlertDescription(description);
    setAlertVariant(variant);
  };

  const handleToggle = () => {
    setIsSigninCopy(!isSigninCopy);
  };

  const syncFirebaseUserToBackend = async (user) => {
    if (!user) return;
    if (backendSyncedRef.current || backendSyncInFlightRef.current) return;

    backendSyncInFlightRef.current = true;

    try {
      const idToken = await user.getIdToken(true);

      const res = await fetch(`${SERVER_URL}/users/signin/firebase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token: idToken }),
      });

      const data = await res.json().catch(() => ({}));
      setErrors(data.errors || {});

      if (!res.ok) {
        throw new Error(data.message || "Firebase backend signin failed");
      }

      backendSyncedRef.current = true;
      navigate("/dashboard");
    } finally {
      backendSyncInFlightRef.current = false;
    }
  };

  /*
  -----------------------------------------
  1) Handle redirect result FIRST
  -----------------------------------------
  */
  useEffect(() => {
    let cancelled = false;

    const handleRedirectResultFlow = async () => {
      try {
        setIsLoading(true);

        const result = await getRedirectResult(firebase);

        if (!result) return;

        console.log("redirect result user:", result.user?.email);

        if (cancelled || !result.user) return;

        await syncFirebaseUserToBackend(result.user);
      } catch (err) {
        console.error("Redirect result error:", err);
        console.log("Redirect result code:", err?.code);

        // this is the error you were missing
        if (err?.code === "auth/account-exists-with-different-credential") {
          setAlert(
            t("alerts.signInFailedTitle"),
            "This email already exists with a different sign-in method. Sign in with the original method first, then link Google or Apple.",
            "error"
          );
          return;
        }

        setAlert(
          t("alerts.signInFailedTitle"),
          err.message || t("alerts.signInFailedDesc"),
          "error"
        );
      } finally {
        setIsLoading(false);
      }
    };

    handleRedirectResultFlow();

    return () => {
      cancelled = true;
    };
  }, [navigate, t]);

  /*
  -----------------------------------------
  2) Optional fallback: existing Firebase session
  -----------------------------------------
  */
  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onAuthStateChanged(firebase, async (user) => {
      try {
        if (!user || cancelled) return;
        if (backendSyncedRef.current) return;

        console.log("firebase auth user detected:", user.email);
        
        setAlert(
          t("alerts.signInSuccessTitle"),
          t("alerts.signInSuccessDesc"),
          "success"
        );
        await syncFirebaseUserToBackend(user);
      } catch (err) {
        console.error("onAuthStateChanged signin error:", err);
        setAlert(
          t("alerts.signInFailedTitle"),
          err.message || t("alerts.signInFailedDesc"),
          "error"
        );
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [navigate, t]);


  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  /*
  -----------------------------------------
  Google and Apple Login
  -----------------------------------------
  */
  
const loginWithGoogle = async () => {
  console.log("is mobile : ", isMobile);
  const provider = new GoogleAuthProvider();


    const result = await signInWithPopup(firebase, provider);
    await syncFirebaseUserToBackend(result.user);
  
};

const loginWithApple = async () => {
  const provider = new OAuthProvider("apple.com");


    const result = await signInWithPopup(firebase, provider);
    await syncFirebaseUserToBackend(result.user);
  
};

const loginWithGithub = async () => {
  const provider = new GithubAuthProvider();
  await signInWithRedirect(firebase, provider);
};

  /*
  -----------------------------------------
  Email / Password Signin
  -----------------------------------------
  */
  const handleSignin = async (e, username, password) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const looksLikeEmail = username.includes("@");

      if (looksLikeEmail) {
        try {
          const firebaseRes = await signInWithEmailAndPassword(
            firebase,
            username,
            password
          );

          await syncFirebaseUserToBackend(firebaseRes.user);
          return;
        } catch (firebaseErr) {
          console.log("Email/password firebase error:", firebaseErr?.code);

          const fallbackAllowedCodes = [
            "auth/user-not-found",
            "auth/invalid-credential",
            "auth/invalid-email",
          ];

          if (!fallbackAllowedCodes.includes(firebaseErr.code)) {
            throw firebaseErr;
          }
        }
      }

      const res = await fetch(`${SERVER_URL}/users/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json().catch(() => ({}));
      setErrors(data.errors || {});

      if (!res.ok) {
        throw new Error(data.message);
      }

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      setAlert(
        t("alerts.signInFailedTitle"),
        err.message || t("alerts.signInFailedDesc"),
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  /*
  -----------------------------------------
  Signup
  -----------------------------------------
  */
  const handleSignup = async (
    e,
    name,
    username,
    email,
    password,
    repeatePassword
  ) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    if (password !== repeatePassword) {
      setErrors({
        repeatePassword: t("auth.errors.passwordsDontMatch"),
      });

      setAlert(
        t("alerts.signUpFailedTitle"),
        t("alerts.passwordDoesNotMatchDesc"),
        "error"
      );

      setIsLoading(false);
      return;
    }

    try {
      const timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

      const res = await fetch(`${SERVER_URL}/users/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          username,
          email,
          password,
          timezone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors(data.errors || {});

        setAlert(
          t("alerts.signUpFailedTitle"),
          t("alerts.signUpFailedDesc"),
          "error"
        );
        return;
      }

      setAlert(
        t("alerts.signUpSuccessTitle"),
        t("alerts.signUpSuccessDesc"),
        "success"
      );

      setIsSigninCopy(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && <LoadingScreen show={isLoading} />}

      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <Alert
          title={alertTitle}
          description={alertDescription}
          variant={alertVariant}
          onClose={() => setIsAlert(false)}
          isOpen={isAlert}
        />

        <div className="relative bg-card border border-border rounded-2 shadow-lg max-w-[500px] w-full max-h-[90vh] overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6 sticky top-0 bg-card pb-2">
            <h2 className="text-xl font-semibold">
              {isSigninCopy ? t("auth.signInTitle") : t("auth.signUpTitle")}
            </h2>
          </div>

          {isSigninCopy ? (
            <SignIn
              setIsLoading={setIsLoading}
              onSubmit={handleSignin}
              errors={errors}
            />
          ) : (
            <SignUp
              setIsLoading={setIsLoading}
              onSubmit={handleSignup}
              errors={errors}
            />
          )}

          <div className="flex flex-row gap-2 justify-between mt-3">
            <p className="text-muted-foreground my-auto">
              {isSigninCopy ? t("auth.noAccount") : t("auth.haveAccount")}
            </p>

            <button
              className="flex items-center justify-center gap-2 px-4 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90"
              onClick={handleToggle}
            >
              {isSigninCopy
                ? t("auth.createNewAccount")
                : t("auth.signInToAccount")}
            </button>
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-sm text-muted-foreground">
                {t("auth.orContinueWith", "or continue with")}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="flex gap-3 mt-3">
              <GoogleSignIn onClick={loginWithGoogle} />
              <GithubSignIn onClick={loginWithApple} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
