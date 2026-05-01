import { z } from 'zod';

// ── Reusable primitives ──────────────────────────────────
const phone = z.string().regex(/^[6-9]\d{9}$/, 'Must be a 10-digit Indian mobile number');
const password = z.string()
  .min(8, 'Minimum 8 characters required')
  .regex(/[A-Z]/, 'Must include at least one uppercase letter')
  .regex(/[0-9]/, 'Must include at least one number')
  .regex(/[^a-zA-Z0-9]/, 'Must include at least one special character');

const rera = z.string()
  .regex(/^[A-Z]{2}\/[A-Z]{3,7}\/\d{4,10}$/, 'Invalid format (e.g., MH/RERA/123456)');

// ── Auth Schemas ─────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const buyerRegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address').toLowerCase(),
  phone,
  password,
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const agentRegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address').toLowerCase(),
  phone,
  password,
  confirmPassword: z.string(),
  reraNumber: rera,
  agencyName: z.string().min(2, 'Agency name is too short').max(100),
  experience: z.string().transform(Number).pipe(z.number().min(0).max(50)),
  operatingCities: z.array(z.string()).min(1, 'Select at least one city'),
  bio: z.string().max(500).optional(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
  otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d{6}$/, 'Must be numeric'),
  newPassword: password,
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// ── Property Schemas ─────────────────────────────────────

export const propertySchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters').max(100),
  description: z.string().min(30, 'Description must be at least 30 characters').max(2000),
  price: z.string().transform(Number).pipe(z.number().positive('Price must be positive')),
  bhk: z.string().transform(Number).pipe(z.number().int().min(1).max(10)),
  propertyType: z.enum(['Apartment', 'Villa', 'Plot', 'PG', 'Commercial'], {
    errorMap: () => ({ message: 'Please select a property type' }),
  }),
  furnishing: z.enum(['Unfurnished', 'Semi-Furnished', 'Fully-Furnished'], {
    errorMap: () => ({ message: 'Please select furnishing status' }),
  }),
  totalArea: z.string().transform(Number).pipe(z.number().positive('Area must be positive')),
  address: z.string().min(10, 'Full address is required').max(200),
  locality: z.string().min(2, 'Locality is required').max(100),
  city: z.string().min(2, 'City is required').max(100),
  amenities: z.array(z.string()).max(20).optional().default([]),
});

// ── Inquiry Schemas ──────────────────────────────────────

export const inquirySchema = z.object({
  message: z.string().min(10, 'Message must be at least 10 characters').max(500),
  contactPhone: phone,
});
