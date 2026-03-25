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
import TodayTasks from "../pages/dashboardPages/todayTasksPage";
import EvaluationTracker from "../pages/dashboardPages/evaluationTrackerPage";
import WeeklyTasks from "../pages/dashboardPages/weeklyTasksPage";
import MonthlyTasks from "../pages/dashboardPages/monthlyTasksPage";
import CategoryTasks from "../pages/dashboardPages/categoryTasksPage";
import CategoriesTasks from "../pages/dashboardPages/CategoriesTasksPage"; 
import Index from "../pages/dashboardPages";

// plans layout 
import PlansPage from "../pages/dashboardPages/plansPages";
// import NewPlanPage from "../pages/dashboardPages/plansPages/newPlan";
import PlansLayout from "../pages/dashboardPages/plansLaoyout";
import NewPlanPage from "../pages/dashboardPages/plansPages/newPlanPage";
import PlanDetailsPage from "../pages/dashboardPages/plansPages/planDetailPage";
import PlanWhiteboardPage from "../pages/dashboardPages/plansPages/plan-whiteboard";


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
          <Route index element={<Index />} />
          <Route path="today" element={<TodayTasks />} />
          <Route path="evaluation" element={<EvaluationTracker />} />
          <Route path="weekly" element={<WeeklyTasks />} />
          <Route path="monthly" element={<MonthlyTasks />} />
          <Route path="category" element={<CategoryTasks />} /> 
          <Route path="categories" element={<CategoriesTasks />} /> 


          <Route path="plans" element={<PlansLayout />} >
            <Route index element={<PlansPage/>}/>
            <Route path="new" element={<NewPlanPage/>}/>
            <Route path=":planId" element={<PlanDetailsPage />} />
          
          </Route> 

          {
          /* 
          <Route path="/undone" element={<UndonePage />} />
          */}
        </Route>
        <Route path="/plans/:planId/whiteboard" element={<PlanWhiteboardPage/>}/>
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
