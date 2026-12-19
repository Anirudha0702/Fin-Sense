import { CameraView, useCameraPermissions } from "expo-camera";
import { useRef } from "react";
import { Button, View } from "react-native";

type Props = {
  onScan: (data: string) => void;
};

export default function QRScanner({ onScan }: Props) {
  const [permission, requestPermission] =
    useCameraPermissions();

  const scanned = useRef(false);

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <Button
        title="Allow camera access"
        onPress={requestPermission}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
        onBarcodeScanned={({ data }) => {
          if (scanned.current) return;

          scanned.current = true;
          onScan(data);
        }}
        onTouchCancel={()=>{
          console.log("cancecl")
          scanned.current=false
        }}
      />
    </View>
  );
}