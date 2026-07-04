"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { href: "/products", label: "Products" },
  { href: "/journal", label: "Journal" },
  { href: "/live", label: "Live" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");

  useEffect(() => {
    const stored = localStorage.getItem("enishi-theme") as
      | "light"
      | "dark"
      | null;
    if (stored) {
      setTheme(stored);
      document.documentElement.setAttribute("data-theme", stored);
    }
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("enishi-theme", next);
  }

  const isDark = theme === "dark";

  return (
    <>
      <a href="#main-content" className="skip-link">
        メインコンテンツへスキップ
      </a>

      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: "var(--z-sticky)",
          height: "var(--header-height)",
          backgroundColor: "var(--color-surface-overlay)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--color-border-subtle)",
          transition: "background-color var(--motion-normal) var(--ease-default)",
        }}
        role="banner"
      >
        <div
          className="container"
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <Link href="/" aria-label="ENISHI-LAB ホームへ" style={{ display: "flex", alignItems: "center" }}>
            <Image
              src="/logo.png"
              alt="ENISHI-LAB"
              height={793}
              width={1983}
              style={{ height: "auto", width: "auto", maxHeight: 32, objectFit: "contain" }}
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="グローバルナビゲーション"
            style={{ display: "flex", alignItems: "center", gap: "var(--space-8)" }}
            className="desktop-nav"
          >
            <ul
              style={{
                display: "flex",
                gap: "var(--space-6)",
                listStyle: "none",
              }}
            >
              {NAV_ITEMS.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      style={{
                        fontSize: "var(--font-size-sm)",
                        fontWeight: isActive
                          ? "var(--font-weight-semibold)"
                          : "var(--font-weight-normal)",
                        color: isActive
                          ? "var(--color-interactive)"
                          : "var(--color-text-secondary)",
                        transition: "color var(--motion-fast) var(--ease-default)",
                        position: "relative",
                        paddingBottom: "2px",
                      }}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.label}
                      {isActive && (
                        <span
                          style={{
                            position: "absolute",
                            bottom: "-4px",
                            left: 0,
                            right: 0,
                            height: "2px",
                            backgroundColor: "var(--color-interactive)",
                            borderRadius: "var(--radius-full)",
                          }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label={isDark ? "ライトモードに切り替え" : "ダークモードに切り替え"}
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--radius-full)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "var(--color-surface-elevated)",
                border: "1px solid var(--color-border-subtle)",
                cursor: "pointer",
                fontSize: "18px",
                transition: "background-color var(--motion-fast) var(--ease-default)",
              }}
            >
              {isDark ? "☀️" : "🌙"}
            </button>
          </nav>

          {/* Mobile: hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"}
            aria-expanded={menuOpen}
            className="mobile-menu-btn"
            style={{
              display: "none",
              flexDirection: "column",
              gap: "5px",
              padding: "var(--space-2)",
              cursor: "pointer",
            }}
          >
            <span
              style={{
                display: "block",
                width: "22px",
                height: "2px",
                backgroundColor: "var(--color-text-primary)",
                borderRadius: "var(--radius-full)",
                transition: `transform var(--motion-fast) var(--ease-default), opacity var(--motion-fast)`,
                transform: menuOpen ? "translateY(7px) rotate(45deg)" : "none",
              }}
            />
            <span
              style={{
                display: "block",
                width: "22px",
                height: "2px",
                backgroundColor: "var(--color-text-primary)",
                borderRadius: "var(--radius-full)",
                opacity: menuOpen ? 0 : 1,
                transition: "opacity var(--motion-fast)",
              }}
            />
            <span
              style={{
                display: "block",
                width: "22px",
                height: "2px",
                backgroundColor: "var(--color-text-primary)",
                borderRadius: "var(--radius-full)",
                transition: `transform var(--motion-fast) var(--ease-default)`,
                transform: menuOpen ? "translateY(-7px) rotate(-45deg)" : "none",
              }}
            />
          </button>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div
          style={{
            position: "fixed",
            inset: "var(--header-height) 0 0 0",
            backgroundColor: "var(--color-surface-overlay)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            zIndex: "var(--z-overlay)",
            padding: "var(--space-8) var(--container-padding)",
          }}
          role="dialog"
          aria-label="ナビゲーションメニュー"
        >
          <nav aria-label="モバイルナビゲーション">
            <ul style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
              {NAV_ITEMS.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      style={{
                        display: "block",
                        padding: "var(--space-4)",
                        fontSize: "var(--font-size-xl)",
                        fontWeight: "var(--font-weight-medium)",
                        color: isActive
                          ? "var(--color-interactive)"
                          : "var(--color-text-primary)",
                        borderRadius: "var(--radius-md)",
                        backgroundColor: isActive
                          ? "var(--color-interactive-subtle)"
                          : "transparent",
                        transition: "background-color var(--motion-fast) var(--ease-default)",
                      }}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div style={{ marginTop: "var(--space-8)" }}>
              <button
                onClick={toggleTheme}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-3)",
                  padding: "var(--space-4)",
                  fontSize: "var(--font-size-base)",
                  color: "var(--color-text-secondary)",
                  cursor: "pointer",
                }}
              >
                <span>{isDark ? "☀️" : "🌙"}</span>
                <span>{isDark ? "ライトモード" : "ダークモード"}</span>
              </button>
            </div>
          </nav>
        </div>
      )}

    </>
  );
}
