import { Calendar, CalendarDays, CalendarRange, X, Tags ,Home,HomeIcon,Map, UsersRound} from "lucide-react";
import { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

// import Categories from "./categories";
import { SidebarContext } from "../../contexts/dashboardContexts";

export function Sidebar() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  const navigate = useNavigate();
  const location = useLocation();

  const mainSections = [
    { to: "/dashboard", name: t("sidebar.sections.index"), icon: HomeIcon, end: true },
    { to: "/dashboard/today", name: t("sidebar.sections.todayTasks"), icon: Calendar,  },
    { to: "/dashboard/weekly", name: t("sidebar.sections.weeklyTasks"), icon: CalendarDays },
    { to: "/dashboard/monthly", name: t("sidebar.sections.monthlyTasks"), icon: CalendarRange },
    { to: "/dashboard/evaluation", name: t("sidebar.sections.evaluation"), icon: CalendarRange },
    { to: "/dashboard/categories", name: t("sidebar.sections.categories"), icon: Tags },
    { to: "/dashboard/plans", name: t("sidebar.sections.plans"), icon: Map },
    { to: "/dashboard/teams", name: 'Teams', icon: UsersRound },
  ];

  const { isSidebarOpen, setIsSidebarOpen } = useContext(SidebarContext);

  return (
    <aside
      id="side-bar"
      className={[
        "fixed top-0 h-screen w-64 bg-card border-border z-30",
        "transform transition-transform duration-300",
        isRtl ? "right-0 border-l" : "left-0 border-r",
        isSidebarOpen
          ? "translate-x-0 "
          : isRtl
          ? "translate-x-full opacity-0" // ✅ hidden off-screen to the right, slides in from right
          : "-translate-x-full opacity-0" // ✅ hidden off-screen to the left, slides in from left
      ].join(" ")}
      style={{ zIndex: "3" }}
    >
      <div className="p-6 border-b border-border relative">
        <h2 className="text-lg font-semibold" style={{ maxWidth: "fit-content" }}>
          {t("sidebar.title")}
        </h2>

        <button
          className="p-1 open-close-sideBar-btns rounded-circle transition-colors absolute"
          style={{
            maxWidth: "fit-content",
            top: "20px",
            ...(isRtl ? { left: "10px" } : { right: "10px" })
          }}
          onClick={() => setIsSidebarOpen(false)}
          type="button"
          aria-label={t("sidebar.closeAria")}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 space-y-6">
        <div className="px-3">
          <h3 className="text-sm text-muted-foreground mb-2 px-2">
            {t("sidebar.main")}
          </h3>

          <div className="space-y-1 grid items-center gap-1">
            {mainSections.map((section) => {
              const Icon = section.icon;
              const active = location.pathname === section.to;

              return (
                <button
                  key={section.to}
                  onClick={() => {
                    navigate(section.to);
                    setIsSidebarOpen(false);
                  }}
                  dir={isRtl?"rtl":"ltr"}
                  className={[
                    "w-full flex items-center gap-2 px-3 py-2 rounded-2 transition-colors",
                    active ? "bg-[var(--primary0)] text-[var(--primary0-foreground)]" : "hover:bg-secondary text-foreground",
                    isRtl ? "flex-row " : ""
                  ].join(" ")}
                  aria-label={t("sidebar.goToAria", { name: section.name })}
                >
                  <Icon className="w-5 h-5" />
                  <span>{section.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* <Categories onNavigate={() => setIsSidebarOpen(false)} /> */}
      </div>
    </aside>
  );
}