import { z } from "zod";

export const propertySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().optional().default(""),
  propertyType: z
    .enum(["APARTMENT", "INDEPENDENT_HOUSE", "VILLA", "STUDIO", "COMMERCIAL"])
    .default("APARTMENT"),
  location: z.string().min(2, "Location is required"),
  address: z
    .object({
      street: z.string().optional().default(""),
      city: z.string().optional().default(""),
      state: z.string().optional().default(""),
      pincode: z.string().optional().default(""),
      landmark: z.string().optional().default(""),
    })
    .optional(),
  rent: z.number().min(1, "Rent must be greater than 0"),
  deposit: z.number().min(0).optional().default(0),
  bedrooms: z.number().min(0).optional().default(1),
  bathrooms: z.number().min(0).optional().default(1),
  amenities: z.array(z.string()).optional().default([]),
  images: z.array(z.string()).optional().default([]),
  status: z.enum(["TO-LET", "FILLED", "MAINTENANCE"]).default("TO-LET"),
});

export const updatePropertySchema = propertySchema.partial().extend({
  currentTenant: z.string().nullable().optional(),
});

export const leaseSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  tenantEmailOrId: z.string().min(1, "Tenant email or ID is required"),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
  monthlyRent: z.number().min(1, "Monthly rent is required"),
  securityDeposit: z.number().min(0).optional().default(0),
  rentDueDay: z.number().min(1).max(31).optional().default(1),
  agreementUrl: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export const updateLeaseSchema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "EXPIRED", "TERMINATED"]).optional(),
  monthlyRent: z.number().min(1).optional(),
  endDate: z.string().or(z.date()).optional(),
  notes: z.string().optional(),
});

export const paymentSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  leaseId: z.string().optional(),
  tenantId: z.string().min(1, "Tenant ID is required"),
  amount: z.number().min(1, "Amount is required"),
  type: z.enum(["RENT", "DEPOSIT", "MAINTENANCE", "UTILITY", "OTHER"]).default("RENT"),
  dueDate: z.string().or(z.date()),
  notes: z.string().optional().default(""),
});

export const updatePaymentStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "OVERDUE", "FAILED", "WAIVED"]),
  paymentMethod: z
    .enum(["UPI", "CARD", "NETBANKING", "CASH", "BANK_TRANSFER", "ONLINE"])
    .optional(),
  transactionId: z.string().optional(),
  receiptUrl: z.string().optional(),
  notes: z.string().optional(),
});

export const maintenanceTicketSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  title: z.string().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().min(5, "Description must be at least 5 characters"),
  category: z
    .enum(["PLUMBING", "ELECTRICAL", "CARPENTRY", "APPLIANCE", "PEST_CONTROL", "OTHER"])
    .default("OTHER"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "EMERGENCY"]).default("MEDIUM"),
  photos: z.array(z.string()).optional().default([]),
});

export const updateMaintenanceTicketSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CANCELLED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "EMERGENCY"]).optional(),
  cost: z.number().min(0).optional(),
  resolutionNotes: z.string().optional(),
});
