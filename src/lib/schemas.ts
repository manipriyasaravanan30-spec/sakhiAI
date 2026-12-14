import { z } from "zod";

// ==================== User Schemas ====================

export const UserRole = z.enum(["citizen", "officer"]);
export type UserRole = z.infer<typeof UserRole>;

// ==================== Report Schemas ====================

export const ReportCategory = z.enum([
  "broken_streetlight",
  "harassment_report",
  "unsafe_crossing",
  "pothole",
  "garbage",
  "damaged_footpath",
  "flooding",
  "illegal_parking",
  "blocked_path",
  "abandoned_vehicle",
  "poor_lighting",
  "broken_cctv",
  "bus_delay",
  "missing_signboard",
  "tree_blockage",
  "animal_hazard",
  "missing_ramp",
  "poor_drainage",
  "obstruction",
  "unshaded_bus_stop",
  "caregiver_barrier",
  "last_mile_gap",
  "other",
]);
export type ReportCategory = z.infer<typeof ReportCategory>;

export const ReportSeverity = z.enum(["critical", "high", "medium", "low"]);
export type ReportSeverity = z.infer<typeof ReportSeverity>;

export const ReportStatus = z.enum([
  "submitted",
  "verified",
  "acknowledged",
  "assigned",
  "in_progress",
  "resolved",
  "rejected",
  "reopened",
]);
export type ReportStatus = z.infer<typeof ReportStatus>;

export const CreateReportSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000),
  category: ReportCategory,
  severity: ReportSeverity,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  wardId: z.string().optional(),
  reporterId: z.string().optional(),
  isAnonymous: z.boolean().default(false),
  mediaUrls: z
    .array(z.string().min(1))
    .min(1, "Photo evidence is required")
    .max(5),
  aiVerification: z
    .object({
      verdict: z.enum(["matched", "uncertain", "false_report"]),
      confidence: z.number().min(0).max(100),
      mismatchScore: z.number().min(0).max(100).optional(),
      detectedScene: z.string().optional(),
      summary: z.string().optional(),
    })
    .optional(),
});

export const UpdateReportStatusSchema = z.object({
  reportId: z.string(),
  status: ReportStatus,
  notes: z.string().optional(),
  resolutionEvidence: z.string().optional(),
  resolutionNotes: z.string().optional(),
  rejectionReason: z.string().optional(),
  assignedOfficerId: z.string().optional(),
});
