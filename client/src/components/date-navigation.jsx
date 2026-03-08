import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ✅ safer parse: YYYY-MM-DD -> local Date(y, m-1, d)
function parseISODateOnly(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function normalizeToJSDate(selectedDate) {
  if (!selectedDate) return new Date();
  if (selectedDate instanceof Date) return selectedDate;

  if (typeof selectedDate === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      return parseISODateOnly(selectedDate) ?? new Date();
    }
    const d = new Date(selectedDate);
    return isNaN(d.getTime()) ? new Date() : d;
  }

  const d = new Date(selectedDate);
  return isNaN(d.getTime()) ? new Date() : d;
}

const getDateOffset = (baseDate, offset) => {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offset);
  return {
    year: d.getFullYear(),
    month: d.getMonth(),
    day: d.getDate(),
    dayofWeek: d.getDay(),
  };
};

function computeCount() {
  let copyW = window.innerWidth;
  let count = 0;
  while (copyW > 120 && count < 10) {
    count++;
    copyW -= 100;
  }
  return Math.max(1, count);
}

function buildDates(centerDate) {
  const count = computeCount();
  const centerIndex = Math.floor(count / 2);
  return Array.from({ length: count }, (_, i) => getDateOffset(centerDate, i - centerIndex));
}

export function DateNavigation({ selectedDate, onSelectDate }) {
  const { t } = useTranslation();
  const today = useMemo(() => new Date(), []);
  const [centerDate, setCenterDate] = useState(() => normalizeToJSDate(selectedDate));
  const [DatesState, setDatesState] = useState([]);
  const [SelectedIndex, setSelectedIndex] = useState(0);

  const dateInputRef = useRef(null);

  const openDatePicker = () => {
    const el = dateInputRef.current;
    if (!el) return;

    if (typeof el.showPicker === "function") {
      el.showPicker(); // Chrome / Edge
    } else {
      el.click(); // Safari / Firefox fallback
    }
  };

  // sync with parent
  useEffect(() => {
    const next = normalizeToJSDate(selectedDate);
    if (toDateOnlyISO(next) !== toDateOnlyISO(centerDate)) setCenterDate(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  useEffect(() => {
    const arr = buildDates(centerDate);
    setDatesState(arr);
    setSelectedIndex(Math.floor(arr.length / 2));
  }, [centerDate]);

  useEffect(() => {
    const handleResize = () => {
      const arr = buildDates(centerDate);
      setDatesState(arr);
      setSelectedIndex(Math.floor(arr.length / 2));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [centerDate]);

  const toJSDate = (d) => new Date(d.year, d.month, d.day);

  const setCenterAndNotify = (nextDate) => {
    setCenterDate(nextDate);
    onSelectDate?.(toDateOnlyISO(nextDate));
  };

  const moveCenter = (deltaDays) => {
    const next = new Date(centerDate);
    next.setDate(next.getDate() + deltaDays);
    setCenterAndNotify(next);
  };

  const formatDate = (date, isSelected, isToday) => {
    const ddate = new Date(date.year, date.month, date.day);
    const label = ddate.toLocaleString("en-US", { weekday: "short" });

    return (
      <>
        {isToday && !isSelected && (
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full mx-auto mt-1" />
        )}
        <div className={`text-xs ${isSelected ? "opacity-90" : "text-muted-foreground"}`}>
          <p style={{ fontSize: "20px", marginBottom: "0px" }}>{date.day}</p>
        </div>
        <p style={{ fontSize: "10px", marginBottom: "1px", marginTop: "4px" }}>{label}</p>
      </>
    );
  };

  return (
    <div className="flex flex-row items-center justify-between gap-1 md:gap-3 mb-6 w-full">
      {/* NAV = 75% */}
      <div className="flex items-center gap-1 md:gap-3 w-[70%] md:w-[80%]">
        <button
          onClick={() => moveCenter(-1)}
          className="p-2 hover:bg-secondary rounded-circle transition-colors"
          aria-label={t("dashboard.dateNav.previousDay")}
        >
          {
            localStorage.getItem("lang")==="ar"?
            <ChevronRight className="w-5 h-5" />:
            <ChevronLeft className="w-5 h-5" />

          }
        </button>

        <div className="flex gap-2 flex-1 items-center justify-center">
          {DatesState.map((date, index) => {
            if (!date) return null;

            const isSelected = SelectedIndex === index;

            const isToday =
              today.getFullYear() === date.year &&
              today.getMonth() === date.month &&
              today.getDate() === date.day;

            return (
              <button
                key={index}
                onClick={() => setCenterAndNotify(toJSDate(date))}
                className={`flex-1 px-1 py-3 rounded-circle border transition-all ${
                  isSelected
                    ? isToday
                      ? "bg-green-500 text-[var(--primary0-foreground)] border-green-500 shadow-sm"
                      : "bg-[var(--primary0)] text-[var(--primary0-foreground)] border-primary shadow-sm"
                    : "border-border hover:bg-secondary"
                }`}
                style={{
                  maxWidth: "70px",
                  minWidth: "70px",
                  maxHeight: "70px",
                  minHeight: "70px",
                  paddingTop: "5px",
                }}
                aria-label={t("dashboard.dateNav.selectDay")}
              >
                {formatDate(date, isSelected, isToday)}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => moveCenter(1)}
          className="p-2 hover:bg-secondary rounded-circle transition-colors"
          aria-label={t("dashboard.dateNav.nextDay")}
        >
        {   localStorage.getItem("lang")==="ar"?
          <ChevronLeft className="w-5 h-5" />
          :
          <ChevronRight className="w-5 h-5" />
          }
        </button>
      </div>

      {/* PICKER */}
      <div className="w-fit flex items-center justify-end">
        <input
          ref={dateInputRef}
          type="date"
          value={toDateOnlyISO(centerDate)}
          onChange={(e) => {
            const next = parseISODateOnly(e.target.value);
            if (next) setCenterAndNotify(next);
          }}
          className="sr-only"
        />

        <button
          type="button"
          onClick={openDatePicker}
          className="p-2 border border-border rounded-circle hover:bg-secondary transition-colors"
          aria-label={t("dashboard.dateNav.openCalendar")}
        >
          <Calendar className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}