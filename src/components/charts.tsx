import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SText } from 'react-native-svg';
import { fonts, radius, space, type as T, useTheme } from '@/theme';

export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
      {items.map((i) => (
        <View key={i.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 14, height: i.dashed ? 2 : 10, borderRadius: 3, backgroundColor: i.color }} />
          <Text style={[T.caption, { color: c.textMuted }]}>{i.label}</Text>
        </View>
      ))}
    </View>
  );
}

/** Линейный график (рост балла по версиям, метрики по полу в динамике). */
export function LineChart({ labels, series, height = 200, max = 100, suffix = '' }: { labels: string[]; series: { name: string; color: string; values: number[]; dashed?: boolean }[]; height?: number; max?: number; suffix?: string }) {
  const { c } = useTheme();
  const [w, setW] = useState(600);
  const padL = 34, padR = 16, padT = 16, padB = 28;
  const iw = Math.max(10, w - padL - padR), ih = height - padT - padB;
  const x = (i: number) => padL + (labels.length === 1 ? iw / 2 : (iw * i) / (labels.length - 1));
  const y = (v: number) => padT + ih - (ih * v) / max;
  const ticks = [0, max / 2, max];
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityRole="image" accessibilityLabel={series.map((s) => `${s.name}: ${s.values.join(', ')}`).join('; ')}>
      <Svg width={w} height={height}>
        {ticks.map((t) => (
          <G key={t}>
            <Line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke={c.border} strokeWidth={1} />
            <SText x={padL - 6} y={y(t) + 4} fontSize={10} fill={c.textMuted} textAnchor="end" fontFamily={fonts.body}>{`${t}`}</SText>
          </G>
        ))}
        {labels.map((l, i) => (
          <SText key={l + i} x={x(i)} y={height - 8} fontSize={10.5} fill={c.textMuted} textAnchor="middle" fontFamily={fonts.bodySemibold}>{l}</SText>
        ))}
        {series.map((s) => (
          <G key={s.name}>
            <Path d={s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')} stroke={s.color} strokeWidth={3} fill="none" strokeDasharray={s.dashed ? '6 5' : undefined} strokeLinejoin="round" />
            {s.values.map((v, i) => (
              <G key={i}>
                <Circle cx={x(i)} cy={y(v)} r={4.5} fill={c.surface} stroke={s.color} strokeWidth={2.5} />
                {(i === s.values.length - 1 || series.length === 1) && (
                  <SText x={x(i)} y={y(v) - 10} fontSize={12} fill={s.color} textAnchor="middle" fontFamily={fonts.bodyBold}>{`${v}${suffix}`}</SText>
                )}
              </G>
            ))}
          </G>
        ))}
      </Svg>
    </View>
  );
}

/** Воронка: горизонтальные полосы + конверсия между шагами + доля девушек. */
export function Funnel({ steps }: { steps: { label: string; value: number; female?: number }[] }) {
  const { c } = useTheme();
  const max = steps[0]?.value || 1;
  return (
    <View style={{ gap: 10 }}>
      {steps.map((s, i) => {
        const conv = i > 0 && steps[i - 1].value ? Math.round((s.value / steps[i - 1].value) * 100) : null;
        const w = Math.max(6, (s.value / max) * 100);
        return (
          <View key={s.label} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[T.small, { color: c.text, fontFamily: fonts.bodySemibold }]}>{s.label}</Text>
              <Text style={[T.small, { color: c.textMuted }]}>
                {conv != null ? `${conv}% от пред. шага · ` : ''}
                <Text style={{ color: c.text, fontFamily: fonts.display, fontSize: 18 }}>{s.value.toLocaleString('ru-RU')}</Text>
              </Text>
            </View>
            <View style={{ height: 26, borderRadius: radius.sm, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
              <View style={{ width: `${w}%`, height: '100%', flexDirection: 'row', borderRadius: radius.sm, overflow: 'hidden' }}>
                {s.female != null ? (
                  <>
                    <View style={{ width: `${s.female}%`, backgroundColor: c.female, justifyContent: 'center', paddingLeft: 6 }}>
                      {w > 18 && <Text style={[T.caption, { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 11 }]}>{s.female}%</Text>}
                    </View>
                    <View style={{ flex: 1, backgroundColor: c.male }} />
                  </>
                ) : (
                  <View style={{ flex: 1, backgroundColor: c.primary }} />
                )}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** Сгруппированные столбики (A/B, сравнение вариантов). */
export function Bars({ groups, series, height = 190, max = 100, suffix = '%' }: { groups: string[]; series: { name: string; color: string; values: number[] }[]; height?: number; max?: number; suffix?: string }) {
  const { c } = useTheme();
  const [w, setW] = useState(500);
  const padB = 28, padT = 20;
  const gw = w / groups.length;
  const bw = Math.min(46, (gw - 24) / series.length);
  const ih = height - padB - padT;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityRole="image" accessibilityLabel={groups.map((g, gi) => `${g}: ${series.map((s) => `${s.name} ${s.values[gi]}${suffix}`).join(', ')}`).join('; ')}>
      <Svg width={w} height={height}>
        <Line x1={0} x2={w} y1={padT + ih} y2={padT + ih} stroke={c.border} />
        {groups.map((g, gi) => {
          const x0 = gi * gw + (gw - bw * series.length - 6 * (series.length - 1)) / 2;
          return (
            <G key={g}>
              {series.map((s, si) => {
                const v = s.values[gi];
                const h = (ih * v) / max;
                const x = x0 + si * (bw + 6);
                return (
                  <G key={s.name}>
                    <Rect x={x} y={padT + ih - h} width={bw} height={h} rx={5} fill={s.color} />
                    <SText x={x + bw / 2} y={padT + ih - h - 6} fontSize={12} textAnchor="middle" fill={c.text} fontFamily={fonts.bodyBold}>{`${v}${suffix}`}</SText>
                  </G>
                );
              })}
              <SText x={gi * gw + gw / 2} y={height - 8} fontSize={11} textAnchor="middle" fill={c.textMuted} fontFamily={fonts.bodySemibold}>{g}</SText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export function KPI({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: c.border, gap: 2, flex: 1, minWidth: 150 }}>
      <Text style={[T.overline, { color: c.textMuted }]}>{label}</Text>
      <Text style={{ fontFamily: fonts.display, fontSize: 34, color: color ?? c.text }}>{value}</Text>
      {sub ? <Text style={[T.caption, { color: c.textMuted }]}>{sub}</Text> : null}
    </View>
  );
}
