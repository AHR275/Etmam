import {
  getDailyEvaluationByUser,
  getCategoryEvaluationByUser,
} from "../services/evaluations.service.js";

export async function getDailyEvaluation(req, res) {
  try {
    const userId = req.user?.userId;
    const { from, to } = req.query;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    if (!from || !to) {
      return res.status(400).json({
        ok: false,
        error: "from and to are required",
      });
    }

    const dailyEvaluation = await getDailyEvaluationByUser({
      userId,
      from,
      to,
    });

    return res.json(dailyEvaluation);
  } catch (error) {
    console.error("GET DAILY EVALUATION ERROR:", error);

    return res.status(500).json({
      ok: false,
      error: "Server error",
    });
  }
}

export async function getCategoryEvaluation(req, res) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        ok: false,
        error: "Unauthorized",
      });
    }

    const categoryEvaluation = await getCategoryEvaluationByUser(userId);

    return res.json(categoryEvaluation);
  } catch (error) {
    console.error("GET CATEGORY EVALUATION ERROR:", error);

    return res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
}

