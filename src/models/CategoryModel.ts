import mongoose, { Schema } from 'mongoose';
import { ICategory } from '../types/ICategory';


const CategorySchema: Schema = new Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters']
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  image: {
    type: String,
    default: 'https://via.placeholder.com/150'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  productCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Update product count when products are added/removed
CategorySchema.methods.updateProductCount = async function() {
  const ProductModel = mongoose.model('Product');
  const count = await ProductModel.countDocuments({ category: this.name });
  this.productCount = count;
  await this.save();
};

export default mongoose.model<ICategory>('Category', CategorySchema);