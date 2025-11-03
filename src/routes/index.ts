import { Router } from 'express';
import productRoutes from './productRoutes';

const router = Router();

router.use('/products', productRoutes);

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

export default router;