import type { Viewport } from "next";
import { urbanTheme } from "../urban-theme";
import Link from "next/link";
import type { ReactNode } from "react";
import { PublicHeader } from "../../components/layout/public-header";
import "./public.css";
import { business } from "../../features/public-site/business";

export const viewport: Viewport = { viewportFit: "cover" };

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`site-shell ${urbanTheme}`}>
      <a className="site-skip" href="#site-content">
        Перейти до вмісту
      </a>
      <PublicHeader />
      <div id="site-content" tabIndex={-1}>
        {children}
      </div>
      <footer className="site-footer">
        <div className="site-container site-footer__content">
          <Link href="/" className="site-brand">
            {business.name}
          </Link>
          <a
            href={business.instagram.url}
            aria-label={`Instagram ${business.instagram.handle}`}
          >
            <span className="site-footer__instagram-label">Instagram</span>
            {business.instagram.handle}
          </a>
          <Link href="/#contacts">Контакти</Link>
        </div>
      </footer>
    </div>
  );
}
