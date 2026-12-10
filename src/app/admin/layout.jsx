import { Outlet } from "react-router-dom";
import { AdminAuthProvider } from "@/lib/admin-auth.jsx";

export default function AdminRootLayout() {
  return <AdminAuthProvider><Outlet /></AdminAuthProvider>;
}
