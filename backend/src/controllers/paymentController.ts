import Stripe from "stripe";
import dotenv from "dotenv";
dotenv.config();

import type { Request, Response } from "express";
import Payment from "../models/payment.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2025-09-30.clover",
});

// 🎯 Card Payment
export const createPaymentIntent = async (req: Request, res: Response) => {
  try {
    const { amount, orderId } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: "Invalid amount" });
    if (!orderId) return res.status(400).json({ error: "Order ID is required" });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "lkr",
      payment_method_types: ["card"],
    });

    const payment = new Payment({
      paymentId: paymentIntent.id,
      amount,
      method: "card",
      status: "Succeeded",
      orderId,
    });
    await payment.save();

    res.json({ clientSecret: paymentIntent.client_secret, paymentId: payment._id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// 🎯 Upload Slip
export const uploadSlip = async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const { amount, orderId } = req.body;
    if (!orderId) return res.status(400).json({ error: "Order ID is required" });

    const payment = new Payment({
      amount,
      method: "slip",
      status: "Pending",
      slipUrl: (req.file as any).path,
      orderId,
    });
    await payment.save();

    res.json({ message: "✅ Slip uploaded successfully!", payment });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// 🎯 Get All Payments
export const getPayments = async (_: Request, res: Response) => {
  try {
    const payments = await Payment.find().sort({ date: -1 });
    res.json(payments);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// 🎯 Get Payments by Order ID
export const getPaymentsByOrderId = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const payments = await Payment.find({ orderId }).sort({ date: -1 });
    if (!payments.length) return res.status(404).json({ error: "No payments found for this order" });

    res.json(payments);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// 🎯 Update Payment Details (Only for slip payments)
export const updatePaymentDetails = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, slipUrl, status, orderId } = req.body;

    const payment = await Payment.findById(id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    if (payment.method === "card") {
      return res.status(400).json({ error: "Cannot update card payments" });
    }

    if (amount) payment.amount = amount;
    if (slipUrl) payment.slipUrl = slipUrl;
    if (orderId) payment.orderId = orderId;
    if (status && ["Pending", "Succeeded", "Failed"].includes(status)) payment.status = status;

    await payment.save();
    res.json(payment);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

// 🎯 Delete Payment
export const deletePayment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findByIdAndDelete(id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    res.json({ message: "Payment deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};
