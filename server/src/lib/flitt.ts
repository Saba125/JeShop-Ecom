import { createHash } from "crypto";

interface FlittCheckoutParams {
  order_id: string;
  amount: number;
  order_desc: string;
}

export async function createFlittCheckout(
  params: FlittCheckoutParams
) {
  const merchantId = process.env.FLITT_MERCHANT_ID?.trim();
  const secretKey = process.env.FLITT_SECRET_KEY?.trim();

  if (!merchantId || !secretKey) {
    throw new Error("Flitt credentials are missing");
  }

  const requestData = {
    order_id: params.order_id,
    merchant_id: Number(merchantId),
    order_desc: params.order_desc,
    amount: params.amount,
    currency: "GEL",
    server_callback_url: `${process.env.API_URL}/api/payments/flitt/callback`,
    response_url: `${process.env.API_URL}/api/payments/flitt/response`,
  };

  const keys = Object.keys(requestData)
    .filter((key) => {
      const value = requestData[key as keyof typeof requestData];
      return value !== "" && value !== null && value !== undefined;
    })
    .sort();

  const signatureString = [
    secretKey,
    ...keys.map((key) =>
      String(requestData[key as keyof typeof requestData])
    ),
  ].join("|");

  const signature = createHash("sha1")
    .update(signatureString, "utf8")
    .digest("hex");

  console.log("Flitt parameters:", requestData);
  console.log("Flitt parameter order:", keys);

  const response = await fetch(
    "https://pay.flitt.com/api/checkout/url",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        request: {
          ...requestData,
          signature,
        },
      }),
    }
  );

  const result = await response.json();

  if (!response.ok || result.response?.response_status !== "success") {
    console.error("Flitt error:", result);

    throw new Error(
      result.response?.error_message || "Flitt checkout failed"
    );
  }

  return {
    checkoutUrl: result.response.checkout_url,
    paymentId: result.response.payment_id,
  };
}
