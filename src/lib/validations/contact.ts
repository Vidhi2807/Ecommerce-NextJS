import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters)")
    .max(120, "Name cannot exceed 120 characters"),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  topic: z.string().trim().min(2, "Please select a topic").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Please write a message of at least 10 characters")
    .max(3000, "Message cannot exceed 3000 characters"),
});

export type ContactFormInput = z.infer<typeof contactSchema>;
