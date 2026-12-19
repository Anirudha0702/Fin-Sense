import {
  Category,
  CATEGORY,
  CATEGORY_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  PaymentMethod,
} from "@/constants/enums";
import { FontSize, FontWeight, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import Upi, { TApp } from "@/modules/upi/src/Upi";
import { CreatePayeeInput, payeeService } from "@/services/payee";
import { transactionService } from "@/services/transcation";
import { upiService } from "@/services/upi";
import { UpiPaymentDetails } from "@/utils";
import { MaterialIcons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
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
import Toast from "react-native-toast-message";

const PayModal = () => {
  const { colors } = useTheme();
  const { paymentData } = useLocalSearchParams<{
    paymentData: string;
  }>();

  const payment = useMemo<UpiPaymentDetails | null>(
    () => (paymentData ? JSON.parse(paymentData) : null),
    [paymentData],
  );
  const router = useRouter();
  const [amount, setAmount] = useState<string>(`${payment?.amount ?? ""}`);
  const [apps, setApps] = useState<TApp[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [category, setCategory] = useState<Category>("bills");
  const launchedAmountRef = useRef<number | null>(null);
  const getApps = async () => {
    if (!payment) return;
    const apps = await upiService.getInstalledApps(payment.rawUri);
    setApps(apps);
  };
  const pay = async (packageName: string) => {
    try {
      if (!payment) return;
      launchedAmountRef.current=Number(amount)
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
  const labelStyle = {
    color: colors.text,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
    
  };
  useEffect(() => {
    if (!payment) return;
    getApps();
  }, [payment]);
  useEffect(() => {
    const subscription = Upi.addListener("PaymentResult",async (result) => {
      if (!payment) return;

      const transaction = {
        amount: Math.round(launchedAmountRef.current ?? 0),
        title: `To ${payment?.name}`,
        paymentMethod,
        category,
        description: payment.note ?? null,
        currency: "INR",
        upiId:payment.upiId
      };
      console.log(transaction)
      try {
        await transactionService.addTransaction({
          ...transaction,
        });
        const payee:CreatePayeeInput={
          name:payment.name??'Unknown User',
          upiId:payment.upiId,
          displayName:payment.name??'Unknown user',
          type:payment.rawUri.includes("transation")||payment.rawUri.includes("tr")?'business':'person'

        }
        await payeeService.createPayee(payee)
        router.back();
        Toast.show({
          type: "success",
          text1: "Transaction added.",
        });
      } catch (error) {
        console.log(error)
        Toast.show({
          type: "error",
          text1: "Failed to add transaction.",
        });
      }
    });

    return () => subscription.remove();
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
        <View>
          <Text style={labelStyle}>Payment Method</Text>

          <View
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: Radius.sm,
              backgroundColor: colors.card,
              overflow: "hidden",
            }}
          >
            <Picker
              selectedValue={paymentMethod}
              onValueChange={setPaymentMethod}
              dropdownIconColor={colors.text}
              style={{ color: colors.text }}
            >
              {PAYMENT_METHODS.map((method) => (
                <Picker.Item
                  key={method}
                  label={PAYMENT_METHOD_LABELS[method]}
                  value={method}
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Category */}
        <View>
          <Text style={labelStyle}>Category</Text>

          <View
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: Radius.sm,
              backgroundColor: colors.card,
              overflow: "hidden",
            }}
          >
            <Picker
              selectedValue={category}
              onValueChange={setCategory}
              dropdownIconColor={colors.text}
              style={{ color: colors.text }}
            >
              {CATEGORY.map((item) => (
                <Picker.Item
                  key={CATEGORY_LABELS[item]}
                  label={CATEGORY_LABELS[item]}
                  value={item}
                />
              ))}
            </Picker>
          </View>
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
