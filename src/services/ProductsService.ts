import ProductModel from "../models/ProductModel";
import { IProduct, ProductFilters } from "../types/IProduct";
import { ICategory } from "../types/ICategory";

// ✅ واجهة جديدة للباجينيشن
export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface IProductsService {
  // الوظائف الأساسية
  findAll(): Promise<IProduct[]>;
  findById(id: string): Promise<IProduct | null>;
  filterByQuery(filterQuery?: string): Promise<IProduct[] | Partial<IProduct>[]>;
  create(productData: Omit<IProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<IProduct>;
  update(id: string, productData: Partial<IProduct>): Promise<IProduct | null>;
  delete(id: string): Promise<boolean>;
  searchProducts(searchTerm: string): Promise<IProduct[]>;
  findByCategory(category: string): Promise<IProduct[]>;
  getProductsInStock(): Promise<IProduct[]>;
  advancedFilter(filters: ProductFilters): Promise<IProduct[]>;
  
  // ✅ وظائف الباجينيشن
  findAllPaginated(page?: number, limit?: number): Promise<PaginationResult<IProduct>>;
  searchProductsPaginated(searchTerm: string, page?: number, limit?: number): Promise<PaginationResult<IProduct>>;
  findByCategoryPaginated(category: string, page?: number, limit?: number): Promise<PaginationResult<IProduct>>;
  getProductsInStockPaginated(page?: number, limit?: number): Promise<PaginationResult<IProduct>>;
  advancedFilterPaginated(filters: ProductFilters, page?: number, limit?: number): Promise<PaginationResult<IProduct>>;
  
  // ✅ وظائف الصفحة الرئيسية
  getHomePageData(): Promise<{
    featuredProducts: IProduct[];
    newArrivals: IProduct[];
    popularCategories: ICategory[];
    stats: {
      totalProducts: number;
      totalCategories: number;
      availableProducts: number;
    };
  }>;
}

export class ProductsService implements IProductsService {
  // ... الوظائف الأساسية الموجودة (findAll, findById, etc.)

  // ✅ الباجينيشن لجميع المنتجات
  async findAllPaginated(page: number = 1, limit: number = 10): Promise<PaginationResult<IProduct>> {
    try {
      const skip = (page - 1) * limit;
      
      const [products, total] = await Promise.all([
        ProductModel.find()
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ProductModel.countDocuments()
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: products,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };
    } catch (error) {
      throw new Error(`Error fetching paginated products: ${error}`);
    }
  }

  // ✅ الباجينيشن للبحث
  async searchProductsPaginated(searchTerm: string, page: number = 1, limit: number = 10): Promise<PaginationResult<IProduct>> {
    try {
      const skip = (page - 1) * limit;
      
      const [products, total] = await Promise.all([
        ProductModel.find({
          $or: [
            { name: { $regex: searchTerm, $options: 'i' } },
            { description: { $regex: searchTerm, $options: 'i' } },
            { category: { $regex: searchTerm, $options: 'i' } }
          ]
        })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ProductModel.countDocuments({
          $or: [
            { name: { $regex: searchTerm, $options: 'i' } },
            { description: { $regex: searchTerm, $options: 'i' } },
            { category: { $regex: searchTerm, $options: 'i' } }
          ]
        })
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: products,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };
    } catch (error) {
      throw new Error(`Error searching paginated products: ${error}`);
    }
  }

  // ✅ الباجينيشن للفئات
  async findByCategoryPaginated(category: string, page: number = 1, limit: number = 10): Promise<PaginationResult<IProduct>> {
    try {
      const skip = (page - 1) * limit;
      
      const [products, total] = await Promise.all([
        ProductModel.find({ 
          category: { $regex: category, $options: 'i' } 
        })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ProductModel.countDocuments({ 
          category: { $regex: category, $options: 'i' } 
        })
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: products,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };
    } catch (error) {
      throw new Error(`Error fetching paginated category products: ${error}`);
    }
  }

  // ✅ الباجينيشن للمنتجات المتوفرة
  async getProductsInStockPaginated(page: number = 1, limit: number = 10): Promise<PaginationResult<IProduct>> {
    try {
      const skip = (page - 1) * limit;
      
      const [products, total] = await Promise.all([
        ProductModel.find({ inStock: true })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ProductModel.countDocuments({ inStock: true })
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: products,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };
    } catch (error) {
      throw new Error(`Error fetching paginated products in stock: ${error}`);
    }
  }

  // ✅ الباجينيشن للفلترة المتقدمة
  async advancedFilterPaginated(filters: ProductFilters, page: number = 1, limit: number = 10): Promise<PaginationResult<IProduct>> {
    try {
      const skip = (page - 1) * limit;
      const query: any = {};

      if (filters.name) {
        query.name = { $regex: filters.name, $options: 'i' };
      }

      if (filters.category) {
        query.category = { $regex: filters.category, $options: 'i' };
      }

      if (filters.minPrice || filters.maxPrice) {
        query.price = {};
        if (filters.minPrice) query.price.$gte = Number(filters.minPrice);
        if (filters.maxPrice) query.price.$lte = Number(filters.maxPrice);
      }

      if (filters.inStock !== undefined) {
        query.inStock = filters.inStock === 'true' || filters.inStock === true;
      }

      const [products, total] = await Promise.all([
        ProductModel.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ProductModel.countDocuments(query)
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data: products,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      };
    } catch (error) {
      throw new Error(`Error in advanced filter paginated: ${error}`);
    }
  }

  // ✅ بيانات الصفحة الرئيسية
  async getHomePageData(): Promise<{
    featuredProducts: IProduct[];
    newArrivals: IProduct[];
    popularCategories: ICategory[];
    stats: {
      totalProducts: number;
      totalCategories: number;
      availableProducts: number;
    };
  }> {
    try {
      const CategoryModel = (await import('../models/CategoryModel')).default;
      
      const [
        featuredProducts,
        newArrivals,
        popularCategories,
        totalProducts,
        totalCategories,
        availableProducts
      ] = await Promise.all([
        // ✅ المنتجات المميزة (في المخزون وسعر معقول)
        ProductModel.find({ 
          inStock: true,
          price: { $gte: 50, $lte: 1000 }
        })
          .sort({ price: -1 })
          .limit(8),
        
        // ✅ أحدث المنتجات
        ProductModel.find()
          .sort({ createdAt: -1 })
          .limit(6),
        
        // ✅ الفئات الأكثر شيوعاً
        CategoryModel.find({ isActive: true })
          .sort({ productCount: -1 })
          .limit(6),
        
        // ✅ الإحصائيات
        ProductModel.countDocuments(),
        CategoryModel.countDocuments({ isActive: true }),
        ProductModel.countDocuments({ inStock: true })
      ]);

      return {
        featuredProducts,
        newArrivals,
        popularCategories,
        stats: {
          totalProducts,
          totalCategories,
          availableProducts
        }
      };
    } catch (error) {
      throw new Error(`Error fetching home page data: ${error}`);
    }
  }

  // ... باقي الوظائف الأساسية (findAll, findById, create, update, delete, etc.)
  async findAll(): Promise<IProduct[]> {
    try {
      return await ProductModel.find().sort({ createdAt: -1 });
    } catch (error) {
      throw new Error(`Error fetching products: ${error}`);
    }
  }

  async findById(id: string): Promise<IProduct | null> {
    try {
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return null;
      }
      return await ProductModel.findById(id);
    } catch (error) {
      throw new Error(`Error finding product: ${error}`);
    }
  }

  async filterByQuery(filterQuery?: string): Promise<IProduct[] | Partial<IProduct>[]> {
    try {
      if (!filterQuery?.trim()) {
        return await this.findAll();
      }

      const propertiesToFilter = filterQuery.split(',')
        .map(prop => prop.trim())
        .filter(prop => prop.length > 0);
      
      if (propertiesToFilter.length === 0) {
        return await this.findAll();
      }

      const products = await this.findAll();
      
      return products.map(product => {
        const filteredProduct: Partial<IProduct> = {};
        
        propertiesToFilter.forEach(property => {
          const key = property as keyof IProduct;
          if (key in product) {
            (filteredProduct as any)[key] = product[key];
          }
        });
        
        if (!propertiesToFilter.includes('id') && product._id) {
          filteredProduct._id = product._id;
        }
        
        return filteredProduct;
      });
    } catch (error) {
      throw new Error(`Error filtering products: ${error}`);
    }
  }

  async create(productData: Omit<IProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<IProduct> {
    try {
      const product = new ProductModel(productData);
      return await product.save();
    } catch (error) {
      throw new Error(`Error creating product: ${error}`);
    }
  }

  async update(id: string, productData: Partial<IProduct>): Promise<IProduct | null> {
    try {
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return null;
      }
      
      return await ProductModel.findByIdAndUpdate(
        id, 
        { ...productData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Error updating product: ${error}`);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return false;
      }
      
      const result = await ProductModel.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      throw new Error(`Error deleting product: ${error}`);
    }
  }

  async searchProducts(searchTerm: string): Promise<IProduct[]> {
    try {
      return await ProductModel.find({
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { category: { $regex: searchTerm, $options: 'i' } }
        ]
      });
    } catch (error) {
      throw new Error(`Error searching products: ${error}`);
    }
  }

  async findByCategory(category: string): Promise<IProduct[]> {
    try {
      return await ProductModel.find({ 
        category: { $regex: category, $options: 'i' } 
      });
    } catch (error) {
      throw new Error(`Error finding products by category: ${error}`);
    }
  }

  async getProductsInStock(): Promise<IProduct[]> {
    try {
      return await ProductModel.find({ inStock: true });
    } catch (error) {
      throw new Error(`Error fetching products in stock: ${error}`);
    }
  }

  async advancedFilter(filters: ProductFilters): Promise<IProduct[]> {
    try {
      const query: any = {};

      if (filters.name) {
        query.name = { $regex: filters.name, $options: 'i' };
      }

      if (filters.category) {
        query.category = { $regex: filters.category, $options: 'i' };
      }

      if (filters.minPrice || filters.maxPrice) {
        query.price = {};
        if (filters.minPrice) query.price.$gte = Number(filters.minPrice);
        if (filters.maxPrice) query.price.$lte = Number(filters.maxPrice);
      }

      if (filters.inStock !== undefined) {
        query.inStock = filters.inStock === 'true' || filters.inStock === true;
      }

      return await ProductModel.find(query);
    } catch (error) {
      throw new Error(`Error in advanced filter: ${error}`);
    }
  }
}