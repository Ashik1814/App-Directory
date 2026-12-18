"use client";

import { useEffect, useRef } from "react";

const AD_KEY = "6965e4b00113ec4fef0877e94c2f6a03";

const buildSrcDoc = (width: number, height: number) => `<!doctype html>
<html>
  <head><meta charset="utf-8" /></head>
  <body style="margin:0">
    <script type="text/javascript">
      atOptions = { key: "${AD_KEY}", format: "iframe", height: ${height}, width: ${width}, params: {} };
    </script>
    <script type="text/javascript" src="https://www.highperformanceformat.com/${AD_KEY}/invoke.js"></script>
  </body>
</html>`;

type AdsterraIframeAdProps = {
  width?: number;
  height?: number;
  className?: string;
};

export function AdsterraIframeAd({ width = 320, height = 50, className = "" }: AdsterraIframeAdProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || frame.dataset.adLoaded === "true") return;
    frame.dataset.adLoaded = "true";
    frame.srcdoc = buildSrcDoc(width, height);
  }, [width, height]);

  return (
    <iframe
      ref={frameRef}
      title="Advertisement"
      width={width}
      height={height}
      sandbox="allow-scripts allow-popups"
      className={`border-0 ${className}`}
    />
  );
}
