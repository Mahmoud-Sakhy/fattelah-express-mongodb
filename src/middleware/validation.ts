import { Request, Response, NextFunction } from 'express';

export const validateProduct = (req: Request, res: Response, next: NextFunction): void => {
  const { name, price, category } = req.body;

  const errors: string[] = [];

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Product name is required and must be a non-empty string');
  }

  if (!price || isNaN(Number(price)) || Number(price) <= 0) {
    errors.push('Price is required and must be a positive number');
  }

  if (!category || typeof category !== 'string' || category.trim().length === 0) {
    errors.push('Category is required and must be a non-empty string');
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
    return;
  }

  next();
};

export const validateObjectId = (req: Request, res: Response, next: NextFunction): void => {
  const { id } = req.params;

  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    res.status(400).json({
      success: false,
      message: 'Invalid product ID format'
    });
    return;
  }

  next();
};

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', error);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
};

export const notFound = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
};export const validateRegistration = (req: Request, res: Response, next: NextFunction): void => {
  const { name, email, password, age, gender } = req.body;
  const errors: string[] = [];

  if (!name || name.length < 3) {
    errors.push("الاسم يجب أن يكون至少 3 أحرف");
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("البريد الإلكتروني غير صحيح");
  }

  if (!password || password.length < 6) {
    errors.push("كلمة المرور يجب أن تكون至少 6 أحرف");
  }

  if (!age || age < 18) {
    errors.push("العمر يجب أن يكون 18 سنة على الأقل");
  }

  if (gender && !["male", "female"].includes(gender)) {
    errors.push("الجنس يجب أن يكون ذكر أو أنثى");
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      message: "بيانات غير صحيحة",
      errors
    });
    return;
  }

  next();
};

export const validateLogin = (req: Request, res: Response, next: NextFunction): void => {
  const { email, password } = req.body;
  const errors: string[] = [];

  if (!email) {
    errors.push("البريد الإلكتروني مطلوب");
  }

  if (!password) {
    errors.push("كلمة المرور مطلوبة");
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      message: "بيانات غير صحيحة",
      errors
    });
    return;
  }

  next();
};

export const validateEmail = (req: Request, res: Response, next: NextFunction): void => {
  const { email } = req.body;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({
      success: false,
      message: "البريد الإلكتروني غير صحيح"
    });
    return;
  }

  next();
};

export const validateVerificationCode = (req: Request, res: Response, next: NextFunction): void => {
  const { email, code } = req.body;
  const errors: string[] = [];

  if (!email) {
    errors.push("البريد الإلكتروني مطلوب");
  }

  if (!code || code.length !== 6 || !/^\d+$/.test(code)) {
    errors.push("كود التحقق يجب أن يكون 6 أرقام");
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      message: "بيانات غير صحيحة",
      errors
    });
    return;
  }

  next();
};

export const validatePasswordReset = (req: Request, res: Response, next: NextFunction): void => {
  const { email, code, newPassword } = req.body;
  const errors: string[] = [];

  if (!email) {
    errors.push("البريد الإلكتروني مطلوب");
  }

  if (!code || code.length !== 6 || !/^\d+$/.test(code)) {
    errors.push("كود الاستعادة يجب أن يكون 6 أرقام");
  }

  if (!newPassword || newPassword.length < 6) {
    errors.push("كلمة المرور الجديدة يجب أن تكون至少 6 أحرف");
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      message: "بيانات غير صحيحة",
      errors
    });
    return;
  }

  next();
};