// import UpiPayment, {
//   type UpiApp,
// } from "@/modules/upi";

import Upi, { TApp } from "@/modules/upi/src/Upi";
import { parseUpiQR, UpiPaymentDetails } from "@/utils";

export const upiService = {
  async getInstalledApps(): Promise<TApp[]> {
    try {
      return await Upi.getAvailableUpiApps();
    } catch (error) {
      throw new Error("Failed to retrieve UPI apps", {
        cause: error,
      });
    }
  },

  async pay(upi: UpiPaymentDetails, packageName: string): Promise<void> {
    try {
      const result = await Upi.openPayment(upi, packageName);

      // return parseUpiResponse("");
    } catch (error) {
      throw new Error("Unable to launch UPI payment", {
        cause: error,
      });
    }
  },
};
