import { UpiPaymentDetails } from "@/utils";
import { NativeModule, requireNativeModule } from "expo-modules-core";

export type TApp = {
  packageName: string;
  appName: string;
  appIcon: string;
};
export type UpiPaymentStatus =
  "SUCCESS"|"FAILED"|"PENDING"|"UNKNOWN"
type PaymentResult = {
  response: string | null;
  resultCode: number;
  status:UpiPaymentStatus
};
type UpiEvents = {
  PaymentResult: (result: PaymentResult) => void;
};

declare class UpiModule extends NativeModule<UpiEvents> {
  hello(): string;
  openPayment(payment: UpiPaymentDetails, packageName: string): Promise<void>;
  getAvailableUpiApps(upi: string): Promise<TApp[]>;
}

const Upi = requireNativeModule<UpiModule>("Upi");

export default Upi;
