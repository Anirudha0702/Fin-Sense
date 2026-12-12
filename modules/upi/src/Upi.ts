import { UpiPaymentDetails } from "@/utils";
import { requireNativeModule } from "expo-modules-core";

export type TApp = {
  packageName: string;
  appName: string;
  appIcon: string;
};

type UpiType = {
  hello(): string;
  getAvailableUpiApps(): Promise<TApp[]>;
  openPayment(payment: UpiPaymentDetails, packageName: string): Promise<void>;
};

const Upi = requireNativeModule<UpiType>("Upi");

export default Upi;
