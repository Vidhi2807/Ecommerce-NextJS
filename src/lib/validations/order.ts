import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{10,15}$/, "Please enter a valid 10-15 digit phone number"),
  address: z
    .string()
    .trim()
    .min(8, "Please enter a complete street address")
    .max(300, "Address is too long"),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{5,10}$/, "Please enter a valid postal/pincode"),
});

export const orderReasonSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a reason (at least 5 characters)")
    .max(500, "Reason cannot exceed 500 characters"),
});

export const adminOrderStatusSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(500).optional().default(""),
});

export type CheckoutFormInput = z.infer<typeof checkoutSchema>;
export type OrderReasonInput = z.infer<typeof orderReasonSchema>;
export type AdminOrderStatusInput = z.infer<typeof adminOrderStatusSchema>;
