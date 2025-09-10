// components/SensorCard.js
import React, { memo, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Pressable } from "react-native";

const SensorCard = ({ title, value, unit, icon, progress = 0, min, max, theme, onPress }) => {
  const animatedProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: progress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const widthInterpolated = animatedProgress.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card(theme),
        pressed && { opacity: 0.7 }, // feedback visual ao pressionar
      ]}
    >
      <View style={styles.header}>
        <View style={styles.iconWrapper(theme)}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <Text style={styles.title(theme)}>{title}</Text>
      </View>

      <View style={styles.valueContainer}>
        <Text style={styles.value(theme)}>{value !== null ? value.toFixed(1) : "--"}</Text>
        <Text style={styles.unit(theme)}>{unit}</Text>
      </View>

      <View style={styles.progressBackground(theme)}>
        <Animated.View style={[styles.progressFill(theme), { width: widthInterpolated }]} />
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statLabel(theme)}>Mínima</Text>
          <Text style={styles.statValue(theme)}>{min !== null ? `${min.toFixed(1)}${unit}` : `--${unit}`}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel(theme)}>Máxima</Text>
          <Text style={styles.statValue(theme)}>{max !== null ? `${max.toFixed(1)}${unit}` : `--${unit}`}</Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = {
  card: (theme) => ({
    backgroundColor: theme.card,
    borderRadius: 24,
    padding: 22,
    marginVertical: 14,
    shadowColor: theme.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
    borderLeftWidth: 5,
    borderLeftColor: theme.primary,
  }),
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  iconWrapper: (theme) => ({
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${theme.primary}20`,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    shadowColor: theme.primary,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  }),
  icon: { fontSize: 28 },
  title: (theme) => ({ fontSize: 22, fontWeight: "800", color: theme.text, letterSpacing: 0.5 }),
  valueContainer: { flexDirection: "row", alignItems: "flex-end", marginBottom: 18 },
  value: (theme) => ({ fontSize: 48, fontWeight: "900", color: theme.text }),
  unit: (theme) => ({ fontSize: 18, color: theme.subtext, marginLeft: 8, marginBottom: 6 }),
  progressBackground: (theme) => ({ height: 12, borderRadius: 12, backgroundColor: theme.subtle, overflow: "hidden", marginBottom: 20 }),
  progressFill: (theme) => ({ height: "100%", borderRadius: 12, backgroundColor: theme.primary, shadowColor: theme.primary, shadowOpacity: 0.6, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }),
  stats: { flexDirection: "row", justifyContent: "space-between" },
  stat: { alignItems: "flex-start" },
  statLabel: (theme) => ({ fontSize: 14, color: theme.subtext, marginBottom: 6, letterSpacing: 0.5 }),
  statValue: (theme) => ({ fontSize: 16, fontWeight: "700", color: theme.primary }),
};

export default memo(SensorCard);
