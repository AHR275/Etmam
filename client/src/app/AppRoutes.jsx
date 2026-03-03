import { Routes, Route } from "react-router-dom";
import { RequireAuth } from "./RequireAuth";
// import { RequireAuth } from "./RequireAuth";
// import IsAuth from "./js/Auth";

import Home from "../pages/home";
import Login from "../pages/login";
import Dashboard from "../pages/dashboard";
// import Admin from "../pages/admin";
import NotFound from "../pages/notfound";
import Forbidden from "../pages/forbidden";
import Profile from "../pages/profile";

// dashborad pages 
import TodayTasks from "../pages/pages/todayTasksPage";
import EvaluationTracker from "../pages/pages/evaluationTrackerPage";
import WeeklyTasks from "../pages/pages/weeklyTasksPage";
import MonthlyTasks from "../pages/pages/monthlyTasksPage";
import CategoryTasks from "../pages/pages/categoryTasksPage";
import CategoriesTasks from "../pages/pages/CategoriesTasksPage"; 
export default function AppRoutes() {
  return (
    <Routes>
      {/* public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/403" element={<Forbidden />} />

      {/* protected: any logged-in user */}
      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<Dashboard />} >
          <Route index element={<TodayTasks />} />
          <Route path="/dashboard/evaluation" element={<EvaluationTracker />} />
          <Route path="/dashboard/weekly" element={<WeeklyTasks />} />
          <Route path="/dashboard/monthly" element={<MonthlyTasks />} />
          <Route path="/dashboard/category/:id" element={<CategoryTasks />} /> 
          <Route path="/dashboard/categories" element={<CategoriesTasks />} /> 
          {
          /* 
          <Route path="/undone" element={<UndonePage />} />
          */}
        </Route>
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* protected: only admin */}
      {/* <Route element={<RequireAuth allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<Admin />} />
      </Route> */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
