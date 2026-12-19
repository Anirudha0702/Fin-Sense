import { useTheme } from "@/hooks/useTheme";
import { payeeService } from "@/services/payee";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { FlatList, Text, View } from "react-native";

const Payees = () => {
  const res = useLiveQuery(payeeService.getAllPayeesQuery());
  const {colors}=useTheme()
  const payees = res.data;
  if (!payees||payees.length==0) return null;

  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");

  return (
  <View style={{ flex: 1, backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 16 }}>
    <Text style={{ fontSize: 20, fontWeight: "700", color: colors.text, marginBottom: 20 }}>
      Payees
    </Text>

    <FlatList
      data={payees}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 14 }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: colors.insight,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "600", color: colors.secondary }}>
              {getInitials(item.displayName || item.name)}
            </Text>
          </View>

          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
              {item.displayName || item.name}
            </Text>
            <Text style={{ fontSize: 13, color: colors.textSecondary }}>
              {item.upiId}
            </Text>
          </View>

          <View
            style={{
              backgroundColor: colors.surfaceSecondary,
              paddingHorizontal: 9,
              paddingVertical: 5,
              borderRadius: 12,
            }}
          >
            <Text style={{ fontSize: 10, color: colors.textSecondary, fontWeight: "500" }}>
              {item.type === "business" ? "Business" : "Person"}
            </Text>
          </View>
        </View>
      )}
      ListEmptyComponent={
        <Text style={{ textAlign: "center", color: colors.textMuted, marginTop: 40 }}>
          No payees added yet.
        </Text>
      }
    />
  </View>
);
};

export default Payees;
