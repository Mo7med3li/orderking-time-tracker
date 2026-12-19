import {
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { TimeEntry } from "../api/time-entries.api";
import { useAuth } from "../context/auth-context";
import { useMyHistory } from "../hooks/use-my-history";
import { formatDateTime } from "../lib/format-time";
import {
  formatMinutes,
  localDayKey,
  startOfUtcWeekMonday,
  utcWeekKey,
} from "../lib/utc-day";
import { colors, radius, space, type } from "../theme/tokens";
import { EmptyState } from "../ui/EmptyState";
import { ListErrorBanner } from "../ui/ListErrorBanner";
import { ListSkeleton } from "../ui/Skeleton";
import { StatusBadge } from "../ui/StatusBadge";

type HistoryListItem =
  | { kind: "day"; id: string; label: string }
  | { kind: "entry"; id: string; entry: TimeEntry };

type HistorySection = {
  title: string;
  weekKey: string;
  hoursLabel: string;
  overtimeLabel: string | null;
  data: HistoryListItem[];
};

export function HistoryScreen() {
  const { user } = useAuth();
  const { items, total, loading, refreshing, error, refresh } = useMyHistory();

  if (loading && items.length === 0 && !error) {
    return <ListSkeleton />;
  }

  if (!loading && !error && items.length === 0) {
    return (
      <EmptyState
        icon="list-outline"
        title="No time entries"
        subtitle="Clock in on the Clock tab — your past shifts will land here."
        refreshing={refreshing}
        onRefresh={() => void refresh()}
      />
    );
  }

  const sections = groupHistory(items, user?.weeklyTargetHours);
  const weekSummary = error
    ? null
    : summarizeThisWeek(items, user?.weeklyTargetHours);

  return (
    <SectionList
      style={styles.list}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void refresh()}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
      ListHeaderComponent={
        <>
          {error ? (
            <ListErrorBanner message={error} onRetry={() => void refresh()} />
          ) : null}
          {weekSummary ? <WeekSummaryCard summary={weekSummary} /> : null}
        </>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.weekHeaderBlock}>
          <Text style={styles.weekHeader}>{section.title}</Text>
          <Text style={styles.weekMeta}>{section.hoursLabel}</Text>
          {section.overtimeLabel ? (
            <Text style={styles.weekOt}>{section.overtimeLabel}</Text>
          ) : null}
        </View>
      )}
      renderItem={({ item }) =>
        item.kind === "day" ? (
          <Text style={styles.dayHeader}>{item.label}</Text>
        ) : (
          <HistoryRow entry={item.entry} />
        )
      }
      ListFooterComponent={
        !error && total > 0 ? (
          <Text style={styles.footer}>
            Showing {items.length} of {total}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        error
          ? () => (
              <Text style={styles.emptyHint}>
                Pull to retry when the API is back.
              </Text>
            )
          : undefined
      }
    />
  );
}

type WeekSummary = {
  hoursLabel: string;
  targetLabel: string | null;
  overtimeLabel: string | null;
};

function WeekSummaryCard({ summary }: { summary: WeekSummary }) {
  return (
    <View style={styles.summary}>
      <Text style={styles.summaryKicker}>This week</Text>
      <Text style={styles.summaryHours}>{summary.hoursLabel}</Text>
      {summary.targetLabel ? (
        <Text style={styles.summaryMeta}>{summary.targetLabel}</Text>
      ) : null}
      {summary.overtimeLabel ? (
        <Text style={styles.summaryOt}>{summary.overtimeLabel}</Text>
      ) : null}
    </View>
  );
}

