import { useState, useEffect, useRef } from "react";
// import uploadAvatar from "../js/uploadAvatar";
// import uploadAvatar from "../app/js/uploadAvatar"
// import { SERVER_URL } from "../../middleware/config";
import { useTranslation } from "react-i18next";

export default function SignUp({ setIsLoading, onSubmit, errors }) {
  const { t } = useTranslation();

  // if(!isOpen)return null;
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatePassword, setRepeatePassword] = useState("");

  return (
    <>
      {/* sign up dialog  */}
      <form
        className="flex flex-column gap-2 mb-[10px]"
        onSubmit={(e) => onSubmit(e, name, username, email, password, repeatePassword)}
      >
        <div className="flex flex-column gap-4">
          <div>
            <label htmlFor="name">{t("auth.fields.name")}</label>
            <input
              required
              type="text"
              name="name"
              placeholder={t("auth.placeholders.name")}
              value={name}
              onChange={(e) => {
                setName(e.currentTarget.value);
              }}
              className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
              // onInputCapture={isValid}
            />
            {errors.name ? <p style={{ color: "red", fontSize: "12px" }}>{errors.name}</p> : null}
          </div>

          <div>
            <label htmlFor="username">{t("auth.fields.username")}</label>
            <input
              required
              type="username"
              name="username"
              placeholder={t("auth.placeholders.username")}
              value={username}
              onChange={(e) => {
                setUsername(e.currentTarget.value);
              }}
              className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.username ? <p style={{ color: "red", fontSize: "12px" }}>{errors.username}</p> : null}
          </div>

          <div>
            <label htmlFor="email">{t("auth.fields.email")}</label>
            <input
              required
              type="email"
              name="email"
              placeholder={t("auth.placeholders.email")}
              value={email}
              onChange={(e) => {
                setEmail(e.currentTarget.value);
              }}
              className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.email ? <p style={{ color: "red", fontSize: "12px" }}>{errors.email}</p> : null}
          </div>

          <div>
            <label htmlFor="password">{t("auth.fields.password")}</label>
            <input
              required
              type="password"
              name="password"
              placeholder={t("auth.placeholders.password")}
              value={password}
              onChange={(e) => {
                setPassword(e.currentTarget.value);
              }}
              className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.password ? <p style={{ color: "red", fontSize: "12px" }}>{errors.password}</p> : null}
          </div>

          <div>
            <label htmlFor="password">{t("auth.fields.repeatPassword")}</label>
            <input
              required
              type="password"
              name="password"
              placeholder={t("auth.placeholders.repeatPassword")}
              value={repeatePassword}
              onChange={(e) => {
                setRepeatePassword(e.currentTarget.value);
              }}
              className="w-full px-4 py-2 bg-input-background border border-border rounded-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.repeatePassword ? <p style={{ color: "red", fontSize: "12px" }}>{errors.password}</p> : null}
          </div>
        </div>

        <button
          type="submit"
          className="flex  items-center  justify-center gap-2 px-4 py-2 bg-[var(--primary0)] text-[var(--primary0-foreground)] rounded-2 hover:opacity-90 transition-opacity
            "
        >
          {t("auth.signUpButton")}
        </button>
      </form>
    </>
  );
}