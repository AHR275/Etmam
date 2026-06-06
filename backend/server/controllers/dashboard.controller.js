import { getDashboardBootstrapData } from "../services/dashboard.service.js";

function handleDashboardError(res, error) {
  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error("GET DASHBOARD BOOTSTRAP ERROR:", error);
  }

  return res.status(statusCode).json({
    ok: false,
    error:
      statusCode >= 500
        ? "Failed to load dashboard data"
        : error.message,
    detail: statusCode >= 500 ? error.message : undefined,
    code: error.code,
  });
}

export async function getDashboardBootstrap(req, res) {
  try {
    const userId = req.user?.userId;
    const { from, to } = req.query;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    const dashboardData = await getDashboardBootstrapData({
      userId,
      from,
      to,
    });

    // console.log("notfiacngs again : ", dashboardData.notifications);

    return res.json({
      ok: true,
      ...dashboardData,
    });
  } catch (error) {
    return handleDashboardError(res, error);
  }
}