function groupHistory(
  items: TimeEntry[],
  weeklyTargetHours: number | undefined,
): HistorySection[] {
  const weeks = new Map<string, TimeEntry[]>();

  for (const entry of items) {
    const key = utcWeekKey(entry.clock_in);
    const bucket = weeks.get(key);
    if (bucket) {
      bucket.push(entry);
    } else {
      weeks.set(key, [entry]);
    }
  }

  return [...weeks.entries()].map(([weekKey, entries]) => {
    const data: HistoryListItem[] = [];
    let lastDay: string | null = null;

    for (const entry of entries) {
      const day = localDayKey(entry.clock_in);
      if (day !== lastDay) {
        data.push({
          kind: "day",
          id: `${weekKey}-${day}`,
          label: new Date(entry.clock_in).toLocaleDateString(undefined, {
            weekday: "long",
            month: "short",
            day: "numeric",
          }),
        });
        lastDay = day;
      }
      data.push({ kind: "entry", id: entry.id, entry });
    }

    const monday = new Date(weekKey);
    const summary = summarizeWeek(
      entries,
      monday.getTime(),
      monday.getTime() + 7 * 24 * 60 * 60 * 1000,
      weeklyTargetHours,
    );
    return {
      weekKey,
      title: `Week of ${monday.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })}`,
      hoursLabel: summary.hoursLabel,
      overtimeLabel: summary.overtimeLabel,
      data,
    };
  });
}

function summarizeThisWeek(
  items: TimeEntry[],
  weeklyTargetHours: number | undefined,
): WeekSummary {
  const weekStart = startOfUtcWeekMonday(new Date()).getTime();
  const weekEnd = weekStart + 7 * 24 * 60 * 60 * 1000;
  return summarizeWeek(items, weekStart, weekEnd, weeklyTargetHours);
}

function summarizeWeek(
  items: TimeEntry[],
  weekStart: number,
  weekEnd: number,
  weeklyTargetHours: number | undefined,
): WeekSummary {
  const closedThisWeek = items.filter((entry) => {
    if (!entry.clock_out) {
      return false;
    }
    const clockIn = new Date(entry.clock_in).getTime();
    return clockIn >= weekStart && clockIn < weekEnd;
  });

  const missingWorked = closedThisWeek.some(
    (entry) => entry.worked_minutes == null,
  );
  if (missingWorked) {
    return {
      hoursLabel: "Worked —",
      targetLabel:
        weeklyTargetHours != null && Number.isFinite(weeklyTargetHours)
          ? `Target ${weeklyTargetHours}h`
          : null,
      overtimeLabel: null,
    };
  }

  const weekWorked = closedThisWeek.reduce(
    (sum, entry) => sum + (entry.worked_minutes ?? 0),
    0,
  );
  const hoursLabel = `Worked ${formatMinutes(weekWorked)}`;

  if (weeklyTargetHours == null || !Number.isFinite(weeklyTargetHours)) {
    return { hoursLabel, targetLabel: null, overtimeLabel: null };
  }

  const overtimeMinutes = Math.max(
    0,
    weekWorked - weeklyTargetHours * 60,
  );
  return {
    hoursLabel,
    targetLabel: `Target ${weeklyTargetHours}h`,
    overtimeLabel:
      overtimeMinutes > 0
        ? `Overtime ${formatMinutes(overtimeMinutes)}`
        : "No overtime",
  };
}

function HistoryRow({ entry }: { entry: TimeEntry }) {
  const open = entry.clock_out === null;
  const breakMinutes = entry.break_minutes ?? 0;
  const workedMinutes = entry.worked_minutes;

  return (
    <View style={[styles.row, open ? styles.rowOpen : styles.rowClosed]}>
      <View style={styles.rowTop}>
        <StatusBadge
          label={open ? "open" : entry.status}
          tone={statusTone(entry, open)}
        />
      </View>

      <View style={styles.punchBlock}>
        <PunchLine kind="in" time={formatDateTime(entry.clock_in)} />
        <PunchLine
          kind="out"
          time={open ? "Still clocked in" : formatDateTime(entry.clock_out!)}
          open={open}
        />
      </View>

      <View style={styles.statsRow}>
        {open ? (
          <Text style={styles.duration}>In progress</Text>
        ) : workedMinutes != null ? (
          <Text style={styles.duration}>
            Worked {formatMinutes(workedMinutes)}
          </Text>
        ) : (
          <Text style={styles.duration}>Worked —</Text>
        )}
        <Text style={styles.breakStat}>
          Break {formatMinutes(breakMinutes)}
        </Text>
      </View>

      {entry.correction_note ? (
        <Text style={styles.note}>{entry.correction_note}</Text>
      ) : null}
    </View>
  );
}

