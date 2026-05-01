const { z } = require('zod');

// ── Reusable primitives ──────────────────────────────────
const mongoId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ID');
const phone = z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number');
const password = z.string()
  .min(8, 'Min 8 characters')
  .max(100, 'Max 100 characters')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Must contain at least one number')
  .regex(/[^a-zA-Z0-9]/, 'Must contain at least one special character');
const rera = z.string()
  .regex(/^[A-Z]{2}\/[A-Z]{3,7}\/\d{4,10}$/, 'Invalid RERA format. Example: MH/RERA/123456');
const pagination = {
  page: z.string().optional().transform(v => parseInt(v) || 1),
  limit: z.string().optional().transform(v => Math.min(parseInt(v) || 10, 50))
};

// ── Auth Schemas ─────────────────────────────────────────
const registerBuyerSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(50).trim(),
    email: z.string().email().toLowerCase(),
    phone,
    password,
    confirmPassword: z.string()
  }).refine(d => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })
});

const registerAgentSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(50).trim(),
    email: z.string().email().toLowerCase(),
    phone,
    password,
    confirmPassword: z.string(),
    reraNumber: rera,
    agencyName: z.string().min(2).max(100).trim(),
    experience: z.coerce.number().min(0).max(50),
    operatingCities: z.union([z.string(), z.array(z.string())])
      .transform(v => typeof v === 'string' ? [v] : v)
      .pipe(z.array(z.string().min(2)).min(1).max(10)),
    bio: z.string().max(500).optional()
  }).refine(d => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(1, 'Password is required')
  })
});

const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required')
  })
});

const logoutSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required')
  })
});

const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase()
  })
});

const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d{6}$/),
    newPassword: password,
    confirmPassword: z.string()
  }).refine(d => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })
});

const verifyOTPSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d{6}$/)
  })
});

const resendOTPSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase()
  })
});

// ── Property Schemas ─────────────────────────────────────
const createPropertySchema = z.object({
  body: z.object({
    title: z.string().min(10, 'Min 10 characters').max(100).trim(),
    description: z.string().min(30, 'Min 30 characters').max(2000).trim(),
    price: z.coerce.number().positive('Price must be greater than 0'),
    bhk: z.coerce.number().int().min(1).max(10),
    propertyType: z.enum(['Apartment','Villa','Plot','PG','Commercial']),
    furnishing: z.enum(['Unfurnished','Semi-Furnished','Fully-Furnished']),
    totalArea: z.coerce.number().positive(),
    address: z.string().min(10).max(200).trim(),
    locality: z.string().min(2).max(100).trim(),
    city: z.string().min(2).max(100).trim(),
    amenities: z.union([z.string(), z.array(z.string())])
      .optional()
      .transform(v => typeof v === 'string' ? [v] : (v || []))
      .pipe(z.array(z.string()).max(20)),
  })
});

const updatePropertySchema = z.object({
  params: z.object({ id: mongoId }),
  body: z.object({
    title: z.string().min(10).max(100).trim().optional(),
    description: z.string().min(30).max(2000).trim().optional(),
    price: z.number().positive().optional(),
    bhk: z.number().int().min(1).max(10).optional(),
    propertyType: z.enum(['Apartment','Villa','Plot','PG','Commercial']).optional(),
    furnishing: z.enum(['Unfurnished','Semi-Furnished','Fully-Furnished']).optional(),
    totalArea: z.number().positive().optional(),
    address: z.string().min(10).max(200).trim().optional(),
    locality: z.string().min(2).max(100).trim().optional(),
    city: z.string().min(2).max(100).trim().optional(),
    amenities: z.array(z.string()).max(20).optional(),
  })
});

const nearbyQuerySchema = z.object({
  query: z.object({
    lat: z.string().transform(Number),
    lng: z.string().transform(Number),
    radius: z.string().optional().transform(v => Math.min(parseInt(v) || 5000, 50000)),
    cursor: z.string().optional(),
    limit: z.string().optional().transform(v => Math.min(parseInt(v) || 10, 50)),
    minPrice: z.string().optional().transform(v => (v !== undefined && v !== '') ? Number(v) : undefined),
    maxPrice: z.string().optional().transform(v => (v !== undefined && v !== '') ? Number(v) : undefined),
    bhk: z.string().optional().transform(v => (v !== undefined && v !== '') ? Number(v) : undefined),
    type: z.enum(['Apartment','Villa','Plot','PG','Commercial']).optional(),
    amenities: z.string().optional().transform(v => v ? v.split(',') : undefined),
  })
});

const searchQuerySchema = z.object({
  query: z.object({
    q: z.string().optional(),
    minPrice: z.string().optional().transform(v => (v !== undefined && v !== '') ? Number(v) : undefined),
    maxPrice: z.string().optional().transform(v => (v !== undefined && v !== '') ? Number(v) : undefined),
    bhk: z.string().optional().transform(v => (v !== undefined && v !== '') ? Number(v) : undefined),
    type: z.enum(['Apartment','Villa','Plot','PG','Commercial']).optional(),
    amenities: z.string().optional().transform(v => v ? v.split(',') : undefined),
    city: z.string().optional(),
    ...pagination
  })
});

const propertyIdParamSchema = z.object({
  params: z.object({ id: mongoId })
});

// ── Inquiry Schemas ──────────────────────────────────────
const createInquirySchema = z.object({
  body: z.object({
    propertyId: mongoId,
    message: z.string().min(10, 'Min 10 characters').max(500),
    contactPhone: phone
  })
});

const getInquiriesSchema = z.object({
  query: z.object({
    propertyId: mongoId.optional(),
    ...pagination
  })
});

// ── Payment Schemas ──────────────────────────────────────
const createOrderSchema = z.object({
  body: z.object({
    propertyId: mongoId,
    planType: z.literal('featured_30')
  })
});

// ── Admin Schemas ────────────────────────────────────────
const adminGetPropertiesSchema = z.object({
  query: z.object({
    status: z.enum(['pending','approved','rejected']).default('pending'),
    ...pagination
  })
});

const rejectPropertySchema = z.object({
  params: z.object({ id: mongoId }),
  body: z.object({
    rejectionReason: z.string()
      .min(10, 'Rejection reason must be at least 10 characters')
      .max(500)
  })
});

const bulkApproveSchema = z.object({
  body: z.object({
    ids: z.array(mongoId).min(1, 'Select at least one property').max(50)
  })
});

const rejectAgentSchema = z.object({
  params: z.object({ id: mongoId }),
  body: z.object({
    reason: z.string()
      .min(20, 'Rejection reason must be at least 20 characters')
      .max(500)
  })
});

const banUserSchema = z.object({
  params: z.object({ id: mongoId })
});

const geocodeSchema = z.object({
  query: z.object({
    address: z.string().min(5, 'Address too short').max(200)
  })
});

const agentPropertiesQuerySchema = z.object({
  query: z.object({
    status: z.enum(['pending','approved','rejected']).optional(),
    ...pagination
  })
});

module.exports = {
  registerBuyerSchema,
  registerAgentSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyOTPSchema,
  resendOTPSchema,
  createPropertySchema,
  updatePropertySchema,
  nearbyQuerySchema,
  searchQuerySchema,
  propertyIdParamSchema,
  createInquirySchema,
  getInquiriesSchema,
  createOrderSchema,
  adminGetPropertiesSchema,
  rejectPropertySchema,
  bulkApproveSchema,
  rejectAgentSchema,
  banUserSchema,
  geocodeSchema,
  agentPropertiesQuerySchema,
};
