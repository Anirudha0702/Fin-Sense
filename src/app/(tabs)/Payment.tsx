import ScanAndPay from "@/components/ScanAndPay";
import { FontSize, FontWeight, Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import Upi, { TApp } from "@/modules/upi/src/Upi";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";

export default function Pay() {
  const { colors } = useTheme();
  const [scanning, setScanning] = useState(false);
  const [apps, setApps] = useState<TApp[]>([]);

  if (scanning) {
    return <ScanAndPay onClose={() => setScanning(false)} />;
  }
  const getApps = async () => {
    const apps = await Upi.getAvailableUpiApps();
    setApps(apps);
  };

  return (
    <View
      style={{
        flex: 1,
        padding: Spacing.md,
        backgroundColor: colors.background,
        gap: Spacing.md,
      }}
    >
      {/* <Pressable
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
      </Pressable> */}

      <Pressable
        onPress={getApps}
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
        <Text
          style={{
            color: colors.text,
            fontSize: FontSize.xxl,
            fontWeight: FontWeight.bold,
          }}
        >
          {" "}
          Show UPI APPS
        </Text>
      </Pressable>

      <View style={{ gap: 10, padding: 12 }}>
        {apps.map((app) => (
          <Pressable
            key={app.packageName}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              padding: 12,
              borderRadius: 10,
              backgroundColor: "#f1f5f9",
            }}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                backgroundColor: "#dbeafe",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <Image
                source={{
                  uri: `data:image/png;base64,${app.appIcon}`,
                }}
                style={{
                  width: 42,
                  height: 42,
                  resizeMode: "contain",
                }}
              />
            </View>

            <Text style={{ fontSize: 15, fontWeight: "600", flex: 1 }}>
              {app.appName}
            </Text>

            <Text style={{ color: "#64748b", fontSize: 13 }}>→</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
