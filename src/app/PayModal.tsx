import { FontSize, FontWeight, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { TApp } from "@/modules/upi/src/Upi";
import { upiService } from "@/services/upi";
import { UpiPaymentDetails } from "@/utils";
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

const PayModal = () => {
  const { colors } = useTheme();
  const { paymentData } = useLocalSearchParams<{
    paymentData: string;
  }>();

  const payment: UpiPaymentDetails | null = paymentData
    ? JSON.parse(paymentData)
    : null;
  const [amount, setAmount] = useState<string>(`${payment?.amount ?? ""}`);
  const [apps, setApps] = useState<TApp[]>([]);
  const getApps = async () => {
    const apps = await upiService.getInstalledApps();
    setApps(apps);
  };
  const pay = async (packageName: string) => {
    try {
      if (!payment) return;
      const updatedPayment = {
        ...payment,
        amount: Number(amount),
        rawUri: (() => {
          const url = new URL(payment.rawUri);
          url.searchParams.set("am", Number(amount).toFixed(2));
          return url.toString();
        })(),
      };
      await upiService.pay(updatedPayment, packageName);
    } catch (error) {
      console.error("UPI payment launch failed:", error);
    }
  };
  useEffect(() => {
    getApps();
  }, []);
  if (!payment) return null;
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: colors.background,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          gap: Spacing.md,
        }}
      >
        {/* Recipient details */}
        <View
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: Radius.sm,
            padding: Spacing.md,
            alignItems: "center",
            gap: Spacing.md,
          }}
        >
          <MaterialIcons
            name="account-circle"
            size={70}
            color={colors.accent}
          />

          <Text
            style={{
              color: colors.text,
              fontSize: FontSize.xxl,
              fontWeight: FontWeight.bold,
            }}
          >
            {payment.name ?? "UPI Recipient"}
          </Text>

          <Text
            style={{
              color: colors.text,
              opacity: 0.6,
            }}
          >
            {payment.upiId}
          </Text>

          {/* Payment amount */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: Spacing.sm,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: 36,
              }}
            >
              ₹
            </Text>

            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              editable={payment.amount === null}
              placeholder="0.00"
              placeholderTextColor={colors.border}
              style={{
                color: colors.text,
                fontSize: 36,
                fontWeight: FontWeight.bold,
                minWidth: 80,
              }}
            />
          </View>

          <Text
            style={{
              color: colors.text,
              opacity: 0.5,
              fontSize: FontSize.xs,
            }}
          >
            PAYMENT AMOUNT
          </Text>

          {payment.note && (
            <Text style={{ color: colors.text }}>{payment.note}</Text>
          )}
        </View>

        {/* UPI application selector */}
        <Text
          style={{
            color: colors.accent,
            fontWeight: FontWeight.bold,
          }}
        >
          PAY USING
        </Text>

        <View
          style={{ flexDirection: "row", flexWrap: "wrap", gap: Spacing.md }}
        >
          {apps.map((app) => (
            <Pressable
              key={app.packageName}
              onPress={() => pay(app.packageName)}
              style={({ pressed }) => ({
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: `${colors.accent}20`,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: colors.border,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Image
                source={{ uri: `data:image/png;base64,${app.appIcon}` }}
                style={{
                  width: 32,
                  height: 32,
                  resizeMode: "contain",
                }}
              />
            </Pressable>
          ))}
        </View>

        {apps.length === 0 && (
          <Text
            style={{
              color: colors.error,
              textAlign: "center",
            }}
          >
            No compatible UPI applications installed
          </Text>
        )}

        {/* <Pressable
            onPress={resetScanner}
            style={{
              padding: Spacing.md,
              alignItems: "center",
            }}
          >
            <Text style={{ color: colors.accent }}>
              Scan another QR code
            </Text>
          </Pressable> */}

        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: Spacing.sm,
          }}
        >
          <MaterialIcons name="verified-user" size={18} color={colors.accent} />

          <Text
            style={{
              color: colors.text,
              fontSize: FontSize.xs,
              opacity: 0.6,
            }}
          >
            Authorized through your UPI app
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default PayModal;
