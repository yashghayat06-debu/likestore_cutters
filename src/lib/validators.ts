import { z } from "zod";

export const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;

export const INDIAN_PHONE_REGEX = /^(?:\+91[\s-]?)?[6-9][0-9]{9}$/;

export const RAZORPAY_PAYMENT_REF_REGEX =
  /^(?:pay_[A-Za-z0-9]{10,24}|[0-9]{12}|(?=.*\d)[A-Za-z0-9_-]{10,40})$/;

export const razorpayPaymentRefSchema = z
  .string()
  .trim()
  .min(10, "Enter a valid Razorpay Payment ID (pay_...) or 12-digit UPI UTR")
  .max(120, "Payment reference cannot exceed 120 characters")
  .regex(
    RAZORPAY_PAYMENT_REF_REGEX,
    "Enter a valid Razorpay Payment ID (e.g. pay_Q1abcXYZ123456) or 12-digit UPI UTR reference"
  );

export const gstinSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(GSTIN_REGEX, "Enter a valid 15-character Indian GSTIN (e.g. 07AABCU9603R1ZM)");

export const optionalGstinSchema = z
  .string()
  .trim()
  .toUpperCase()
  .refine((val) => val === "" || GSTIN_REGEX.test(val), {
    message: "Enter a valid 15-character Indian GSTIN",
  })
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

export const pincodeSchema = z
  .string()
  .trim()
  .regex(PINCODE_REGEX, "Enter a valid 6-digit Indian PIN code");

export const phoneSchema = z
  .string()
  .trim()
  .regex(INDIAN_PHONE_REGEX, "Enter a valid 10-digit Indian mobile number");

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(3, "Enter email or 10-digit mobile number").optional(),
    email: z.string().trim().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    portal: z.enum(["CUSTOMER", "ADMIN"]).optional(),
  })
  .refine((data) => Boolean(data.identifier?.trim() || data.email?.trim()), {
    message: "Enter email address or registered mobile number",
    path: ["identifier"],
  });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name is required"),
    email: z.string().trim().email("Enter a valid email address"),
    phone: phoneSchema,
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Please confirm your password").optional(),
    companyName: z.string().trim().optional(),
    gstin: optionalGstinSchema,
  })
  .refine(
    (data) =>
      data.confirmPassword === undefined || data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid registered email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Invalid reset token"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "Enter your current password"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

export const otpRequestSchema = z.object({
  phone: phoneSchema,
});

export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.string().trim().regex(/^[0-9]{6}$/, "Enter the 6-digit OTP code"),
});

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Recipient name is required"),
  phone: phoneSchema,
  line1: z.string().trim().min(5, "Address line 1 is required"),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: pincodeSchema,
});

export const checkoutItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(500),
});

export const checkoutPayloadSchema = z.object({
  customerName: z.string().trim().min(2),
  customerEmail: z.string().trim().email(),
  customerPhone: phoneSchema,
  companyName: z.string().trim().optional(),
  gstin: optionalGstinSchema,
  shippingAddress: shippingAddressSchema,
  items: z.array(checkoutItemSchema).min(1, "Cart cannot be empty"),
  paymentMethod: z.enum(["RAZORPAY", "RAZORPAY_LINK", "COD"]),
  paymentReference: z
    .string()
    .trim()
    .max(120, "Payment reference cannot exceed 120 characters")
    .optional(),
  couponCode: z.string().trim().toUpperCase().optional(),
});

export const orderPaymentReferenceSchema = z.object({
  paymentReference: razorpayPaymentRefSchema,
  customerEmail: z.string().trim().email("Enter a valid billing email").optional(),
});

export const wholesaleInquirySchema = z.object({
  contactName: z.string().trim().min(2, "Contact name is required"),
  companyName: z.string().trim().min(2, "Company / Workshop name is required"),
  gstin: optionalGstinSchema,
  phone: phoneSchema,
  email: z.string().trim().email("Valid business email is required"),
  requirementsText: z
    .string()
    .trim()
    .min(15, "Please provide tool codes, grades, or quantities needed"),
});

export const orderTrackQuerySchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^#?(LSC|HMR)[0-9]{4,}$/,
      "Enter a valid order number (e.g. #LSC1001)"
    ),
  contact: z.string().trim().min(4, "Enter registered email or phone"),
});

