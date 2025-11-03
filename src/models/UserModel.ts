import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";
import { IUser } from "../types/IUser";

const userSchema = new Schema<IUser>(
  {
    name: { 
      type: String, 
      required: [true, "الاسم مطلوب"],
      trim: true,
      minlength: [3, "الاسم يجب أن يكون至少 3 أحرف"],
      maxlength: [50, "الاسم لا يمكن أن يتجاوز 50 حرف"]
    },
    age: { 
      type: Number, 
      required: [true, "العمر مطلوب"],
      min: [18, "العمر يجب أن يكون 18 سنة على الأقل"],
      max: [120, "العمر غير صحيح"]
    },
    email: { 
      type: String, 
      required: [true, "البريد الإلكتروني مطلوب"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "البريد الإلكتروني غير صحيح"]
    },
    gender: { 
      type: String, 
      enum: {
        values: ["male", "female"],
        message: "الجنس يجب أن يكون ذكر أو أنثى"
      },
      default: "male"
    },
    password: { 
      type: String, 
      required: [true, "كلمة المرور مطلوبة"],
      minlength: [6, "كلمة المرور يجب أن تكون至少 6 أحرف"],
      select: false
    },
    role: {
      type: String, 
      enum: ['user', 'admin'],
      default: "user"
    },
    isVerified: { 
      type: Boolean, 
      default: false 
    },
    verificationCode: { 
      type: String,
      select: false
    },
    verificationCodeExpires: { 
      type: Date,
      select: false
    },
    resetPasswordCode: { 
      type: String,
      select: false
    },
    resetPasswordCodeExpires: { 
      type: Date,
      select: false
    }
  },
  { 
    timestamps: true,
    toJSON: {
      transform: function(doc, ret) {
        const { password, verificationCode, verificationCodeExpires, resetPasswordCode, resetPasswordCodeExpires, ...safeRet } = ret;
        return safeRet;
      }
    }
  }
);

userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

userSchema.pre("findOneAndUpdate", async function(next) {
  const update: any = this.getUpdate();
  
  if (update.password) {
    try {
      const salt = await bcrypt.genSalt(12);
      update.password = await bcrypt.hash(update.password, salt);
      this.setUpdate(update);
    } catch (error: any) {
      return next(error);
    }
  }
  next();
});

userSchema.index({ email: 1 });
userSchema.index({ isVerified: 1 });
userSchema.index({ createdAt: -1 });

export default mongoose.model<IUser>("User", userSchema);