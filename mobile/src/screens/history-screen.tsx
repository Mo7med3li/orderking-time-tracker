import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { TimeEntry } from "../api/time-entries.api";
import { useMyHistory } from "../hooks/use-my-history";
import { formatDateTime } from "../lib/format-time";
import { formatMinutes } from "../lib/utc-day";
import { colors, radius, space, type } from "../theme/tokens";
import { EmptyState } from "../ui/EmptyState";
import { ListErrorBanner } from "../ui/ListErrorBanner";
import { StatusBadge } from "../ui/StatusBadge";

export function HistoryScreen() {
  const { items, total, loading, refreshing, error, refresh } = useMyHistory();

  if (loading && items.length === 0 && !error) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.muted}>Loading history…</Text>
      </View>
    );
  }

  if (!loading && !error && items.length === 0) {
    return (
      <EmptyState
        icon="list-outline"
        title="No time entries"
        subtitle="Clock in on the Clock tab — your past shifts will land here."
      />
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={items}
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
      renderItem={({ item }) => <HistoryRow entry={item} />}
    />
  );
}

function HistoryRow({ entry }: { entry: TimeEntry }) {
  const open = entry.clock_out === null;
  const breakMinutes = entry.break_minutes ?? 0;
  const workedMinutes = entry.worked_minutes;

  return (
    <View style={[styles.row, open ? styles.rowOpen : styles.rowClosed]}>
      <View style={styles.rowTop}>
        <Text style={styles.dayLabel}>
          {new Date(entry.clock_in).toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
          })}
        </Text>
        <StatusBadge
          label={open ? "open" : entry.status}
          tone={statusTone(entry, open)}
        />
      </View>

      <View style={styles.punchBlock}>
        <PunchLine kind="in" time={formatDateTime(entry.clock_in)} />
        <PunchLine
          kind="out"
          time={
            open ? "Still clocked in" : formatDateTime(entry.clock_out!)
          }
          open={open}
        />
      </View>

      <View style={styles.statsRow}>
        {workedMinutes != null ? (
          <Text style={styles.duration}>Worked {formatMinutes(workedMinutes)}</Text>
        ) : (
          <Text style={styles.duration}>In progress</Text>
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
        style={[
          styles.punchTime,
          open && !isIn && styles.punchTimeOpen,
        ]}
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
    justifyContent: "space-between",
    gap: space.sm,
    marginBottom: space.md,
  },
  dayLabel: {
    flex: 1,
    fontFamily: type.bodyBold,
    fontSize: 15,
    color: colors.ink,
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
