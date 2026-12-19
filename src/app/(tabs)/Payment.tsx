import ScanQR from "@/components/ScanQR";
import { FontSize, FontWeight, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { UpiPaymentDetails } from "@/utils";
import { MaterialIcons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
export default function Pay() {
  const { colors } = useTheme();
  const [scanning, setScanning] = useState(false);
  const router = useRouter();

  const onQrScan = (data: UpiPaymentDetails) => {
    setScanning(false)
    router.navigate({
      pathname: "/PayModal",
      params: {
        paymentData: JSON.stringify(data),
      },
    });
  };

  const onScanClose = () => setScanning(false);

  if (scanning) {
    return <ScanQR onClose={onScanClose} onScan={onQrScan} />;
  }

  return (
    <View
      style={{
        flex: 1,
        padding: Spacing.md,
        backgroundColor: colors.background,
        gap: Spacing.md,
      }}
    >
      <Pressable
        onPress={() => setScanning(true)}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: Radius.sm,
          backgroundColor: `${colors.accent}10`,
          padding: Spacing.lg,
          alignItems: "center",
          gap: Spacing.md,
        }}
      >
        <MaterialIcons name="qr-code-scanner" size={80} color={colors.accent} />

        <Text
          style={{
            color: colors.text,
            fontSize: FontSize.xxl,
            fontWeight: FontWeight.bold,
          }}
        >
          Scan & Pay
        </Text>

        <Text
          style={{
            color: colors.text,
            opacity: 0.6,
            textAlign: "center",
          }}
        >
          Scan a UPI QR code to make a payment
        </Text>

        <View
          style={{
            backgroundColor: colors.accent,
            padding: Spacing.md,
            borderRadius: Radius.sm,
            width: "100%",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontWeight: FontWeight.bold,
            }}
          >
            Scan QR Code
          </Text>
        </View>
        
      </Pressable>
    </View>
  );
}
