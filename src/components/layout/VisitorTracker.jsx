import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { notifyVisit } from "../../lib/visitor";

export default function VisitorTracker() {
  const location = useLocation();

  useEffect(() => {
    notifyVisit(location.pathname);
  }, [location.pathname]);

  return null;
}
