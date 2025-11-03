import { Document, Types } from "mongoose";

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  age: number;
  email: string;
  gender: "male" | "female";
  password: string;
  role: "user" | "admin";
  isVerified: boolean;
  verificationCode?: string; 
  verificationCodeExpires?: Date; 
  resetPasswordCode?: string; 
  resetPasswordCodeExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}
export interface UserRegistrationData {
  name: string;
  age: number;
  email: string;
  gender: "male" | "female";
  password: string;
  role?: "user" | "admin";
}

export interface UserLoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: string;
      name: string;
      email: string;
      gender: string;
      role: string;
      isVerified: boolean;
      createdAt: Date;
    };
    token: string;
  };
}

export interface VerificationData {
  email: string;
  code: string;
}

export interface PasswordResetData {
  email: string;
  code: string;
  newPassword: string;
}