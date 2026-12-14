"use client";

import { useLanguage } from "@/lib/i18n";

export function AppFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[var(--color-border)] py-6 px-4">
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-md bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <svg
              className="h-3.5 w-3.5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
              />
            </svg>
          </div>
          <span className="text-sm font-semibold text-[var(--color-foreground)]">
            {t("brand_name")}
          </span>
        </div>
        <p className="text-xs text-[var(--color-muted-foreground)] text-center">
          {t("footer_text")}
        </p>
        <p className="text-xs text-[var(--color-muted-foreground)]">
          SDG 5 · SDG 11 · SDG 16
        </p>
      </div>
    </footer>
  );
}
