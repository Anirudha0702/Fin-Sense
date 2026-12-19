import { MaterialIcons } from "@expo/vector-icons";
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

import { FontSize, FontWeight, Radius, Spacing } from "@/constants/theme";

import { useTheme } from "@/hooks/useTheme";
// import { upiService } from "@/services/upi";

import { parseUpiQR, type UpiPaymentDetails } from "@/utils";

// import type { UpiApp } from "@/modules/upi";

import { Camera } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import QRScanner from "./QRScanner";

type Props = {
  onClose: () => void;
  onScan: (data: UpiPaymentDetails) => void;
};

// type PaymentResult = Awaited<
//   ReturnType<typeof upiService.pay>
// >;

export default function ScanQR({ onClose, onScan }: Props) {
  const { colors } = useTheme();

  const [payment, setPayment] = useState<UpiPaymentDetails | null>(null);

  // const [apps, setApps] = useState<UpiApp[]>([]);
  const [amount, setAmount] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const [result, setResult] = useState<any | null>(null);
  const [userAcceptedAlert, setUserAcceptedAlert] = useState(false);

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

      console.log(data);

      const details = parseUpiQR(data);
      onScan(details);

      // setPayment(details);
      // setAmount(details.amount?.toString() ?? "");
      // setApps(installedApps);
    } catch (error) {
      resetScanner();

      if (!userAcceptedAlert) {
        Alert.alert(
          "Invalid QR",
          error instanceof Error ? error.message : "Unable to process QR code",
          [
            {
              text: "OK",
              onPress: () => {
                setUserAcceptedAlert(false);
              },
            },
          ],
        );
        setUserAcceptedAlert(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUploadFromGalary = async () => {
    const picker = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 1,
    });
    if (picker.canceled) return null;

    const imageUri = picker.assets[0].uri;

    const results = await Camera.scanFromURLAsync(imageUri, ["qr"]);
    if (results.length === 0) {
      Toast.show({
        type: "error",
        text1: "Failed to load QR",
      });
      return;
    }

    if (results.length > 1) {
      Toast.show({
        type: "error",
        text1: "Multiple QR deteted in image.",
      });
      return;
    }

    handleScan(results[0].data);
  };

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
          <MaterialIcons name="arrow-back" size={26} color={colors.text} />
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
          <ActivityIndicator size="large" color={colors.accent} />

          <Text style={{ color: colors.text }}>Processing...</Text>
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
            Verify the payment in your UPI app before recording the expense or
            retrying.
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
      ) :!payment ? (
        /* QR Scanner */
        <>
          <QRScanner key={scannerKey} onScan={handleScan} />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: Spacing.md,
              justifyContent: "center",
            }}
          >
            <Pressable
              onPress={handleUploadFromGalary}
              style={{
                padding: Spacing.md,
                alignItems: "center",
                backgroundColor: colors.accent,
                borderRadius: Radius.sm,
              }}
            >
              <Text style={{ color: colors.text }}>Upload from Device</Text>
            </Pressable>
          </View>
        </>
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

          <Pressable
            onPress={resetScanner}
            style={{
              padding: Spacing.md,
              alignItems: "center",
            }}
          >
            <Text style={{ color: colors.accent }}>Scan another QR code</Text>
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
