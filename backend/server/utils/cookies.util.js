export function getCookieOptions() {
  const useCrossSiteCookie = isProd || isHttpsApi;

  return {
    httpOnly: true,
    secure: useCrossSiteCookie,
    sameSite: useCrossSiteCookie ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}