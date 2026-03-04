import { useEffect, useRef, memo } from "react";
import { TV_SYMBOL_MAP } from "@/lib/constants";

interface Props {
  pair: string;
  className?: string;
}

export const TradingViewWidget = memo(function TradingViewWidget({ pair, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clean previous widget
    containerRef.current.innerHTML = "";

    const tvSymbol = TV_SYMBOL_MAP[pair] || `BINANCE:${pair}USDT`;

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: tvSymbol,
      interval: "1",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      backgroundColor: "rgba(17, 17, 30, 1)",
      gridColor: "rgba(30, 30, 50, 0.3)",
      hide_top_toolbar: false,
      hide_legend: false,
      allow_symbol_change: false,
      save_image: false,
      calendar: false,
      hide_volume: true,
      support_host: "https://www.tradingview.com",
      // Critical settings — do NOT change
      header_widget_dom_node: false,
      symbol_search_request_delay: 1500,
      legend_show_study_arguments: false,
      legend_show_study_values: false,
      withdateranges: false,
      details: false,
      hotlist: false,
      show_popup_button: false,
      popup_width: "1000",
      popup_height: "650",
    });

    const wrapper = document.createElement("div");
    wrapper.className = "tradingview-widget-container__widget";
    wrapper.style.height = "100%";
    wrapper.style.width = "100%";

    containerRef.current.appendChild(wrapper);
    containerRef.current.appendChild(script);
    scriptRef.current = script;

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [pair]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ height: "100%", width: "100%" }}
    />
  );
});
