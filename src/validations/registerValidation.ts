// src/validations/registerValidation.ts
import { z } from "zod";

export const RegisterSchema = z.object({
  // surname: z
  //   .string()
  //   .min(1, "Surname is required")
  //   .min(2, "Surname must be at least 2 characters")
  //   .max(50, "Surname cannot exceed 50 characters")
  //   .regex(/^[A-Za-z ]+$/, "Surname is required and must contain only letters"),
 surname: z
  .string()
  .transform((v) => v.trim())
  .superRefine((val, ctx) => {
    // 1️⃣ Required
    if (val.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Surname is required",
      });
      return;
    }

    // 2️⃣ Min length
    if (val.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Surname must be at least 2 characters",
      });
      return;
    }

    // 3️⃣ Max length
    if (val.length > 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Surname cannot exceed 50 characters",
      });
      return;
    }

    // 4️⃣ Only letters & spaces
    const isValid = [...val].every(
      (c) =>
        (c >= "A" && c <= "Z") ||
        (c >= "a" && c <= "z") ||
        c === " "
    );

    if (!isValid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Surname must contain only letters",
      });
    }
  }),


  // firstName: z
  //   .string()
  //   .min(1, "First name is required")
  //   .min(2, "First name must be at least 2 characters")
  //   .max(50, "First name cannot exceed 50 characters")
  //   .regex(/^[A-Za-z ]+$/, "First name is required and must contain only letters"),
  firstName: z
  .string()
  .transform((v) => v.trim())
  .superRefine((val, ctx) => {
    // 1️⃣ Required
    if (val.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "First name is required",
      });
      return;
    }

    // 2️⃣ Min length
    if (val.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "First name must be at least 2 characters",
      });
      return;
    }

    // 3️⃣ Max length
    if (val.length > 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "First name cannot exceed 50 characters",
      });
      return;
    }

    // 4️⃣ Only letters & spaces
    const isValid = [...val].every(
      (c) =>
        (c >= "A" && c <= "Z") ||
        (c >= "a" && c <= "z") ||
        c === " "
    );

    if (!isValid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "First name must contain only letters",
      });
    }
  }),


  // emailID: z
  // .string()
  // .trim()
  // .min(1, "Email is required")
  // .email("Enter a valid email address")
  // .max(100, "Email can't exceed 100 characters"),
  emailID: z
  .string()
  .transform(v => v.trim())
  .superRefine((val, ctx) => {
    if (val.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Email is required" });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Enter a valid email address" });
      return;
    }

    if (val.length > 100) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Email cannot exceed 100 characters" });
    }
  }),

  dateOfBirth: z
    .string()
    .refine((v) => !isNaN(Date.parse(v)), "Enter a valid date"),

 placeOfBirth: z
  .string()
  .transform((v) => v.trim())
  .superRefine((val, ctx) => {
    // 1️⃣ Required
    if (val.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Place of birth is required",
      });
      return;
    }

    // 2️⃣ Min length
    if (val.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Place of birth must be at least 2 characters",
      });
      return;
    }

    // 3️⃣ Max length
    if (val.length > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Place of birth cannot exceed 100 characters",
      });
      return;
    }

    // 4️⃣ Allowed characters (address-friendly)
    const isValid = /^[A-Za-z0-9\s,.'\-/#()]+$/.test(val);

    if (!isValid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Place of birth contains invalid characters",
      });
    }
  }),

  // placeOfBirth: z
  // .string()
  // .transform(v => v.trim())
  // .superRefine((val, ctx) => {
  //   if (val.length === 0) {
  //     ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Place of birth is required" });
  //     return;
  //   }

  //   if (val.length < 2) {
  //     ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Place of birth must be at least 2 characters" });
  //     return;
  //   }

  //   if (val.length > 50) {
  //     ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Place of birth cannot exceed 50 characters" });
  //     return;
  //   }

  //   const valid = [...val].every(
  //     c => (c >= "A" && c <= "Z") || (c >= "a" && c <= "z") || c === " "
  //   );

  //   if (!valid) {
  //     ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Place of birth must contain only letters" });
  //   }
  // }),


  // gender: z.enum(["Male", "Female", "Other"], "Select a valid gender"),
  gender: z
  .string()
  .superRefine((val, ctx) => {
    if (!val) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Gender is required" });
      return;
    }

    if (!["Male", "Female", "Other"].includes(val)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Select a valid gender" });
    }
  }),


  // contactNo: z
  //   .string()
  //   .min(1, "Phone number is required")
  //   .min(7, "Phone number must be at least 7 digits")
  //   .max(15, "Phone number cannot exceed 15 digits")
  //   .regex(/^[0-9]+$/, "Phone number must contain digits only"),
  contactNo: z
  .string()
  .transform(v => v.trim())
  .superRefine((val, ctx) => {
    if (val.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Phone number is required" });
      return;
    }

    if (val.length < 7) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Phone number must be at least 7 digits" });
      return;
    }

    if (val.length > 15) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Phone number cannot exceed 15 digits" });
      return;
    }

    if (![...val].every(c => c >= "0" && c <= "9")) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Phone number must contain digits only" });
    }
  }),


  // CountryCode: z
  //   .string()
  //   .min(1, "Country code is required")
  //   .max(5, "Country code cannot exceed 5 characters")
  //   .regex(/^[0-9+]+$/, "Country code must contain digits or +"),
  CountryCode: z
  .string()
  .transform(v => v.trim())
  .superRefine((val, ctx) => {
    if (val.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Country code is required" });
      return;
    }

    if (val.length > 5) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Country code cannot exceed 5 characters" });
      return;
    }

    if (![...val].every(c => (c >= "0" && c <= "9") || c === "+")) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Country code must contain digits or +" });
    }
  }),


  // password: z.string().min(8, "Password must be at least 8 characters including Uppercase, Lowercase, Number, and Special Character"),
  password: z
  .string()
  .superRefine((val, ctx) => {
    if (val.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Password is required" });
      return;
    }

    if (val.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Password must be at least 8 characters including Uppercase, Lowercase, Number, and Special Character",
      });
    }
  }),


  // Optional but supported profile fields
  // address: z
  //   .string()
  //   .min(1, "Address is required")
  //   .min(3, "Address must be at least 3 characters")
  //   .max(255, "Address cannot exceed 255 characters")
  //   .optional()
  //   .or(z.literal("")),
  address: z
  .string()
  .transform(v => v.trim())
  .optional()
  .superRefine((val, ctx) => {
    if (!val) return;

    if (val.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Address is required" });
      return;
    }

    if (val.length < 3) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Address must be at least 3 characters" });
      return;
    }

    if (val.length > 255) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Address cannot exceed 255 characters" });
    }
  }),


  
});

export type RegisterFormType = z.infer<typeof RegisterSchema>;
