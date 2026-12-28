"use client";

import { CartSheet } from "@/components/cart/CartSheet";
import { CartProvider } from "@/components/providers/CartProvider";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import type { Lang } from "@/lib/i18n";

export function AppProviders({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <LanguageProvider initialLang={initialLang}>
        <CartProvider>
          {children}
          <CartSheet />
          <Toaster position="top-center" richColors closeButton />
        </CartProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
