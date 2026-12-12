import ImportExport from "@/components/ImportExport";
import SetMonthlyBudget from "@/components/SetMonthlyBudget";
import { View } from "react-native";

export default function Settings() {
  return (
    <View>
      <SetMonthlyBudget />
      <ImportExport />
    </View>
  );
}
