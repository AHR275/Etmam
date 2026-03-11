import { SERVER_URL } from "../middleware/config";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithRedirect,
  getRedirectResult, 
  onAuthStateChanged
} from "firebase/auth";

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

  const [isLoading, setIsLoading] = useState(false);

  const [isAlert, setIsAlert] = useState(false);
  const [alertVariant, setAlertVariant] = useState("info");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertDescription, setAlertDescription] = useState("");

  const [errors, setErrors] = useState({});
  const [isSigninCopy, setIsSigninCopy] = useState(isSignin);

  const setAlert = (title, description, variant = "info") => {
    setIsAlert(true);
    setAlertTitle(title);
    setAlertDescription(description);
    setAlertVariant(variant);
  };

  const handleToggle = () => {
    setIsSigninCopy(!isSigninCopy);
  };

const [firebaseSessionSynced, setFirebaseSessionSynced] = useState(false);

useEffect(() => {
  let cancelled = false;

  const unsubscribe = onAuthStateChanged(firebase, async (user) => {
    try {
      if (cancelled) return;

      if (!user) {
        setFirebaseSessionSynced(false);
        return;
      }

      if (firebaseSessionSynced) return;

      console.log("firebase auth user detected:", user.email);

      const idToken = await user.getIdToken();

      const res = await fetch(`${SERVER_URL}/users/signin/firebase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token: idToken }),
      });

      const data = await res.json().catch(() => ({}));
      setErrors(data.errors || {});

      if (!res.ok) {
        console.error("backend firebase signin failed:", data);
        setAlert(
          t("alerts.signInFailedTitle"),
          data.message || t("alerts.signInFailedDesc"),
          "error"
        );
        return;
      }

      setFirebaseSessionSynced(true);
      navigate("/dashboard");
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
}, [firebaseSessionSynced, navigate, t]);
  /*
  -----------------------------------------
  Handle Firebase redirect result
  -----------------------------------------
  */


//   useEffect(() => {
//   const handleRedirectLogin = async () => {
//     try {
//       console.log("checking redirect result...");

//       const result = await getRedirectResult(firebase);
//       console.log("redirect result:", result);

//       if (!result?.user) {
//         console.log("no redirect user");
//         return;
//       }

//       console.log("redirect user found:", result.user.email);

//       const token = await result.user.getIdToken();
//       console.log("firebase token exists:", !!token);

//       const res = await fetch(`${SERVER_URL}/users/signin/firebase`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ token })
//       });

//       console.log("backend firebase signin status:", res.status);

//       const data = await res.json().catch(() => ({}));
//       console.log("backend firebase signin data:", data);

//       if (!res.ok) {
//         throw new Error(data.message || "Firebase backend signin failed");
//       }

//       navigate("/dashboard");
//     } catch (err) {
//       console.error("Redirect login error:", err);
//     }
//   };

//   handleRedirectLogin();
// }, [navigate]);

  /*
  -----------------------------------------
  Google and Apple  Login
  -----------------------------------------
  */

  const loginWithGoogle = async () => {
  try {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(firebase, provider);
  } catch (err) {
    console.error("Google login error:", err);
    setAlert(
      t("alerts.signInFailedTitle"),
      t("alerts.signInFailedDesc"),
      "error"
    );
    setIsLoading(false);
  }
};

const loginWithApple = async () => {
  try {
    setIsLoading(true);
    const provider = new OAuthProvider("apple.com");
    await signInWithRedirect(firebase, provider);
  } catch (err) {
    console.error("Apple login error:", err);
    setAlert(
      t("alerts.signInFailedTitle"),
      t("alerts.signInFailedDesc"),
      "error"
    );
    setIsLoading(false);
  }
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

          const idToken = await firebaseRes.user.getIdToken();

          const res = await fetch(`${SERVER_URL}/users/signin/firebase`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ token: idToken })
          });

          const data = await res.json().catch(() => ({}));
          setErrors(data.errors || {});

          if (!res.ok) {
            throw new Error(data.message);
          }

          navigate("/dashboard");
          return;

        } catch (firebaseErr) {

          const fallbackAllowedCodes = [
            "auth/user-not-found",
            "auth/invalid-credential",
            "auth/invalid-email"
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
        body: JSON.stringify({ username, password })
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
        repeatePassword: t("auth.errors.passwordsDontMatch")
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
        body: JSON.stringify({
          name,
          username,
          email,
          password,
          timezone
        })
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

  /*
  -----------------------------------------
  UI
  -----------------------------------------
  */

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
              {isSigninCopy
                ? t("auth.signInTitle")
                : t("auth.signUpTitle")}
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
              {isSigninCopy
                ? t("auth.noAccount")
                : t("auth.haveAccount")}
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

              <AppleSignIn onClick={loginWithApple} />

            </div>

          </div>

        </div>

      </div>
    </>
  );
}