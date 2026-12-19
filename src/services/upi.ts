// import UpiPayment, {
//   type UpiApp,
// } from "@/modules/upi";

import Upi, { TApp } from "@/modules/upi/src/Upi";
import { UpiPaymentDetails } from "@/utils";

export const upiService = {
  async getInstalledApps(uri: string): Promise<TApp[]> {
    try {
      const [base, query = ""] = uri.split("?");
      const params = new URLSearchParams(query);

      if (!params.has("am")) {
        params.set("am", "1.00");
      }

      const updatedUri = `${base}?${params.toString()}`;
      console.log("updated   ", updatedUri);

      return await Upi.getAvailableUpiApps(updatedUri);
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
