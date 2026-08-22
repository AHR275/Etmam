import ENV from "../../shared/config.js";
export function getCookieOptions() {
  
const isProd = ENV.NODE_ENV === "production";
const isHttpsApi = ENV.VITE_API_URL?.startsWith("https://");
  const useCrossSiteCookie = isProd || isHttpsApi;

  return {
    httpOnly: true,
    secure: useCrossSiteCookie,
    sameSite: useCrossSiteCookie ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}