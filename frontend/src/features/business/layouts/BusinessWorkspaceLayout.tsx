import { Outlet } from "react-router-dom";
import { HomeNavbar } from "@/features/home/components/HomeNavbar";

export default function BusinessWorkspaceLayout() {
  return <div className="min-h-screen bg-snow text-midnight"><HomeNavbar /><Outlet /></div>;
}
