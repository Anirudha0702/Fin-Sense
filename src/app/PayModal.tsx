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
import { parseUpiResponse, UpiPaymentDetails, UpiPaymentStatus } from "@/utils";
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
  const [result, setResult] = useState<{
    status: UpiPaymentStatus;
    amount: number;
    transactionId: string | null;
    recording: "saving" | "saved" | "failed" | null;
    launchFailed?: boolean;
  } | null>(null);
  const attemptRef = useRef<{
    amount: number;
    payment: UpiPaymentDetails;
    paymentMethod: PaymentMethod;
    category: Category;
  } | null>(null);
  const pay = async (packageName: string) => {
    if (!payment || attemptRef.current) return;
    const amountText = amount.trim();
    const paymentAmount = Number(amountText);
    if (!/^\d+(\.\d{1,2})?$/.test(amountText) || !Number.isFinite(paymentAmount) || paymentAmount <= 0 || !Number.isSafeInteger(Math.round(paymentAmount * 100))) {
      Toast.show({ type: "error", text1: "Enter a valid payment amount." });
      return;
    }
    attemptRef.current = { amount: paymentAmount, payment, paymentMethod, category };
    try {
      const updatedPayment = {
        ...payment,
        amount: paymentAmount,
        rawUri: (() => {
          const url = new URL(payment.rawUri);
          url.searchParams.set("am", paymentAmount.toFixed(2));
          return url.toString();
        })(),
      };
      await upiService.pay(updatedPayment, packageName);
    } catch (error) {
      attemptRef.current = null;
      setResult({ status: "failure_reported", amount: paymentAmount, transactionId: null, recording: null, launchFailed: true });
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
    let active = true;
    upiService.getInstalledApps(payment.rawUri).then((availableApps) => {
      if (active) setApps(availableApps);
    }).catch((error) => console.error("Failed to load UPI apps:", error));
    return () => { active = false; };
  }, [payment]);
  useEffect(() => {
    const subscription = Upi.addListener("PaymentResult", async (event) => {
      
      const attempt = attemptRef.current;
      if (!attempt) return;
      attemptRef.current = null;
      const response = parseUpiResponse(event.response);
      // Android cancellation or a missing response does not establish payment failure.
      const status = event.resultCode === 0 && response.status === "success_reported"
        ? "unknown" : response.status;
      setResult({ status, amount: attempt.amount, transactionId: response.transactionId, recording: status === "success_reported" ? "saving" : null });
      if (status !== "success_reported") return;
      const { payment: paidTo } = attempt;
      const transaction = {
        amount: attempt.amount,
        title: `To ${paidTo.name ?? paidTo.upiId}`,
        paymentMethod: attempt.paymentMethod,
        category: attempt.category,
        description: paidTo.note ?? null,
        currency: "INR",
        upiId: paidTo.upiId,
      };
      try {
        await transactionService.addTransaction(transaction);
        setResult((current) => current ? { ...current, recording: "saved" } : current);
      } catch (error) {
        console.error("Failed to save transaction:", error);
        setResult((current) => current ? { ...current, recording: "failed" } : current);
        return;
      }
      try {
        const payee: CreatePayeeInput = {
          name: paidTo.name ?? "Unknown User",
          upiId: paidTo.upiId,
          displayName: paidTo.name ?? "Unknown user",
          type: paidTo.rawUri.includes("transation") || paidTo.rawUri.includes("tr") ? "business" : "person",
        };
        await payeeService.createPayee(payee);
      } catch (error) {
        console.error("Failed to save payee:", error);
      }
    });

    return () => subscription.remove();
  }, []);
  if (!payment) return null;
  if (result) {
    const success = result.status === "success_reported";
    const failure = result.status === "failure_reported";
    const color = success ? colors.success : failure ? colors.error : colors.warning;
    const title = result.launchFailed ? "Could not open UPI app" : success ? "Payment success reported" : failure ? "Payment failed" : result.status === "pending" ? "Payment pending" : "Payment status unknown";
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: Spacing.lg, gap: Spacing.md, backgroundColor: colors.background }}>
        <MaterialIcons name={success ? "check-circle" : failure ? "error-outline" : "info-outline"} size={80} color={color} />
        <Text style={{ color, fontSize: FontSize.xl, fontWeight: FontWeight.bold, textAlign: "center" }}>{title}</Text>
        <Text style={{ color: colors.text, fontSize: FontSize.xxl, fontWeight: FontWeight.bold }}>₹{result.amount.toFixed(2)}</Text>
        <Text style={{ color: colors.textSecondary, textAlign: "center" }}>
          {success ? (result.recording === "saving" ? "Saving transaction…" : result.recording === "saved" ? "Transaction saved." : "Payment was reported successful, but the transaction could not be saved.") : failure ? (result.launchFailed ? "Please try opening a UPI app again." : "The UPI app reported that the payment failed.") : "Check the payment status in your UPI app before attempting another payment."}
        </Text>
        {result.transactionId && <Text style={{ color: colors.textSecondary }}>Transaction ID: {result.transactionId}</Text>}
        {failure && <Pressable onPress={() => setResult(null)} style={{ width: "100%", padding: Spacing.md, backgroundColor: colors.accent, borderRadius: Radius.sm, alignItems: "center" }}><Text style={{ color: "#FFFFFF", fontWeight: FontWeight.bold }}>Try again</Text></Pressable>}
        <Pressable disabled={result.recording === "saving"} onPress={() => router.back()} style={{ padding: Spacing.md, opacity: result.recording === "saving" ? 0.5 : 1 }}><Text style={{ color: colors.accent, fontWeight: FontWeight.bold }}>Done</Text></Pressable>
      </View>
    );
  }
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
