import { ScrollView, View } from "react-native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { Text } from "./Text";

// Grouped bar chart mirroring the web dashboard's recharts chart: one group of
// impressions/reach/likes/comments bars per day, using the shared PIE_COLORS
// palette. Scrolls horizontally so bars stay legible on a phone.
const KEYS = ["impressions", "reach", "likes", "comments"] as const;
const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export function AnalyticsBarChart({
  rows,
}: {
  rows: { date: string; metrics: Record<string, number> }[];
}) {
  const max = Math.max(
    1,
    ...rows.flatMap((r) => KEYS.map((k) => r.metrics[k] ?? 0)),
  );
  const groupWidth = 52;
  const barWidth = 9;
  const gap = 3;
  const height = 200;
  const topPad = 8;
  const bottomPad = 22;
  const plotH = height - topPad - bottomPad;
  const width = Math.max(rows.length * groupWidth, 1);
  const groupInner = KEYS.length * barWidth + (KEYS.length - 1) * gap;
  const labelEvery = Math.max(1, Math.ceil(rows.length / 6));

  return (
    <View className="rounded-2xl border border-line bg-surface p-4 dark:border-line-dark dark:bg-surface-dark">
      <View className="mb-3 flex-row flex-wrap gap-x-4 gap-y-1">
        {KEYS.map((k, i) => (
          <View key={k} className="flex-row items-center gap-1.5">
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: COLORS[i] }} />
            <Text variant="micro" className="capitalize">
              {k}
            </Text>
          </View>
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg width={width} height={height}>
          <Line x1={0} y1={topPad + plotH} x2={width} y2={topPad + plotH} stroke="#cbd5e1" strokeWidth={1} />
          {rows.map((row, ri) => {
            const gx = ri * groupWidth + (groupWidth - groupInner) / 2;
            return KEYS.map((k, ki) => {
              const v = row.metrics[k] ?? 0;
              const h = (v / max) * plotH;
              return (
                <Rect
                  key={`${row.date}-${k}`}
                  x={gx + ki * (barWidth + gap)}
                  y={topPad + plotH - h}
                  width={barWidth}
                  height={h}
                  rx={2}
                  fill={COLORS[ki]}
                />
              );
            });
          })}
          {rows.map((row, ri) =>
            ri % labelEvery === 0 ? (
              <SvgText
                key={`label-${row.date}`}
                x={ri * groupWidth + groupWidth / 2}
                y={height - 6}
                fontSize={9}
                fill="#94a3b8"
                textAnchor="middle"
              >
                {row.date.slice(5)}
              </SvgText>
            ) : null,
          )}
        </Svg>
      </ScrollView>
    </View>
  );
}
