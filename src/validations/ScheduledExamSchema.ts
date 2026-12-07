// import { z } from "zod";

// export const ScheduledExamSchema = z.object({
//   examLevelId: z.string().min(1, "Exam level is required"),

//   examDate: z
//     .string()
//     .min(1, "Exam date is required")
//     .refine(
//       (value) => {
//         const today = new Date();
//         const date = new Date(value);
//         today.setHours(0, 0, 0, 0);
//         return date >= today;
//       },
//       { message: "Exam date cannot be in the past" }
//     ),

//   reportingTimeWritten: z
//     .string()
//     .min(1, "Reporting time for written exam is required"),

//   examTimeWritten: z.string().min(1, "Written exam time is required"),

//   reportingTimeSpeaking: z
//     .string()
//     .min(1, "Reporting time for speaking exam is required"),

//   examTimeSpeaking: z.string().min(1, "Speaking exam time is required"),

//   location: z.string().min(2, "Exam location is required"),

//   intakeCompleteWritten: z
//     .string()
//     .min(1, "Intake Complete Exam is required")
//     .refine((v) => Number(v) > 0, {
//       message: "Intake must be a positive number",
//     }),

//   intakeSpeaking: z
//     .string()
//     .min(1, "Intake Speaking Exam is required")
//     .refine((v) => Number(v) > 0, {
//       message: "Intake must be a positive number",
//     }),
// })
//   .refine(
//     (data) => data.reportingTimeWritten < data.examTimeWritten,
//     {
//       message: "Written exam time must be after reporting time",
//       path: ["examTimeWritten"],
//     }
//   )
//   .refine(
//     (data) => data.reportingTimeSpeaking < data.examTimeSpeaking,
//     {
//       message: "Speaking exam time must be after reporting time",
//       path: ["examTimeSpeaking"],
//     }
//   );
