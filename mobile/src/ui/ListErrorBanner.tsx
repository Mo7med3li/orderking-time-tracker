import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, space, type } from "../theme/tokens";

type Props = {
  message: string;
  onRetry: () => void;
};

export function ListErrorBanner({ message, onRetry }: Props) {
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>{message}</Text>
      <Pressable onPress={onRetry} hitSlop={8}>
        <Text style={styles.retry}>Retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.sm,
  },
  text: {
    fontFamily: type.bodyMedium,
    color: colors.danger,
    textAlign: "center",
  },
  retry: {
    fontFamily: type.bodyBold,
    color: colors.danger,
    textAlign: "center",
  },
});
