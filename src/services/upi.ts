// import UpiPayment, {
//   type UpiApp,
// } from "@/modules/upi";

import { parseUpiQR, parseUpiResponse } from "@/utils";

export const upiService = {
  async getInstalledApps(): Promise<any[]> {
    try {
      return [];
    } catch (error) {
      throw new Error("Failed to retrieve UPI apps", {
        cause: error,
      });
    }
  },

  async pay(
    uri: string,
    packageName: string
  ): Promise<ReturnType<typeof parseUpiResponse>> {
    parseUpiQR(uri);

    try {
      // const result = await UpiPayment.pay(
      //   uri,
      //   packageName
      // );

      return parseUpiResponse("");
    } catch (error) {
      throw new Error("Unable to launch UPI payment", {
        cause: error,
      });
    }
  },
};