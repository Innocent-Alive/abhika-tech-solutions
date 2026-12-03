import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyHead } from "../seo/applyHead";

export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    applyHead(pathname);
  }, [pathname]);
  return null;
}