export const productReviewSchema = z.object({
  productId: z.string().min(1),
  userName: z.string().trim().min(2, "Your name is required"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Please write a short review").max(1000),
});

export const restockAlertSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  email: z.string().trim().email("Enter a valid email address"),
});

export const accountProfileSchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  phone: phoneSchema.optional(),
  companyName: z.string().trim().optional(),
  gstin: optionalGstinSchema,
});

export const couponValidateSchema = z.object({
  code: z.string().trim().toUpperCase().min(2, "Enter a coupon code"),
  subtotal: z.number().min(0),
  customerEmail: z.string().trim().email().optional(),
  customerPhone: z.string().trim().optional(),
});

export const razorpayVerifySchema = z.object({
  orderNumber: z.string().min(1).optional(),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export const adminVariantInputSchema = z
  .object({
    id: z.string().optional(),
    sku: z
      .string()
      .trim()
      .min(2, "SKU is required")
      .max(64, "SKU too long")
      .transform((v) => v.toUpperCase()),
    optionName: z.string().trim().min(1, "Option name is required").max(60),
    optionValue: z.string().trim().min(1, "Option value is required").max(80),
    price: z.coerce.number().positive("Price must be greater than 0"),
    mrp: z.coerce.number().positive("MRP must be greater than 0"),
    stockQty: z.coerce.number().int().min(0, "Stock cannot be negative"),
  })
  .refine((val) => val.mrp >= val.price, {
    message: "MRP must be greater than or equal to Price",
    path: ["mrp"],
  });

export const productDocumentSchema = z.object({
  name: z.string().trim().min(1, "Document name is required").max(160),
  url: z.string().trim().min(1, "Document URL is required"),
});

export const adminProductPayloadSchema = z
  .object({
    title: z.string().trim().min(3, "Product title must be at least 3 characters"),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required")
      .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens"),
    skuPrefix: z.string().trim().min(2, "SKU prefix is required").transform((v) => v.toUpperCase()),
    description: z.string().trim().min(10, "Product description is required"),
    vendorTag: z.string().trim().min(2, "Vendor tag is required"),
    hsnCode: z.string().trim().min(4, "Valid 4-8 digit HSN code required").max(12),
    gstRate: z.coerce.number().min(0).max(28),
    brandId: z.string().min(1, "Brand is required"),
    categoryId: z.string().min(1, "Category is required"),
    specs: z.record(z.string().trim().min(1), z.string().trim().min(1)),
    images: z.array(z.string().trim().min(1)).default([]),
    documents: z.array(productDocumentSchema).default([]),
    isNewArrival: z.boolean().default(false),
    isFeatured: z.boolean().default(false),
    variants: z.array(adminVariantInputSchema).min(1, "Add at least one variant row"),
  })
  .refine((data) => data.images.length > 0 || data.documents.length > 0, {
    message: "Attach at least one product image (JPG/PNG/WebP/SVG) or PDF datasheet",
    path: ["images"],
  });

export const adminVariantPatchSchema = z
  .object({
    stockQty: z.coerce.number().int().min(0, "Stock cannot be negative").optional(),
    price: z.coerce.number().positive("Price must be greater than 0").optional(),
    mrp: z.coerce.number().positive("MRP must be greater than 0").optional(),
  })
  .refine((d) => d.stockQty !== undefined || d.price !== undefined || d.mrp !== undefined, {
    message: "Provide at least one field to update",
  });

export const adminOrderPatchSchema = z.object({
  fulfillmentStatus: z
    .enum([
      "PENDING_PAYMENT",
      "CONFIRMED",
      "PACKED",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  paymentStatus: z
    .enum(["PENDING", "PAID", "FAILED", "REFUNDED", "PARTIALLY_REFUNDED"])
    .optional(),
  courierName: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  awbNumber: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length > 0 ? v.toUpperCase() : null)),
});

export const adminRefundSchema = z.object({
  amount: z.coerce.number().positive("Refund amount must be positive"),
  reason: z.string().trim().min(3, "Refund reason is required").max(300),
  restockItems: z.boolean().default(false),
});

export const adminCategoryPayloadSchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  imageUrl: z.string().trim().min(1, "Image URL is required"),
  parentId: z.string().trim().nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

export const adminBrandPayloadSchema = z.object({
  name: z.string().trim().min(2, "Brand name is required").max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  logoUrl: z.string().trim().min(1, "Logo URL is required"),
  description: z.string().trim().optional(),
});

export const adminBannerPayloadSchema = z.object({
  badge: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(160),
  subtitle: z.string().trim().min(5).max(350),
  ctaLabel: z.string().trim().min(2).max(60),
  ctaHref: z.string().trim().min(1),
  secondaryLabel: z.string().trim().optional().nullable(),
  secondaryHref: z.string().trim().optional().nullable(),
  imageUrl: z.string().trim().min(1),
  themeBg: z.string().trim().min(4).default("#111827"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const adminSettingsPayloadSchema = z.object({
  shippingConfig: z.object({
    tier1Max: z.coerce.number().min(0),
    baseFeeUnder500: z.coerce.number().min(0),
    midTierFee: z.coerce.number().min(0),
    freeThreshold: z.coerce.number().min(0),
    standardLabel: z.string().trim().min(2).max(60),
    freeLabel: z.string().trim().min(2).max(60),
  }),
  siteContent: z.object({
    brandName: z.string().trim().min(2).max(80),
    legalCompanyName: z.string().trim().min(2).max(120),
    sellerGstin: z.string().trim().min(15).max(15),
    warehouseState: z.string().trim().min(2).max(60),
    address: z.string().trim().min(5).max(240),
    phone: z.string().trim().min(6).max(30),
    email: z.string().trim().email(),
    whatsappNumber: z.string().trim().min(8).max(20),
    operatingHours: z.string().trim().min(3).max(120),
    announcementText: z.string().trim().min(3).max(200),
    announcementCode: z.string().trim().min(2).max(30),
    razorpayPaymentLink: z
      .string()
      .trim()
      .url("Enter a valid https:// Razorpay payment link")
      .refine(
        (u) => {
          try {
            const parsed = new URL(u);
            return (
              parsed.protocol === "https:" &&
              (parsed.hostname === "razorpay.me" ||
                parsed.hostname.endsWith(".razorpay.me") ||
                parsed.hostname === "rzp.io")
            );
          } catch {
            return false;
          }
        },
        "Payment link must use https://razorpay.me/... or https://rzp.io/..."
      )
      .optional()
      .default("https://razorpay.me/@LIKEDESIGNCUTTERS"),
  }),
});

export const adminCustomerPatchSchema = z.object({
  isActive: z.boolean(),
});

export const adminWholesalePatchSchema = z.object({
  status: z.enum(["NEW", "QUOTED", "CLOSED"]),
});

export const adminCouponPayloadSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2, "Coupon code must be at least 2 characters")
      .max(30)
      .regex(/^[A-Z0-9_-]+$/i, "Use letters, numbers, hyphens, or underscores only")
      .transform((v) => v.toUpperCase()),
    discountType: z.enum(["FLAT", "PERCENT"]),
    value: z.coerce.number().positive("Discount value must be greater than 0"),
    minOrderValue: z.coerce.number().min(0, "Minimum order cannot be negative"),
    isFirstOrderOnly: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => !(data.discountType === "PERCENT" && data.value > 100),
    {
      message: "Percentage discount cannot exceed 100%",
      path: ["value"],
    }
  );

export const adminCsvRowSchema = z
  .object({
    title: z.string().trim().min(3, "Missing or short title"),
    brand: z.string().trim().min(2, "Missing brand"),
    category: z.string().trim().min(2, "Missing category"),
    sku: z
      .string()
      .trim()
      .min(2, "Missing SKU")
      .transform((v) => v.toUpperCase()),
    option_name: z.string().trim().min(1, "Missing option_name"),
    option_value: z.string().trim().min(1, "Missing option_value"),
    price: z.coerce.number().positive("Price must be > 0"),
    mrp: z.coerce.number().positive("MRP must be > 0"),
    stock_qty: z.coerce.number().int().min(0, "stock_qty must be >= 0"),
    hsn_code: z.string().trim().min(4, "Valid hsn_code required"),
    gst_rate: z.coerce.number().min(0).max(28),
  })
  .refine((row) => row.mrp >= row.price, {
    message: "mrp must be >= price",
    path: ["mrp"],
  });
