import rateLimit from "express-rate-limit";

function isAuthFlowRequest(req) {
  const path = req.path || req.originalUrl || "";
  return (
    path.startsWith("/users/profile") ||
    path.startsWith("/users/signin/firebase") ||
    path.startsWith("/users/signin") ||
    path.startsWith("/users/signup") ||
    path.startsWith("/users/logout")
  );
}

export const oneMinuteLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // max 10 requests per IP per minute
  skip: (req) => req.method === "OPTIONS" || isAuthFlowRequest(req),
  message: {
    ok: false,
    error: "Too many requests, please try again after 1 minute.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limit for 100 requests per 15 minutes
export const fifteenMinuteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per IP per 15 minutes
  skip: (req) => req.method === "OPTIONS" || isAuthFlowRequest(req),
  message: {
    ok: false,
    error: "Too many requests, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const MutemLimiter = rateLimit({
  windowMs: 30 * 60 * 1000, // 30 minutes
  max: 5, // max 100 requests per IP per 5 minutes
  skip: (req) => req.method === "OPTIONS",
  message: {
    ok: false,
    error: "Too many requests, please try again after 30 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // max 100 requests per IP per 10 minutes
  skip: (req) => req.method === "OPTIONS",
  message: {
    ok: false,
    error: "Too many requests, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});


export  const limiters ={
    oneMinuteLimiter, 
    fifteenMinuteLimiter,
    loginLimiter, 
    MutemLimiter
}
