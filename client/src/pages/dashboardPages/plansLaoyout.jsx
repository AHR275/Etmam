import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Plus, Search, FileText } from "lucide-react";
import { useMemo, useState } from "react";

export default function PlansLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");

  const isPlansIndex = useMemo(() => {
    return location.pathname === "/dashboard/plans";
  }, [location.pathname]);

  return (
    <div className="px-4 md:px-6 py-4 space-y-5">


      <div className="min-w-0">
        <Outlet context={{ plansSearch: search, isPlansIndex }} />
      </div>
    </div>
  );
}