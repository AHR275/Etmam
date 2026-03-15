import { Calendar } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

function toDateOnlyISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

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

function buildDates(centerDate, total = 21) {
  const center = new Date(centerDate);
  const half = Math.floor(total / 2);

  return Array.from({ length: total }, (_, i) => {
    const d = new Date(center);
    d.setDate(center.getDate() + i - half);
    return {
      year: d.getFullYear(),
      month: d.getMonth(),
      day: d.getDate(),
    };
  });
}

export function DateNavigation({ selectedDate, onSelectDate }) {
  const { t, i18n } = useTranslation();
  const today = useMemo(() => new Date(), []);
  const [centerDate, setCenterDate] = useState(() => normalizeToJSDate(selectedDate));

  const dateInputRef = useRef(null);
  const scrollRef = useRef(null);
  const itemRefs = useRef([]);

  const isRtl = i18n.language === "ar";

  useEffect(() => {
    const next = normalizeToJSDate(selectedDate);
    if (toDateOnlyISO(next) !== toDateOnlyISO(centerDate)) {
      setCenterDate(next);
    }
  }, [selectedDate]);

  const dates = useMemo(() => buildDates(centerDate, 21), [centerDate]);

  const selectedIndex = Math.floor(dates.length / 2);

  useEffect(() => {
    const selectedEl = itemRefs.current[selectedIndex];
    if (selectedEl) {
      selectedEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [selectedIndex, dates]);

  const openDatePicker = () => {
    const el = dateInputRef.current;
    if (!el) return;

    if (typeof el.showPicker === "function") {
      el.showPicker();
    } else {
      el.click();
    }
  };

  const toJSDate = (d) => new Date(d.year, d.month, d.day);

  const setCenterAndNotify = (nextDate) => {
    setCenterDate(nextDate);
    onSelectDate?.(toDateOnlyISO(nextDate));
  };

  const formatDate = (date, isSelected, isToday) => {
    const d = new Date(date.year, date.month, date.day);
    const label = d.toLocaleString(i18n.language === "ar" ? "ar" : "en-US", {
      weekday: "short",
    });

    return (
      <>
        {isToday && !isSelected && (
          <div className="mx-auto mt-1 h-1.5 w-1.5 rounded-full bg-green-500 text-green-500" />
        )}

        <div className={`text-xs ${isSelected ? "opacity-90" : ""}`}>
          <p className="mb-0 text-[20px]">{date.day}</p>
        </div>

        <p className="mt-1 text-[10px]">{label}</p>
      </>
    );
  };

  return (
    <div className="mb-6  flex w-full items-center gap-3">
      <div className="min-w-0 flex-1">
        <div
          ref={scrollRef}
          className="flex gap-2 pb-3 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar"
          dir={isRtl ? "rtl" : "ltr"}
        >
          {dates.map((date, index) => {
            const isSelected = selectedIndex === index;
            const isToday =
              today.getFullYear() === date.year &&
              today.getMonth() === date.month &&
              today.getDate() === date.day;

            return (
              <button
                key={`${date.year}-${date.month}-${date.day}`}
                ref={(el) => (itemRefs.current[index] = el)}
                onClick={() => setCenterAndNotify(toJSDate(date))}
                className={`snap-center shrink-0 rounded-circle border transition-all duration-200 ${
                  isSelected
                    ? isToday
                      ? "border-green-500 bg-green-500 text-[var(--primary0-foreground)] shadow-sm"
                      : "border-primary bg-[var(--primary0)] text-[var(--primary0-foreground)] shadow-sm"
                    : "border-border bg-muted-foreground text-white hover:bg-secondary"
                }
                  ${isToday && !isSelected?"text-green-500":''}                
                `}
                style={{
                  width: "70px",
                  height: "70px",
                  paddingTop: "5px",
                }}
                aria-label={t("dashboard.dateNav.selectDay")}
              >
                {formatDate(date, isSelected, isToday)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex w-fit items-center justify-end">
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
          className="rounded-circle border border-border p-2 transition-colors hover:bg-secondary"
          aria-label={t("dashboard.dateNav.openCalendar")}
        >
          <Calendar className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}