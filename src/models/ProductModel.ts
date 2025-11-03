import mongoose, { Schema, Document } from 'mongoose';
import { IProduct } from '../types/IProduct';



const ProductSchema: Schema = new Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    trim: true,
    index: true // ✅ فهرس للبحث السريع
  },
  categoryRef: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    index: true
  },
  description: {
    type: String,
    default: 'No description available',
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  image: {
    type: String,
    default: 'https://via.placeholder.com/150'
  },
  inStock: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// ✅ تحديث عدد المنتجات في الفئة عند إنشاء منتج جديد
ProductSchema.post('save', async function() {
  const CategoryModel = mongoose.model('Category');
  await CategoryModel.findOneAndUpdate(
    { name: this.category },
    { $inc: { productCount: 1 } }
  );
});

// ✅ تحديث عدد المنتجات في الفئة عند حذف منتج
ProductSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    const CategoryModel = mongoose.model('Category');
    await CategoryModel.findOneAndUpdate(
      { name: doc.category },
      { $inc: { productCount: -1 } }
    );
  }
});

export default mongoose.model<IProduct>('Product', ProductSchema);