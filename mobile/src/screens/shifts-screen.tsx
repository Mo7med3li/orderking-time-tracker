import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Shift } from "../api/shifts.api";
import { useMyShifts } from "../hooks/use-my-shifts";
import { formatDateTime, formatDuration } from "../lib/format-time";
import { colors, radius, space, type } from "../theme/tokens";
import { EmptyState } from "../ui/EmptyState";
import { ListErrorBanner } from "../ui/ListErrorBanner";
import { ListSkeleton } from "../ui/Skeleton";
import { StatusBadge } from "../ui/StatusBadge";

export function ShiftsScreen() {
  const { items, loading, refreshing, error, refresh } = useMyShifts();

  if (loading && items.length === 0 && !error) {
    return <ListSkeleton />;
  }

  if (!loading && !error && items.length === 0) {
    return (
      <EmptyState
        icon="calendar-outline"
        title="No shifts yet"
        subtitle="When admin schedules you, planned shifts will show up here."
        refreshing={refreshing}
        onRefresh={() => void refresh()}
      />
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={sortShiftsForList(items)}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void refresh()}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
      ListHeaderComponent={
        error ? (
          <ListErrorBanner message={error} onRetry={() => void refresh()} />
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
      renderItem={({ item }) => <ShiftRow shift={item} />}
    />
  );
}

function ShiftRow({ shift }: { shift: Shift }) {
  const cancelled = shift.status === "cancelled";
  const timing = shiftTiming(shift);
  const length = formatDuration(shift.planned_start, shift.planned_end);

  return (
    <View
      style={[
        styles.row,
        cancelled
          ? styles.rowCancelled
          : timing === "now"
            ? styles.rowNow
            : timing === "upcoming"
              ? styles.rowUpcoming
              : styles.rowPast,
      ]}
    >
      <View style={styles.rowTop}>
        <View style={styles.dayBlock}>
          <Text style={[styles.dayLabel, cancelled && styles.mutedText]}>
            {new Date(shift.planned_start).toLocaleDateString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </Text>
          {!cancelled ? (
            <Text style={styles.timingHint}>
              {timing === "now"
                ? "Happening now"
                : timing === "upcoming"
                  ? "Upcoming"
                  : "Past"}
            </Text>
          ) : null}
        </View>
        <StatusBadge
          label={shift.status}
          tone={cancelled ? "danger" : timing === "now" ? "accent" : "success"}
        />
      </View>

      <View style={styles.punchBlock}>
        <TimeLine
          kind="start"
          time={formatDateTime(shift.planned_start)}
          muted={cancelled}
        />
        <TimeLine
          kind="end"
          time={formatDateTime(shift.planned_end)}
          muted={cancelled}
        />
      </View>

      <View style={styles.footerRow}>
        {shift.location ? (
          <Text style={[styles.location, cancelled && styles.mutedText]}>
            {shift.location}
          </Text>
        ) : (
          <View />
        )}
        {length ? (
          <Text style={[styles.length, cancelled && styles.mutedText]}>
            {length}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function TimeLine({
  kind,
  time,
  muted,
}: {
  kind: "start" | "end";
  time: string;
  muted?: boolean;
}) {
  const isStart = kind === "start";

  return (
    <View style={styles.punchRow}>
      <View
        style={[
          styles.punchTag,
          isStart ? styles.punchTagStart : styles.punchTagEnd,
          muted && styles.punchTagMuted,
        ]}
      >
        <Text
          style={[
            styles.punchTagText,
            isStart ? styles.punchTagTextStart : styles.punchTagTextEnd,
            muted && styles.mutedText,
          ]}
        >
          {isStart ? "Start" : "End"}
        </Text>
      </View>
      <Text style={[styles.punchTime, muted && styles.mutedText]}>{time}</Text>
    </View>
  );
}

function shiftTiming(shift: Shift): "upcoming" | "now" | "past" {
  const now = Date.now();
  const start = new Date(shift.planned_start).getTime();
  const end = new Date(shift.planned_end).getTime();
  if (now < start) {
    return "upcoming";
  }
  if (now > end) {
    return "past";
  }
  return "now";
}

/** Upcoming and in-progress shifts first so the PDF “upcoming” list is visible. */
function sortShiftsForList(items: Shift[]): Shift[] {
  const rank = { now: 0, upcoming: 1, past: 2 };
  return [...items].sort((left, right) => {
    const rankDiff = rank[shiftTiming(left)] - rank[shiftTiming(right)];
    if (rankDiff !== 0) {
      return rankDiff;
    }
    return (
      new Date(left.planned_start).getTime() -
      new Date(right.planned_start).getTime()
    );
  });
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
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    gap: space.md,
  },
  muted: {
    fontFamily: type.body,
    color: colors.inkMuted,
  },
  mutedText: {
    color: colors.inkFaint,
  },
  emptyHint: {
    marginTop: space.xl,
    textAlign: "center",
    fontFamily: type.body,
    color: colors.inkMuted,
    paddingHorizontal: space.lg,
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
  rowUpcoming: {
    borderLeftColor: colors.success,
  },
  rowNow: {
    borderLeftColor: colors.accent,
  },
  rowPast: {
    borderLeftColor: colors.inkFaint,
  },
  rowCancelled: {
    borderLeftColor: colors.danger,
    opacity: 0.78,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: space.sm,
    marginBottom: space.md,
  },
  dayBlock: {
    flex: 1,
    gap: 2,
  },
  dayLabel: {
    fontFamily: type.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  timingHint: {
    fontFamily: type.body,
    fontSize: 12,
    color: colors.inkMuted,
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
    minWidth: 52,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    alignItems: "center",
  },
  punchTagStart: {
    backgroundColor: colors.successSoft,
  },
  punchTagEnd: {
    backgroundColor: colors.dangerSoft,
  },
  punchTagMuted: {
    backgroundColor: colors.line,
  },
  punchTagText: {
    fontFamily: type.bodyBold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  punchTagTextStart: {
    color: colors.success,
  },
  punchTagTextEnd: {
    color: colors.danger,
  },
  punchTime: {
    flex: 1,
    fontFamily: type.bodyMedium,
    fontSize: 15,
    color: colors.ink,
  },
  footerRow: {
    marginTop: space.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.sm,
  },
  location: {
    flex: 1,
    fontFamily: type.bodyMedium,
    fontSize: 14,
    color: colors.inkMuted,
  },
  length: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.inkFaint,
  },
});
