import { Document } from "mongoose";
import mongoose from "mongoose";

export interface IProduct extends Document {
  name: string;
  price: number;
  category: string; 
  description?: string;
  image?: string;
  inStock: boolean;
  categoryRef?: mongoose.Types.ObjectId; 
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilters {
  name?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  category?: string;
  inStock?: string | boolean;
}