import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import LoadingScreen from "../ui/components/loadingScreen";
import  IsAuth  from "../middleware/Auth"; // adjust path if needed

export function RequireAuth() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const result = await IsAuth(); // expects [isAuthed, userinfo] OR {isAuthed,...}
        if (!alive) return;

        // support both return styles:
        const isAuthed = Array.isArray(result) ? result[0] : result?.isAuthed;

        setAuthed(Boolean(isAuthed));
      } catch (e) {
        if (!alive) return;
        setAuthed(false);
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <LoadingScreen/>;

  if (!authed) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
