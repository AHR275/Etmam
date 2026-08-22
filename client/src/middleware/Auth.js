import { SERVER_URL } from "./config";
import { getCache, setCache, deleteCache } from "./cache";

const AUTH_CACHE_KEY = "auth:profile";
let authRequestPromise = null;

export default async function IsAuth({ force = false } = {}) {
  try {
    // Check if the cached data is available and valid
    if (!force) {
      const cached = getCache(AUTH_CACHE_KEY);
      if (cached) return cached;

      // If there is an ongoing request, return that promise instead of initiating a new request
      if (authRequestPromise) {
        return await authRequestPromise;
      }
    }

    // Start a new profile request and cache the result
    authRequestPromise = fetch(`${SERVER_URL}/users/profile`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) {
          deleteCache(AUTH_CACHE_KEY); // Clear the cache if the request fails
          return [false, null];
        }

        const user = await res.json();
        const result = [true, user];
        // console.log("result : " , result );

        // Cache the profile data for 60 seconds
        setCache(AUTH_CACHE_KEY, result, 60_000);
        // console.log("user data : ", user )

        return result;
      })
      .catch((error) => {
        console.error("IsAuth error:", error);
        deleteCache(AUTH_CACHE_KEY); // Clear cache on error
        return [false, null];
      })
      .finally(() => {
        authRequestPromise = null; // Reset the in-flight request promise once the request is complete
      });

    return await authRequestPromise;
  } catch (error) {
    console.error("IsAuth error:", error);
    deleteCache(AUTH_CACHE_KEY); // Clear cache on error
    authRequestPromise = null;
    return [false, null];
  }
}