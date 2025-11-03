import { Request, Response } from "express";
import { IUserService } from "../services/UserService";

export class VerificationController {
  constructor(private userService: IUserService) {}

  sendVerificationCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.body;

      const message = await this.userService.requestPasswordReset(email); // إعادة استخدام نفس المنطق

      res.json({
        success: true,
        message
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "فشل في إرسال كود التحقق",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  verifyCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, code } = req.body;

      await this.userService.verifyUser(email, code);

      res.json({
        success: true,
        message: "تم تفعيل الحساب بنجاح",
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "فشل في تفعيل الحساب",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  requestPasswordReset = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.body;

      const message = await this.userService.requestPasswordReset(email);

      res.json({
        success: true,
        message
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "فشل في طلب استعادة كلمة المرور",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, code, newPassword } = req.body;

      await this.userService.resetPassword(email, code, newPassword);

      res.json({
        success: true,
        message: "تم تغيير كلمة المرور بنجاح"
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "فشل في تغيير كلمة المرور",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export default VerificationController;