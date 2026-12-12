import { StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";

import { FontSize, FontWeight, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";

const CategorySpendingChart = () => {
  const { colors } = useTheme();

  const categoryData = [
    { value: 4500, label: "Bills", color: colors.chart.category.bills },
    { value: 3200, label: "Food", color: colors.chart.category.food },
    { value: 2800, label: "Shopping", color: colors.chart.category.shopping },
    { value: 1500, label: "Transport", color: colors.chart.category.transport },
    {
      value: 1200,
      label: "Entertainment",
      color: colors.chart.category.entertainment,
    },
    { value: 800, label: "Health", color: colors.chart.category.health },
    { value: 600, label: "Education", color: colors.chart.category.education },
    { value: 400, label: "Others", color: colors.chart.category.others },
  ];

  const total = categoryData.reduce((sum, item) => sum + item.value, 0);

  const chartData = categoryData.map((item) => ({
    ...item,
    text: `${((item.value / total) * 100).toFixed(0)}%`,
  }));

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: colors.border,
          flex: 1,
          padding: Spacing.md,
          backgroundColor: colors.background,
          gap: Spacing.md,
        },
      ]}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: FontSize.lg,
          fontWeight: FontWeight.bold,
        }}
      >
        Category-wise Spending
      </Text>

      <View style={styles.chartContainer}>
        <PieChart
          data={chartData}
          donut
          radius={120}
          innerRadius={75}
          innerCircleColor={colors.card}
          showText
          textColor="#FFFFFF"
          textSize={10}
          fontWeight="bold"
          showTextBackground={false}
          focusOnPress
          isAnimated
          centerLabelComponent={() => (
            <View style={{ alignItems: "center" }}>
              <Text
                style={{
                  color: colors.textSecondary,
                  fontSize: FontSize.sm,
                }}
              >
                Total Spent
              </Text>

              <Text
                style={{
                  color: colors.text,
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                }}
              >
                ₹{total.toLocaleString("en-IN")}
              </Text>
            </View>
          )}
        />
      </View>

      {/* Legend */}
      <View style={styles.legendContainer}>
        {chartData.map((item) => (
          <View
            key={item.label}
            style={[
              styles.legendItem,
              {
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View style={[styles.indicator, { backgroundColor: item.color }]} />

            <Text
              style={{
                flex: 1,
                color: colors.text,
                fontSize: FontSize.sm,
              }}
            >
              {item.label}
            </Text>

            <Text
              style={{
                color: colors.textSecondary,
                fontSize: FontSize.sm,
                marginRight: Spacing.md,
              }}
            >
              {item.text}
            </Text>

            <Text
              style={{
                color: colors.text,
                fontWeight: FontWeight.bold,
                fontSize: FontSize.sm,
                minWidth: 65,
                textAlign: "right",
              }}
            >
              ₹{item.value.toLocaleString("en-IN")}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default CategorySpendingChart;

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    borderWidth: 1,
    gap: Spacing.md,
  },

  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
  },

  legendContainer: {
    gap: Spacing.sm,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },

  indicator: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
});
