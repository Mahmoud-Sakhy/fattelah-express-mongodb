import { Request, Response } from "express";
import { IUserService } from "../services/UserService";

export class UserController {
  constructor(private userService: IUserService) {}

  getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const users = await this.userService.findAll();
      
      res.json({
        success: true,
        data: {
          users,
          count: users.length
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "فشل في جلب بيانات المستخدمين",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
      const user = await this.userService.findById(req.params.id);
      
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
        message: "فشل في جلب بيانات المستخدم",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const updatedUser = await this.userService.update(req.params.id, req.body);
      
      if (!updatedUser) {
        res.status(404).json({
          success: false,
          message: "المستخدم غير موجود"
        });
        return;
      }

      res.json({
        success: true,
        message: "تم تحديث بيانات المستخدم بنجاح",
        data: updatedUser
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "فشل في تحديث بيانات المستخدم",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const deleted = await this.userService.delete(req.params.id);
      
      if (!deleted) {
        res.status(404).json({
          success: false,
          message: "المستخدم غير موجود"
        });
        return;
      }

      res.json({
        success: true,
        message: "تم حذف المستخدم بنجاح"
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "فشل في حذف المستخدم",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export default UserController;