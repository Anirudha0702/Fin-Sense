export type UpiPaymentDetails = {
  upiId: string;
  name: string | null;
  amount: number | null;
  currency: "INR";
  note: string | null;
  transactionRef: string | null;
  merchantCode: string | null;
  rawUri: string;
};

export function parseUpiQR(data: string): UpiPaymentDetails {
  const url = new URL(data.trim());

  if (url.protocol !== "upi:" || url.hostname !== "pay") {
    throw new Error("Invalid UPI QR code");
  }

  const params = url.searchParams;

  const upiId = params.get("pa");

  if (!upiId || !/^[^\s@]+@[^\s@]+$/.test(upiId)) {
    throw new Error("Invalid UPI ID");
  }

  const currency = params.get("cu") ?? "INR";

  if (currency !== "INR") {
    throw new Error("Unsupported currency");
  }

  const rawAmount = params.get("am");

  const amount =
    rawAmount !== null ? Number(rawAmount) : null;

  if (
    rawAmount !== null &&
    (
      !/^\d+(\.\d{1,2})?$/.test(rawAmount) ||
      !Number.isFinite(amount) ||
      amount! <= 0
    )
  ) {
    throw new Error("Invalid payment amount");
  }

  return {
    upiId,
    name: params.get("pn"),
    amount,
    currency: "INR",
    note: params.get("tn"),
    transactionRef: params.get("tr"),
    merchantCode: params.get("mc"),
    rawUri: data.trim(),
  };
}

export type UpiPaymentStatus =
  | "success_reported"
  | "failure_reported"
  | "pending"
  | "unknown";

export function parseUpiResponse(
  response: string | null
) {
  const params = new URLSearchParams(
    (response ?? "").replace(/^\?/, "")
  );

  const fields = new Map<string, string>();

  params.forEach((value, key) => {
    fields.set(key.toLowerCase(), value);
  });

  const rawStatus = fields
    .get("status")
    ?.trim()
    .toUpperCase();

  let status: UpiPaymentStatus = "unknown";

  switch (rawStatus) {
    case "SUCCESS":
      status = "success_reported";
      break;

    case "FAILURE":
    case "FAILED":
      status = "failure_reported";
      break;

    case "SUBMITTED":
    case "PENDING":
      status = "pending";
      break;
  }

  return {
    status,
    transactionId: fields.get("txnid") ?? null,
    transactionRef: fields.get("txnref") ?? null,
    responseCode: fields.get("responsecode") ?? null,
  };
}