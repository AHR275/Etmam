import { SERVER_URL } from "./config";

export default async function IsAuth() {
  try {
    const res = await fetch(`${SERVER_URL}/users/profile`, {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      return [false, null];
    }

    if (!res.ok) {
      return [false, null];
    }

    const data = await res.json();

    return [true, data.user];
  } catch (err) {
    console.error("error A:", err.message);
    return [false, null];
  }
}