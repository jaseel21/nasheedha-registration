import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IPaymentScreenshot {
  url: string;
  path: string;
  bucket: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  width?: number;
  height?: number;
  mimeType: string;
}

export interface IRegistration extends Document {
  registrationId: string;
  institutionName: string;
  phone: string;
  whatsappNo: string;
  paymentScreenshot: IPaymentScreenshot;
  feeAmount: number;
  status: "pending" | "verified" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const PaymentScreenshotSchema = new Schema<IPaymentScreenshot>(
  {
    url: { type: String, required: true },
    path: { type: String, required: true },
    bucket: { type: String, required: true },
    originalSizeBytes: { type: Number, required: true },
    compressedSizeBytes: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    mimeType: { type: String, required: true, default: "image/webp" },
  },
  { _id: false }
);

const RegistrationSchema = new Schema<IRegistration>(
  {
    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    institutionName: {
      type: String,
      required: [true, "Institution name is required"],
      trim: true,
      minlength: [2, "Institution name must be at least 2 characters"],
      maxlength: [200, "Institution name cannot exceed 200 characters"],
      index: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      index: true,
    },
    whatsappNo: {
      type: String,
      required: [true, "WhatsApp number is required"],
      trim: true,
    },
    paymentScreenshot: {
      type: PaymentScreenshotSchema,
      required: true,
    },
    feeAmount: {
      type: Number,
      default: 200,
    },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "registrations",
  }
);

export const Registration: Model<IRegistration> =
  mongoose.models.Registration ||
  mongoose.model<IRegistration>("Registration", RegistrationSchema);
