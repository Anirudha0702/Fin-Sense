import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import {
  FontSize,
  FontWeight,
  Spacing,
} from "@/constants/theme";

import { useTheme } from "@/hooks/useTheme";
import { transactionService } from "@/services/transcation";

const ImportExport = () => {
  const { colors } = useTheme();

  const [loading, setLoading] = useState<
    "import" | "export" | null
  >(null);

  const handleExport = async () => {
    try {
      setLoading("export");

      await transactionService.exportTransactions();
    } catch (error) {
      Alert.alert(
        "Export Failed",
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(null);
    }
  };

  const handleImport = async () => {
    try {
      setLoading("import");

      const count =
        await transactionService.importTransactions();

      if (count === null) return;

      Alert.alert(
        "Import Successful",
        `${count} transactions imported successfully.`
      );
    } catch (error) {
      Alert.alert(
        "Import Failed",
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(null);
    }
  };

  const actions = [
    {
      key: "export",
      title: "Export Transactions",
      description: "Save your transactions as a JSON file",
      icon: "file-upload",
      color: "#16A34A",
      onPress: handleExport,
    },
    {
      key: "import",
      title: "Import Transactions",
      description: "Restore transactions from a JSON backup",
      icon: "file-download",
      color: "#3B82F6",
      onPress: handleImport,
    },
  ] as const;

  return (
    <View>
      <Text
        style={{
          color: colors.text,
          marginLeft: Spacing.md,
          marginBottom: Spacing.sm,
          fontSize: FontSize.lg,
          fontWeight: FontWeight.bold,
        }}
      >
        Import/Export
      </Text>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: "hidden",
        }}
      >
        {actions.map((action, index) => (
          <Pressable
            key={action.key}
            onPress={action.onPress}
            disabled={loading !== null}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              padding: Spacing.md,
              gap: 12,
              opacity: pressed ? 0.6 : 1,
              borderBottomWidth:
                index === actions.length - 1 ? 0 : 1,
              borderBottomColor: colors.border,
            })}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: `${action.color}20`,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MaterialIcons
                name={action.icon}
                size={24}
                color={action.color}
              />
            </View>

            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={{
                  color: colors.text,
                  fontSize: FontSize.md,
                  fontWeight: FontWeight.bold,
                }}
              >
                {action.title}
              </Text>

              <Text
                style={{
                  color: colors.text,
                  fontSize: FontSize.sm,
                  opacity: 0.6,
                }}
              >
                {action.description}
              </Text>
            </View>

            {loading === action.key ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <MaterialIcons
                name="chevron-right"
                size={24}
                color={colors.text}
              />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default ImportExport;