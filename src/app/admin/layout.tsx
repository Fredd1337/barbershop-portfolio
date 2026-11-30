import type { Viewport } from "next";
import type { ReactNode } from "react";
import { urbanTheme } from "../urban-theme";
import "./admin.css";

export const viewport: Viewport = { viewportFit: "cover" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className={`admin-shell ${urbanTheme}`}>{children}</div>;
}
