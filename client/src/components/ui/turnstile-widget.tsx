import { useEffect, useRef, useState } from "react";

interface TurnstileRenderOptions {
    sitekey: string;
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
}

interface TurnstileApi {
    render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
    remove: (widgetId: string) => void;
}

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

interface TurnstileWidgetProps {
    siteKey: string;
    resetKey: number;
    onTokenChange: (token: string | null) => void;
}

const scriptId = "cloudflare-turnstile-script";
const scriptSrc = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptPromise: Promise<void> | null = null;

function loadTurnstileScript() {
    if (window.turnstile) {
        return Promise.resolve();
    }

    if (scriptPromise) {
        return scriptPromise;
    }

    scriptPromise = new Promise((resolve, reject) => {
        const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;

        if (existingScript) {
            existingScript.addEventListener("load", () => resolve(), { once: true });
            existingScript.addEventListener("error", () => reject(new Error("Unable to load verification.")), { once: true });
            return;
        }

        const script = document.createElement("script");
        script.id = scriptId;
        script.src = scriptSrc;
        script.async = true;
        script.defer = true;
        script.addEventListener("load", () => resolve(), { once: true });
        script.addEventListener("error", () => reject(new Error("Unable to load verification.")), { once: true });
        document.head.appendChild(script);
    });

    return scriptPromise;
}

export function TurnstileWidget({ siteKey, resetKey, onTokenChange }: TurnstileWidgetProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const widgetIdRef = useRef<string | null>(null);
    const [loadError, setLoadError] = useState(false);

    useEffect(() => {
        let isActive = true;

        onTokenChange(null);
        setLoadError(false);

        loadTurnstileScript()
            .then(() => {
                if (!isActive || !containerRef.current || !window.turnstile) {
                    return;
                }

                if (widgetIdRef.current) {
                    window.turnstile.remove(widgetIdRef.current);
                    widgetIdRef.current = null;
                }

                widgetIdRef.current = window.turnstile.render(containerRef.current, {
                    sitekey: siteKey,
                    callback: (token) => onTokenChange(token),
                    "expired-callback": () => onTokenChange(null),
                    "error-callback": () => onTokenChange(null)
                });
            })
            .catch(() => {
                if (isActive) {
                    setLoadError(true);
                }
            });

        return () => {
            isActive = false;

            if (widgetIdRef.current && window.turnstile) {
                window.turnstile.remove(widgetIdRef.current);
                widgetIdRef.current = null;
            }
        };
    }, [onTokenChange, resetKey, siteKey]);

    return (
        <div className="grid gap-2">
            <div ref={containerRef} />
            {loadError ? (
                <p className="text-sm text-[#8f3c28]">
                    Verification could not load. Please refresh and try again.
                </p>
            ) : null}
        </div>
    );
}
