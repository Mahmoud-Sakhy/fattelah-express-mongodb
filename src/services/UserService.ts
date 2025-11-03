import UserModel from "../models/UserModel";
import { IUser, UserRegistrationData } from "../types/IUser";
import { EmailService } from "./EmailService";

export interface IUserService {
  findAll(): Promise<IUser[]>;
  findById(id: string): Promise<IUser | null>;
  findByEmail(email: string, includePassword?: boolean): Promise<IUser | null>;
  create(userData: UserRegistrationData): Promise<IUser>;
  update(id: string, userData: Partial<IUser>): Promise<IUser | null>;
  delete(id: string): Promise<boolean>;
  verifyUser(email: string, code: string): Promise<boolean>;
  requestPasswordReset(email: string): Promise<string>;
  resetPassword(email: string, code: string, newPassword: string): Promise<boolean>;
}

export class UserService implements IUserService {
  private emailService: EmailService;

  constructor() {
    this.emailService = new EmailService();
  }

  async findAll(): Promise<IUser[]> {
    try {
      return await UserModel.find().sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching users: ${error}`);
    }
  }

  async findById(id: string): Promise<IUser | null> {
    try {
      if (!this.isValidObjectId(id)) return null;
      return await UserModel.findById(id);
    } catch (error) {
      throw new Error(`Error finding user: ${error}`);
    }
  }

  async findByEmail(email: string, includePassword: boolean = false): Promise<IUser | null> {
    try {
      let query = UserModel.findOne({ email: email.toLowerCase() });
      
      if (includePassword) {
        query = query.select("+password");
      }
      
      return await query;
    } catch (error) {
      throw new Error(`Error finding user by email: ${error}`);
    }
  }

  async create(userData: UserRegistrationData): Promise<IUser> {
    try {
      // التحقق من وجود المستخدم
      const existingUser = await this.findByEmail(userData.email);
      if (existingUser) {
        throw new Error("المستخدم موجود بالفعل");
      }

      // إنشاء كود التحقق
      const verificationCode = this.generateVerificationCode();
      const verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 دقيقة

      const user = new UserModel({
        ...userData,
        verificationCode,
        verificationCodeExpires,
        isVerified: false
      });

      const savedUser = await user.save();

      // إرسال كود التحقق (غير متزامن)
      this.emailService.sendVerificationEmail(userData.email, verificationCode)
        .catch(error => console.error("Failed to send verification email:", error));

      return savedUser;
    } catch (error: any) {
      if (error.code === 11000) {
        throw new Error("المستخدم موجود بالفعل");
      }
      throw new Error(`Error creating user: ${error.message}`);
    }
  }

  async update(id: string, userData: Partial<IUser>): Promise<IUser | null> {
    try {
      if (!this.isValidObjectId(id)) return null;
      return await UserModel.findByIdAndUpdate(
        id, 
        userData, 
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Error updating user: ${error}`);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      if (!this.isValidObjectId(id)) return false;
      const result = await UserModel.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      throw new Error(`Error deleting user: ${error}`);
    }
  }

  async verifyUser(email: string, code: string): Promise<boolean> {
    try {
      const user = await UserModel.findOne({ 
        email: email.toLowerCase(),
        verificationCode: code
      }).select("+verificationCode +verificationCodeExpires");

      if (!user) {
        throw new Error("كود التحقق غير صحيح");
      }

      if (user.verificationCodeExpires && user.verificationCodeExpires < new Date()) {
        throw new Error("كود التحقق منتهي الصلاحية");
      }

      user.isVerified = true;
      user.verificationCode = undefined;
      user.verificationCodeExpires = undefined;
      await user.save();

      return true;
    } catch (error) {
      throw new Error(`Error verifying user: ${error}`);
    }
  }

  async requestPasswordReset(email: string): Promise<string> {
    try {
      const user = await this.findByEmail(email);
      if (!user) {
        // لأسباب أمنية، لا نخبر المستخدم بأن الإيميل غير موجود
        return "إذا كان هذا البريد الإلكتروني مسجلاً، سيصلك كود الاستعادة";
      }

      if (!user.isVerified) {
        throw new Error("الحساب غير مفعل. يرجى تفعيل الحساب أولاً");
      }

      const resetCode = this.generateVerificationCode();
      const resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 دقائق

      await UserModel.updateOne(
        { email: email.toLowerCase() },
        { 
          resetPasswordCode: resetCode,
          resetPasswordCodeExpires: resetCodeExpires
        }
      );

      // إرسال بريد الاستعادة (غير متزامن)
      this.emailService.sendPasswordResetEmail(email, resetCode)
        .catch(error => console.error("Failed to send reset email:", error));

      return "إذا كان هذا البريد الإلكتروني مسجلاً، سيصلك كود الاستعادة";
    } catch (error) {
      throw new Error(`Error requesting password reset: ${error}`);
    }
  }

  async resetPassword(email: string, code: string, newPassword: string): Promise<boolean> {
    try {
      const user = await UserModel.findOne({ 
        email: email.toLowerCase(),
        resetPasswordCode: code
      }).select("+resetPasswordCode +resetPasswordCodeExpires +password");

      if (!user) {
        throw new Error("كود الاستعادة غير صحيح");
      }

      if (user.resetPasswordCodeExpires && user.resetPasswordCodeExpires < new Date()) {
        throw new Error("كود الاستعادة منتهي الصلاحية");
      }

      // ✅ تحديث كلمة المرور مباشرة (سيتم تشفيرها تلقائياً في middleware)
      user.password = newPassword;
      user.resetPasswordCode = undefined;
      user.resetPasswordCodeExpires = undefined;
      await user.save();

      return true;
    } catch (error) {
      throw new Error(`Error resetting password: ${error}`);
    }
  }

  private generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private isValidObjectId(id: string): boolean {
    return id.match(/^[0-9a-fA-F]{24}$/) !== null;
  }
}