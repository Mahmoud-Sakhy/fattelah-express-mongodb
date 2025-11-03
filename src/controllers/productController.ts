import { Request, Response } from "express";
import { IProductsService } from '../services/ProductsService';
import { ProductFilters } from "../types/IProduct";

export class ProductController {
  constructor(private productsService: IProductsService) {}

  getAllProducts = async (req: Request, res: Response): Promise<void> => {
    try {
      const filterQuery = req.query.filter as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (filterQuery) {
        const products = await this.productsService.filterByQuery(filterQuery);
        res.json({
          success: true,
          data: products,
          total: Array.isArray(products) ? products.length : 0
        });
      } else {
        // ✅ استخدام الباجينيشن عندما لا يوجد filter
        const result = await this.productsService.findAllPaginated(page, limit);
        res.json({
          success: true,
          ...result
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error retrieving products",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // ✅ دالة الباجينيشن المنفصلة
  getAllProductsPaginated = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.productsService.findAllPaginated(page, limit);
      
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error retrieving paginated products",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // ✅ البحث مع الباجينيشن
  searchProductsPaginated = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.productsService.searchProductsPaginated(
        req.params.term, 
        page, 
        limit
      );
      
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error searching products",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // ✅ الفئات مع الباجينيشن
  getProductsByCategoryPaginated = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.productsService.findByCategoryPaginated(
        req.params.category, 
        page, 
        limit
      );
      
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching products by category",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // ✅ المنتجات المتوفرة مع الباجينيشن
  getProductsInStockPaginated = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.productsService.getProductsInStockPaginated(page, limit);
      
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching products in stock",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // ✅ الفلترة المتقدمة مع الباجينيشن
  advancedFilterPaginated = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, minPrice, maxPrice, category, inStock } = req.query;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const filters: ProductFilters = {
        name: name as string,
        minPrice: minPrice as string,
        maxPrice: maxPrice as string,
        category: category as string,
        inStock: inStock as string
      };

      const result = await this.productsService.advancedFilterPaginated(filters, page, limit);

      res.json({
        success: true,
        ...result,
        filters: {
          name: name || 'any',
          minPrice: minPrice || 'any',
          maxPrice: maxPrice || 'any',
          category: category || 'any',
          inStock: inStock || 'any'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error filtering products",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // ✅ الصفحة الرئيسية
  getHomePage = async (req: Request, res: Response): Promise<void> => {
    try {
      const homeData = await this.productsService.getHomePageData();
      
      res.json({
        success: true,
        message: "Welcome to our E-commerce API",
        ...homeData
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error loading home page",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  getProductById = async (req: Request, res: Response): Promise<void> => {
    try {
      const product = await this.productsService.findById(req.params.id);
      
      if (!product) {
        res.status(404).json({
          success: false,
          message: "Product not found"
        });
        return;
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error retrieving product",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  searchProducts = async (req: Request, res: Response): Promise<void> => {
    try {
      const products = await this.productsService.searchProducts(req.params.term);
      
      res.json({
        success: true,
        data: products,
        total: products.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error searching products",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  getProductsByCategory = async (req: Request, res: Response): Promise<void> => {
    try {
      const products = await this.productsService.findByCategory(req.params.category);
      
      res.json({
        success: true,
        data: products,
        total: products.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching products by category",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  getProductsInStock = async (req: Request, res: Response): Promise<void> => {
    try {
      const products = await this.productsService.getProductsInStock();
      
      res.json({
        success: true,
        data: products,
        total: products.length
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching products in stock",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  advancedFilter = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, minPrice, maxPrice, category, inStock } = req.query;
      
      const filters: ProductFilters = {
        name: name as string,
        minPrice: minPrice as string,
        maxPrice: maxPrice as string,
        category: category as string,
        inStock: inStock as string
      };

      const products = await this.productsService.advancedFilter(filters);

      res.json({
        success: true,
        data: {
          total: products.length,
          filters: {
            name: name || 'any',
            minPrice: minPrice || 'any',
            maxPrice: maxPrice || 'any',
            category: category || 'any',
            inStock: inStock || 'any'
          },
          products
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error filtering products",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  createProduct = async (req: Request, res: Response): Promise<void> => {
    try {
      const newProduct = await this.productsService.create(req.body);
      
      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: newProduct
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: "Error creating product",
        error: error.message
      });
    }
  }

  updateProduct = async (req: Request, res: Response): Promise<void> => {
    try {
      const updatedProduct = await this.productsService.update(req.params.id, req.body);
      
      if (!updatedProduct) {
        res.status(404).json({
          success: false,
          message: "Product not found"
        });
        return;
      }

      res.json({
        success: true,
        message: "Product updated successfully",
        data: updatedProduct
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error updating product",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  deleteProduct = async (req: Request, res: Response): Promise<void> => {
    try {
      const deleted = await this.productsService.delete(req.params.id);
      
      if (!deleted) {
        res.status(404).json({
          success: false,
          message: "Product not found"
        });
        return;
      }

      res.json({
        success: true,
        message: "Product deleted successfully"
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error deleting product",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}

export default ProductController;