import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { capturePayPalOrder, getPayPalOrder } from "@/lib/paypal";
import { createPrintifyOrder, sendPrintifyOrderToProduction } from "@/lib/printify";
import { expectedTotalUsdCents, isAmountSufficient } from "@/lib/shopPayment";

const shippingSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  country: z.string().length(2),
  region: z.string().optional().default(""),
  address1: z.string().min(1),
  address2: z.string().optional().default(""),
  city: z.string().min(1),
  zip: z.string().min(1),
});

const bodySchema = z.object({
  paypal_order_id: z.string().regex(/^[A-Z0-9]{10,30}$/),
  line_items: z
    .array(
      z.object({
        product_id: z.string().min(1),
        variant_id: z.number().int().positive(),
        quantity: z.number().int().positive().max(20),
      })
    )
    .min(1)
    .max(20),
  shipping_address: shippingSchema,
});

export async function POST(request: NextRequest) {
  try {
    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { paypal_order_id, line_items, shipping_address } = parsed.data;

    // Prijs komt van Printify, nooit uit de browser. Pas afschrijven als het bedrag klopt.
    const expectedUsdCents = await expectedTotalUsdCents(line_items);
    if (expectedUsdCents === null) {
      return NextResponse.json({ error: "Product not available" }, { status: 400 });
    }
    const paypalOrder = await getPayPalOrder(paypal_order_id);
    // Al afgeschreven = al besteld; zo kan één betaling niet meerdere bestellingen opleveren.
    if (!paypalOrder || paypalOrder.status === "COMPLETED") {
      return NextResponse.json({ error: "PayPal order cannot be used" }, { status: 409 });
    }
    const amount = paypalOrder.purchase_units?.[0]?.amount;
    if (!(await isAmountSufficient(Number(amount?.value), amount?.currency_code, expectedUsdCents))) {
      return NextResponse.json({ error: "Payment amount does not match the order" }, { status: 400 });
    }

    const payment = await capturePayPalOrder(paypal_order_id);
    if (!payment.ok || payment.alreadyCaptured) {
      return NextResponse.json({ error: "PayPal payment not confirmed" }, { status: 402 });
    }

    const printifyOrder = await createPrintifyOrder({
      external_id: paypal_order_id,
      line_items,
      address_to: shipping_address,
    });

    if (printifyOrder.id) {
      try {
        await sendPrintifyOrderToProduction(printifyOrder.id);
      } catch (productionErr) {
        console.error("[printify/orders] send_to_production error:", productionErr);
      }
    }

    return NextResponse.json({
      printifyOrderId: printifyOrder.id,
      paypalCaptureId: payment.captureId,
    });
  } catch (err) {
    console.error("[printify/orders] POST error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
