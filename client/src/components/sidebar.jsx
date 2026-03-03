import { Calendar, CalendarDays, CalendarRange, X , Tags} from "lucide-react";
import { useContext } from "react";
import { NavLink ,useNavigate ,useLocation} from "react-router-dom";
import Categories from "./categories";
import { SidebarContext } from "../pages/dashboard";

const mainSections = [
  { to: "/dashboard", name: "Today Tasks", icon: Calendar, end: true },
  { to: "/dashboard/weekly", name: "Weekly Tasks", icon: CalendarDays },
  { to: "/dashboard/monthly", name: "Monthly Tasks", icon: CalendarRange },
  { to: "/dashboard/evaluation", name: "Evaluation", icon: CalendarRange },
  { to: "/dashboard/categories", name: "Categories", icon: Tags  },
  // ❌ undone removed
];
export function Sidebar() {
  const navigate = useNavigate();
  const location= useLocation();

  const { isSidebarOpen, setIsSidebarOpen } = useContext(SidebarContext);

  const linkBase =
    "w-full flex items-center gap-2 px-3 py-2 rounded-2 transition-colors";

  return (
    <aside
      id="side-bar"
      className={`fixed top-0 left-0 h-screen w-64 bg-card border-r border-border z-30
        transform transition-transform duration-300
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      style={{ zIndex: "3" }}
    >
      <div className="p-6 border-b border-border relative">
        <h2 className="text-lg font-semibold" style={{ maxWidth: "fit-content" }}>
          Sections
        </h2>

        <button
          className="p-1 open-close-sideBar-btns rounded-circle transition-colors absolute"
          style={{ maxWidth: "fit-content", top: "20px", right: "10px" }}
          onClick={() => setIsSidebarOpen(false)}
          type="button"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 space-y-6">
        {/* Main Sections */}
        <div className="px-3">
          <h3 className="text-sm text-muted-foreground mb-2 px-2">Main</h3>

          <div className="space-y-1 grid items-center gap-1">
            {mainSections.map((section) => {
              const Icon = section.icon;

              return (
                <button
                  key={section.to}
        
                  onClick={() => {navigate(section.to) ;setIsSidebarOpen(false)}} // close after navigate (optional)
                     className={`w-full flex items-center gap-2 px-3 py-2 rounded-2 transition-colors ${ location.pathname===section.to
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-secondary text-foreground'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{section.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Categories */}
        {/* You can keep your Categories component, but it also must use NavLink inside */}
        <Categories onNavigate={() => setIsSidebarOpen(false)} />
      </div>
    </aside>
  );
}