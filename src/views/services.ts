import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { connectDB } from "../config/connect.db"; 
import router from "../routes/productRoutes";
import { errorHandler, notFound } from "../middleware/validation";

dotenv.config();

const app = express();




app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', router);

app.get('/', (req: Request, res: Response) => {
  res.json({ 
    success: true,
    message: "🚀 Welcome to Products API with MongoDB!",
    version: "1.0.0",
    documentation: "/api/v1/health"
  });
});

app.use(notFound);
app.use(errorHandler);

process.on('SIGINT', async () => {
  console.log('🛑 Shutting down gracefully...');
  await connectDB();
  process.exit(0);
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🕒 Started at: ${new Date().toISOString()}`);
});

export default app;