import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { IUserService } from "./UserService";
import { AuthResponse, UserLoginData } from "../types/IUser";

export interface IAuthService {
  login(loginData: UserLoginData): Promise<AuthResponse>;
  generateToken(user: any): string;
  verifyToken(token: string): any;
  hashPassword(password: string): Promise<string>;
  comparePassword(password: string, hashedPassword: string): Promise<boolean>;
}

export class AuthService implements IAuthService {
  private userService: IUserService;
  private jwtSecret: string;

  constructor(userService: IUserService) {
    this.userService = userService;
    this.jwtSecret = process.env.JWT_SECRET || "fallback-secret-key";
  }

  async login(loginData: UserLoginData): Promise<AuthResponse> {
    try {
      const { email, password } = loginData;

      // جلب المستخدم مع كلمة المرور
      const user = await this.userService.findByEmail(email);
      if (!user) {
        throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة");
      }

      // التحقق من تفعيل الحساب
      if (!user.isVerified) {
        throw new Error("الحساب غير مفعل. يرجى تفعيل حسابك أولاً");
      }

      // التحقق من كلمة المرور
      const isPasswordValid = await this.comparePassword(password, user.password);
      if (!isPasswordValid) {
        throw new Error("البريد الإلكتروني أو كلمة المرور غير صحيحة");
      }

      // إنشاء التوكن
      const token = this.generateToken({
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      });

      return {
        success: true,
        message: "تم تسجيل الدخول بنجاح",
        data: {
          user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            gender: user.gender,
            role: user.role,
            isVerified: user.isVerified,
            createdAt: user.createdAt
          },
          token
        }
      };
    } catch (error) {
      throw new Error(`Login failed: ${error}`);
    }
  }

  generateToken(payload: any): string {
    return jwt.sign(payload, this.jwtSecret, { expiresIn: "7d" });
  }

  verifyToken(token: string): any {
    try {
      return jwt.verify(token, this.jwtSecret);
    } catch (error) {
      throw new Error("Invalid token");
    }
  }

  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 12);
  }

  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }
}