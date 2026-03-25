import { CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function DailyStreak({ userStreak_current = 0 }) {
  const {t,i18n}= useTranslation();
  return (
    <div className="relative group">
      <div
        className="flex items-center h-[56px] px-2 border-b-2 border-[var(--primary0)]"
        style={{ backgroundColor: "var(--streak-bg)" }}
      >
        <p className="text-foreground m-1 font-bold text-lg">
          {userStreak_current}
        </p>

        <CheckCircle
          className="m-1"
          size={22}
          style={{ color: "var(--primary0)" }}
        />
      </div>

      {/* Tooltip */}
      <span
        className="
        absolute -bottom-7 left-1/2 -translate-x-1/2
        opacity-0 group-hover:opacity-100
        transition-opacity duration-200
        text-xs bg-black text-white px-2 py-1 rounded
        whitespace-nowrap
        pointer-events-none
      "
      >
        {t("profile.currentStreak")}
      </span>
    </div>
  );
}