import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import {
  FontSize,
  FontWeight,
  Radius,
  Spacing,
} from "@/constants/theme";

import { useTheme } from "@/hooks/useTheme";
// import { upiService } from "@/services/upi";

import {
  parseUpiQR,
  type UpiPaymentDetails,
} from "@/utils";

// import type { UpiApp } from "@/modules/upi";

import QRScanner from "./QRScanner";
import { upiService } from "@/services/upi";

type Props = {
  onClose: () => void;
  onScan:(data:UpiPaymentDetails)=>void
};

// type PaymentResult = Awaited<
//   ReturnType<typeof upiService.pay>
// >;

export default function ScanQR({ onClose,onScan }: Props) {
  const { colors } = useTheme();

  const [payment, setPayment] =
    useState<UpiPaymentDetails | null>(null);

  // const [apps, setApps] = useState<UpiApp[]>([]);
  const [amount, setAmount] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [result, setResult] =
    useState<any | null>(null);

  const [scannerKey, setScannerKey] = useState<number>(0);

  const paymentLock = useRef(false);

  const resetScanner = (): void => {
    setPayment(null);
    setResult(null);
    // setApps([]);
    setAmount("");
    setScannerKey((previous) => previous + 1);
  };

  // Decode scanned QR code
  const handleScan = async (data: string): Promise<void> => {
    try {
      setLoading(true);

      console.log(data)

      const details = parseUpiQR(data);
      onScan(details)

      // setPayment(details);
      // setAmount(details.amount?.toString() ?? "");
      // setApps(installedApps);
    } catch (error) {
      resetScanner();

      Alert.alert(
        "Invalid QR",
        error instanceof Error
          ? error.message
          : "Unable to process QR code"
      );
    } finally {
      setLoading(false);
    }
  };

  // Launch selected UPI application
  // const handlePayment = async (
  //   packageName: string
  // ): Promise<void> => {
  //   if (!payment || paymentLock.current || result) return;

  //   const paymentAmount = Number(amount);

  //   if (
  //     !/^\d+(\.\d{1,2})?$/.test(amount.trim()) ||
  //     !Number.isFinite(paymentAmount) ||
  //     paymentAmount <= 0 ||
  //     !Number.isSafeInteger(Math.round(paymentAmount * 100))
  //   ) {
  //     Alert.alert("Invalid amount", "Enter a valid amount");
  //     return;
  //   }

  //   paymentLock.current = true;

  //   try {
  //     setLoading(true);

  //     let uri = payment.rawUri;

  //     // Static QR codes may not contain an amount
  //     if (payment.amount === null) {
  //       const url = new URL(uri);

  //       if (url.searchParams.has("sign")) {
  //         throw new Error("Cannot modify a signed QR code");
  //       }

  //       url.searchParams.set("am", paymentAmount.toFixed(2));

  //       uri = url.toString();
  //     }

  //     const response = await upiService.pay(
  //       uri,
  //       packageName
  //     );

  //     setResult(response);
  //   } catch (error) {
  //     Alert.alert(
  //       "Payment error",
  //       error instanceof Error
  //         ? error.message
  //         : "Unable to initiate payment"
  //     );
  //   } finally {
  //     paymentLock.current = false;
  //     setLoading(false);
  //   }
  // };

  const resultLabels: Record<any["status"], string> = {
    success_reported: "Payment success reported",
    failure_reported: "Payment failure reported",
    pending: "Payment pending",
    unknown: "Payment status unknown",
  };

  const resultColor =
    result?.status === "success_reported"
      ? colors.accent
      : result?.status === "failure_reported"
        ? colors.error
        : "#F59E0B";

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        padding: Spacing.md,
        gap: Spacing.md,
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: Spacing.md,
        }}
      >
        <Pressable onPress={onClose} disabled={loading}>
          <MaterialIcons
            name="arrow-back"
            size={26}
            color={colors.text}
          />
        </Pressable>

        <Text
          style={{
            color: colors.text,
            fontSize: FontSize.xxl,
            fontWeight: FontWeight.bold,
          }}
        >
          Scan & Pay
        </Text>
      </View>

      {loading ? (
        /* Loading */
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            gap: Spacing.md,
          }}
        >
          <ActivityIndicator
            size="large"
            color={colors.accent}
          />

          <Text style={{ color: colors.text }}>
            Processing...
          </Text>
        </View>
      ) : result ? (
        /* Payment result */
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            gap: Spacing.md,
          }}
        >
          <MaterialIcons
            name={
              result.status === "success_reported"
                ? "check-circle"
                : result.status === "failure_reported"
                  ? "error-outline"
                  : "info-outline"
            }
            size={90}
            color={resultColor}
          />

          <Text
            style={{
              color: resultColor,
              fontSize: FontSize.xxl,
              fontWeight: FontWeight.bold,
              textAlign: "center",
            }}
          >
            {resultLabels[result.status]}
          </Text>

          <Text
            style={{
              color: colors.text,
              fontSize: 36,
              fontWeight: FontWeight.bold,
            }}
          >
            ₹{Number(amount).toFixed(2)}
          </Text>

          {result.transactionId && (
            <Text style={{ color: colors.text }}>
              Transaction ID: {result.transactionId}
            </Text>
          )}

          <Text
            style={{
              color: colors.text,
              opacity: 0.6,
              textAlign: "center",
            }}
          >
            Verify the payment in your UPI app before
            recording the expense or retrying.
          </Text>

          <Pressable
            onPress={onClose}
            style={{
              width: "100%",
              padding: Spacing.md,
              backgroundColor: colors.accent,
              borderRadius: Radius.sm,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontWeight: FontWeight.bold,
              }}
            >
              Done
            </Text>
          </Pressable>
        </View>
      ) : !payment ? (
        /* QR Scanner */
        <QRScanner
          key={scannerKey}
          onScan={handleScan}
        />
      ) : (
        /* Payment details */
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
              <Text style={{ color: colors.text }}>
                {payment.note}
              </Text>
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

          {/* {apps.map((app) => (
            <Pressable
              key={app.packageName}
              onPress={() => handlePayment(app.packageName)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: Radius.sm,
                padding: Spacing.md,
                gap: Spacing.md,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: Radius.sm,
                  backgroundColor: `${colors.accent}20`,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MaterialIcons
                  name="account-balance-wallet"
                  size={24}
                  color={colors.accent}
                />
              </View>

              <Text
                style={{
                  flex: 1,
                  color: colors.text,
                  fontSize: FontSize.md,
                  fontWeight: FontWeight.bold,
                }}
              >
                {app.name}
              </Text>

              <MaterialIcons
                name="chevron-right"
                size={24}
                color={colors.accent}
              />
            </Pressable>
          ))} */}

          {/* {apps.length === 0 && (
            <Text
              style={{
                color: colors.error,
                textAlign: "center",
              }}
            >
              No compatible UPI applications installed
            </Text>
          )} */}

          <Pressable
            onPress={resetScanner}
            style={{
              padding: Spacing.md,
              alignItems: "center",
            }}
          >
            <Text style={{ color: colors.accent }}>
              Scan another QR code
            </Text>
          </Pressable>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              gap: Spacing.sm,
            }}
          >
            <MaterialIcons
              name="verified-user"
              size={18}
              color={colors.accent}
            />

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
      )}
    </View>
  );
}