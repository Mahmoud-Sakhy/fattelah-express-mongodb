import { Request, Response } from "express";
import { IUserService } from "../services/UserService";
import { IAuthService } from "../services/AuthService";
import { UserRegistrationData } from "../types/IUser";

export class AuthController {
  private userService: IUserService;
  private authService: IAuthService;

  constructor(userService: IUserService, authService: IAuthService) {
    this.userService = userService;
    this.authService = authService;
  }

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const userData: UserRegistrationData = req.body;

      // تشفير كلمة المرور قبل الحفظ
      userData.password = await this.authService.hashPassword(userData.password);

      const user = await this.userService.create(userData);

      res.status(201).json({
        success: true,
        message: "تم التسجيل بنجاح! يرجى تفعيل حسابك باستخدام الكود المرسل إلى بريدك الإلكتروني",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          isVerified: user.isVerified,
        },
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "فشل في عملية التسجيل",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.authService.login(req.body);

      // تعيين التوكن في الكوكي
      res.cookie("token", result.data?.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // سبع أيام
      });

      res.json(result);
    } catch (error) {
      res.status(401).json({
        success: false,
        message: "فشل في تسجيل الدخول",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      res.json({
        success: true,
        message: "تم تسجيل الخروج بنجاح",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "فشل في تسجيل الخروج",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      // req.user تم تعيينه في middleware المصادقة
      const user = await this.userService.findById((req as any).user.id);
      
      if (!user) {
        res.status(404).json({
          success: false,
          message: "المستخدم غير موجود"
        });
        return;
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "فشل في جلب بيانات الملف الشخصي",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export default AuthController;