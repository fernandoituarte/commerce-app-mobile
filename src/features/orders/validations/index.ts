import z from "zod";

export const orderSchema = z.object({});

export const posOrderSchema = z.object({
  customerId: z.string().optional(),
  customerName: z.string().trim().min(1, "required"),
  customerPhone: z.string().trim().optional(),
  customerAddress: z.string().trim().optional(),
  customerEmail: z.string().trim().email("invalid_email").optional().or(z.literal("")),
});

export type PosOrderFormValues = z.infer<typeof posOrderSchema>;