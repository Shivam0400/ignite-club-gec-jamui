"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "ignite-pwa-banner-dismissed-until";
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;

let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedInstalled = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((cb) => cb());
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function detectIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isWebkit = /WebKit/i.test(ua);
  const isCriOS = /CriOS|FxiOS|EdgiOS/i.test(ua);
  return isIos && isWebkit && !isCriOS;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    sharedDeferredPrompt
  );
  const [installed, setInstalled] = useState<boolean>(sharedInstalled);
  const [isIosSafari, setIsIosSafari] = useState(false);

  useEffect(() => {
    setInstalled(isStandaloneMode() || sharedInstalled);
    setIsIosSafari(detectIosSafari());

    const sync = () => {
      setDeferredPrompt(sharedDeferredPrompt);
      setInstalled(isStandaloneMode() || sharedInstalled);
    };
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const promptInstall = async (): Promise<"accepted" | "dismissed" | "ios" | "unavailable"> => {
    if (sharedDeferredPrompt) {
      await sharedDeferredPrompt.prompt();
      const choice = await sharedDeferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        sharedDeferredPrompt = null;
        sharedInstalled = true;
        (window as Window & { __igniteDeferredPrompt?: BeforeInstallPromptEvent }).__igniteDeferredPrompt = undefined;
        notifyListeners();
      }
      return choice.outcome;
    }
    if (detectIosSafari()) return "ios";
    return "unavailable";
  };

  return {
    canInstall: !installed && Boolean(deferredPrompt),
    isIosSafari: !installed && isIosSafari,
    installed,
    promptInstall,
  };
}

export function InstallAppButton({
  className,
  label = "Install App",
}: {
  className?: string;
  label?: string;
}) {
  const { canInstall, isIosSafari, promptInstall } = usePwaInstall();
  const [showIosTip, setShowIosTip] = useState(false);

  if (!canInstall && !isIosSafari) return null;

  const handleClick = async () => {
    const res = await promptInstall();
    if (res === "ios") {
      setShowIosTip((prev) => !prev);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#06B6D4]/45 bg-[#06B6D4]/12 px-3 py-1.5 text-xs font-semibold text-[#22D3EE] transition hover:bg-[#06B6D4]/20",
          className
        )}
      >
        <Download className="h-3.5 w-3.5" />
        {label}
      </button>

      {showIosTip && (
        <div className="absolute right-0 top-full z-[90] mt-2 w-64 rounded-xl border border-[#22D3EE]/35 bg-[var(--bg-card)] p-3 text-xs text-[var(--text-primary)] shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-[#22D3EE]">Install on iPhone / iPad</p>
            <button
              type="button"
              onClick={() => setShowIosTip(false)}
              aria-label="Close instructions"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
            Tap the <Share className="inline h-3.5 w-3.5 text-[#22D3EE]" /> <strong>Share</strong>{" "}
            button in Safari, then choose <strong>Add to Home Screen</strong>.
          </p>
        </div>
      )}
    </div>
  );
}

export function PwaInstallPrompt() {
  const { canInstall, isIosSafari, installed, promptInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }

    const win = window as Window & { __igniteDeferredPrompt?: BeforeInstallPromptEvent };
    if (win.__igniteDeferredPrompt && !sharedDeferredPrompt) {
      sharedDeferredPrompt = win.__igniteDeferredPrompt;
      notifyListeners();
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      win.__igniteDeferredPrompt = e as BeforeInstallPromptEvent;
      sharedDeferredPrompt = e as BeforeInstallPromptEvent;
      notifyListeners();
    };

    const onAppInstalled = () => {
      win.__igniteDeferredPrompt = undefined;
      sharedDeferredPrompt = null;
      sharedInstalled = true;
      notifyListeners();
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || "0");
      setDismissed(Date.now() < until);
    } catch {
      setDismissed(false);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const dismissBanner = () => {
    setDismissed(true);
    setShowIosGuide(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_MS));
    } catch {}
  };

  const visible = !installed && !dismissed && (canInstall || isIosSafari);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.22 }}
          className="fixed bottom-4 left-4 right-4 z-[85] mx-auto max-w-md sm:left-4 sm:right-auto"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#22D3EE]/35 bg-[var(--bg-card)]/96 p-4 shadow-2xl backdrop-blur-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#06B6D4] via-[#A855F7] to-[#EC4899]"
            />
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#22D3EE]/40 bg-[#050814]">
                <img
                  src="/icon.png"
                  alt="IGNITE App"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-heading text-sm font-bold text-[var(--text-primary)]">
                      Install IGNITE App
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      Quick access to events, roadmaps &amp; passes right from your home screen.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={dismissBanner}
                    aria-label="Dismiss install prompt"
                    className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {showIosGuide && isIosSafari ? (
                  <p className="mt-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    Tap <Share className="inline h-3.5 w-3.5 text-[#22D3EE]" />{" "}
                    <strong>Share</strong> at the bottom of Safari, then select{" "}
                    <strong>Add to Home Screen</strong>.
                  </p>
                ) : (
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await promptInstall();
                        if (res === "ios") setShowIosGuide(true);
                      }}
                      className="btn-ignite-primary px-4 py-1.5 text-xs"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      Install Now
                    </button>
                    <button
                      type="button"
                      onClick={dismissBanner}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Not now
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
