import { useEffect, useRef, useCallback } from 'preact/hooks';

interface WidgetHostProps {
  widgetId?: string;
  dataSrc?: string;
  theme: string;
  baseUrl: string;
}

declare global {
  interface Window {
    OpenEmbedUI?: {
      mount: (
        el: HTMLElement,
        options: { widgetId?: string; dataSrc?: string; theme?: string; baseUrl?: string },
      ) => void;
      unmount: (el: HTMLElement) => void;
    };
  }
}

export function WidgetHost({ widgetId, dataSrc, theme, baseUrl }: WidgetHostProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);

  const mountWidget = useCallback(() => {
    if (!containerRef.current || !window.OpenEmbedUI?.mount) return;
    if (!widgetId && !dataSrc) return;

    // Remove previous host
    if (hostRef.current) {
      try { window.OpenEmbedUI.unmount(hostRef.current); } catch {}
      hostRef.current.remove();
      hostRef.current = null;
    }

    const host = document.createElement('div');
    containerRef.current.appendChild(host);
    hostRef.current = host;

    window.OpenEmbedUI.mount(host, {
      ...(widgetId ? { widgetId } : {}),
      ...(dataSrc ? { dataSrc } : {}),
      theme,
      baseUrl,
    });
  }, [widgetId, dataSrc, theme, baseUrl]);

  // Load widget.js and mount
  useEffect(() => {
    const scriptId = 'oe-widget-script';
    const existing = document.getElementById(scriptId);

    if (existing) {
      mountWidget();
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `${baseUrl}/widget.js`;
    script.async = true;
    script.onload = mountWidget;
    document.head.appendChild(script);

    return () => {
      if (hostRef.current) {
        try { window.OpenEmbedUI?.unmount(hostRef.current); } catch {}
        hostRef.current.remove();
        hostRef.current = null;
      }
    };
  }, [mountWidget, baseUrl]);

  // Theme changes via postMessage
  useEffect(() => {
    window.postMessage({ type: 'oe-theme', theme }, '*');
  }, [theme]);

  return <div ref={containerRef} />;
}
