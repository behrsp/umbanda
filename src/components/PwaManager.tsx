"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, PlusSquare, X, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

/**
 * Registra o Service Worker automaticamente ao carregar o aplicativo.
 * Requisito essencial para que navegadores Android/Desktop permitam instalar o PWA.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    const registerSw = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
      } catch (err) {
        console.error("Falha ao registrar o Service Worker do PWA:", err);
      }
    };

    if (document.readyState === "complete") {
      registerSw();
    } else {
      window.addEventListener("load", registerSw, { once: true });
    }
  }, []);

  return null;
}

/**
 * Botão opcional no topo para instalar o app com 1 toque no Android/Desktop
 * ou exibir instruções rápidas no iOS (Safari).
 * Fica oculto automaticamente quando o app já está instalado.
 */
export function InstallPwaButton() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(true);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkStandalone = () => {
      const mediaStandalone = window.matchMedia(
        "(display-mode: standalone)"
      ).matches;
      const iosStandalone =
        "standalone" in window.navigator &&
        Boolean(
          (window.navigator as Navigator & { standalone?: boolean }).standalone
        );
      return mediaStandalone || iosStandalone;
    };

    if (checkStandalone()) {
      setIsInstalled(true);
      return;
    }

    setIsInstalled(false);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIsIos(iosDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowIosGuide(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isInstalled) return null;
  if (!deferredPrompt && !isIos) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }

    if (isIos) {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#16161d] hover:bg-zinc-800 border border-red-800/50 hover:border-red-500/70 text-red-300 hover:text-white text-xs sm:text-sm font-semibold transition shrink-0 cursor-pointer"
        title="Instalar aplicativo no celular ou computador"
      >
        <Download className="w-4 h-4 text-red-500" />
        <span className="hidden sm:inline">Instalar App</span>
        <span className="sm:hidden">Instalar</span>
      </button>

      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className="w-full max-w-md bg-[#121218] border border-red-900/60 rounded-2xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Instalar no iPhone / iPad
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Adicione à Tela de Início para usar como aplicativo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-zinc-200">
              <li className="flex items-start gap-3 bg-[#181820] border border-zinc-800 rounded-xl p-3">
                <span className="w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  Toque no botão{" "}
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    Compartilhar <Share className="w-3.5 h-3.5 text-red-400" />
                  </span>{" "}
                  na barra do navegador Safari.
                </div>
              </li>
              <li className="flex items-start gap-3 bg-[#181820] border border-zinc-800 rounded-xl p-3">
                <span className="w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  Role para baixo e toque em{" "}
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    Adicionar à Tela de Início{" "}
                    <PlusSquare className="w-3.5 h-3.5 text-red-400" />
                  </span>
                  , depois confirme em <strong>Adicionar</strong>.
                </div>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}

