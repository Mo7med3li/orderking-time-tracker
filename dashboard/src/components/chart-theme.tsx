import * as React from "react";

export const SERIES_TOKENS = [
  "--chart-series-1",
  "--chart-series-2",
  "--chart-series-3",
  "--chart-series-4",
  "--chart-series-5",
  "--chart-series-6",
] as const;

export interface ChartTheme {
  series: string[];
  grid: string;
  axis: string;
  label: string;
  positive: string;
  negative: string;
  reference: string;
  surface: string;
  text: string;
}

const FALLBACK: ChartTheme = {
  series: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300"],
  grid: "#e2e8f0",
  axis: "#cbd5e1",
  label: "#64748b",
  positive: "#15803d",
  negative: "#dc2626",
  reference: "#94a3b8",
  surface: "#ffffff",
  text: "#0f172a",
};

function readTheme(): ChartTheme {
  if (typeof window === "undefined") return FALLBACK;
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback;

  return {
    series: SERIES_TOKENS.map((token, index) =>
      read(token, FALLBACK.series[index] ?? FALLBACK.series[0]),
    ),
    grid: read("--chart-grid", FALLBACK.grid),
    axis: read("--chart-axis", FALLBACK.axis),
    label: read("--chart-label", FALLBACK.label),
    positive: read("--chart-positive", FALLBACK.positive),
    negative: read("--chart-negative", FALLBACK.negative),
    reference: read("--chart-reference", FALLBACK.reference),
    surface: read("--card", FALLBACK.surface),
    text: read("--foreground", FALLBACK.text),
  };
}

export function useChartTheme(): ChartTheme {
  const [theme, setTheme] = React.useState<ChartTheme>(FALLBACK);

  React.useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}