function PunchLine({
  kind,
  time,
  open,
}: {
  kind: "in" | "out";
  time: string;
  open?: boolean;
}) {
  const isIn = kind === "in";

  return (
    <View style={styles.punchRow}>
      <View
        style={[
          styles.punchTag,
          isIn ? styles.punchTagIn : open ? styles.punchTagOpen : styles.punchTagOut,
        ]}
      >
        <Text
          style={[
            styles.punchTagText,
            isIn
              ? styles.punchTagTextIn
              : open
                ? styles.punchTagTextOpen
                : styles.punchTagTextOut,
          ]}
        >
          {isIn ? "In" : "Out"}
        </Text>
      </View>
      <Text
        style={[styles.punchTime, open && !isIn && styles.punchTimeOpen]}
      >
        {time}
      </Text>
    </View>
  );
}

function statusTone(
  entry: TimeEntry,
  open: boolean,
): "accent" | "success" | "warning" | "neutral" {
  if (open) {
    return "accent";
  }
  if (entry.status === "approved") {
    return "success";
  }
  if (entry.status === "corrected") {
    return "warning";
  }
  return "neutral";
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingVertical: space.md,
    paddingBottom: space.xxl,
    flexGrow: 1,
  },
  emptyHint: {
    marginTop: space.xl,
    textAlign: "center",
    fontFamily: type.body,
    color: colors.inkMuted,
    paddingHorizontal: space.lg,
  },
  footer: {
    marginTop: space.sm,
    textAlign: "center",
    fontFamily: type.body,
    fontSize: 13,
    color: colors.inkFaint,
  },
  summary: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    padding: space.md,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  summaryKicker: {
    fontFamily: type.bodyMedium,
    fontSize: 12,
    color: colors.inkMuted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  summaryHours: {
    marginTop: space.xs,
    fontFamily: type.displayMedium,
    fontSize: 22,
    color: colors.ink,
  },
  summaryMeta: {
    marginTop: 2,
    fontFamily: type.body,
    fontSize: 13,
    color: colors.inkMuted,
  },
  summaryOt: {
    marginTop: space.xs,
    fontFamily: type.bodyMedium,
    fontSize: 14,
    color: colors.warning,
  },
  weekHeaderBlock: {
    marginHorizontal: space.lg,
    marginTop: space.sm,
    marginBottom: space.sm,
    gap: 2,
  },
  weekHeader: {
    fontFamily: type.bodyBold,
    fontSize: 13,
    color: colors.inkMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  weekMeta: {
    fontFamily: type.bodyMedium,
    fontSize: 13,
    color: colors.ink,
  },
  weekOt: {
    fontFamily: type.bodyMedium,
    fontSize: 13,
    color: colors.warning,
  },
  dayHeader: {
    marginHorizontal: space.lg,
    marginBottom: space.sm,
    fontFamily: type.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  row: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    padding: space.md,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderLeftWidth: 4,
  },
  rowOpen: {
    borderLeftColor: colors.accent,
  },
  rowClosed: {
    borderLeftColor: colors.success,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: space.md,
  },
  punchBlock: {
    gap: space.sm,
  },
  punchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  punchTag: {
    minWidth: 44,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    alignItems: "center",
  },
  punchTagIn: {
    backgroundColor: colors.successSoft,
  },
  punchTagOut: {
    backgroundColor: colors.dangerSoft,
  },
  punchTagOpen: {
    backgroundColor: colors.accentSoft,
  },
  punchTagText: {
    fontFamily: type.bodyBold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  punchTagTextIn: {
    color: colors.success,
  },
  punchTagTextOut: {
    color: colors.danger,
  },
  punchTagTextOpen: {
    color: colors.accent,
  },
  punchTime: {
    flex: 1,
    fontFamily: type.bodyMedium,
    fontSize: 15,
    color: colors.ink,
  },
  punchTimeOpen: {
    color: colors.accent,
    fontFamily: type.bodyMedium,
  },
  statsRow: {
    marginTop: space.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.sm,
  },
  duration: {
    fontFamily: type.bodyMedium,
    fontSize: 13,
    color: colors.success,
  },
  breakStat: {
    fontFamily: type.bodyMedium,
    fontSize: 13,
    color: colors.break,
  },
  note: {
    marginTop: space.sm,
    fontFamily: type.body,
    fontSize: 13,
    color: colors.warning,
  },
});
