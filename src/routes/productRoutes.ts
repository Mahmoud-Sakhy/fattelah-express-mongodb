import { Router } from 'express';
import { ProductsService } from '../services/ProductsService';
import { validateProduct, validateObjectId } from '../middleware/validation';
import { ProductController } from '../controllers/productController';

const router = Router();
const productsService = new ProductsService();
const productController = new ProductController(productsService);

// ✅ الصفحة الرئيسية
router.get('/home', productController.getHomePage);

// ✅ الروتس الحالية مع الباجينيشن
router.get('/', productController.getAllProducts); // يدعم الباجينيشن والفلترة
router.get('/paginated', productController.getAllProductsPaginated); // باجينيشن فقط

// ✅ روابط البحث مع الباجينيشن
router.get('/search/:term', productController.searchProducts); // البحث العادي
router.get('/search/:term/paginated', productController.searchProductsPaginated); // بحث مع باجينيشن

// ✅ روابط الفئات مع الباجينيشن
router.get('/category/:category', productController.getProductsByCategory); // عادي
router.get('/category/:category/paginated', productController.getProductsByCategoryPaginated); // مع باجينيشن

// ✅ المنتجات المتوفرة مع الباجينيشن
router.get('/stock/available', productController.getProductsInStock); // عادي
router.get('/stock/available/paginated', productController.getProductsInStockPaginated); // مع باجينيشن

// ✅ الفلترة المتقدمة مع الباجينيشن
router.get('/filter', productController.advancedFilter); // عادي
router.get('/filter/paginated', productController.advancedFilterPaginated); // مع باجينيشن

// الروتس الأخرى تبقى كما هي
router.get('/:id', validateObjectId, productController.getProductById);
router.post('/', validateProduct, productController.createProduct);
router.put('/:id', validateObjectId, validateProduct, productController.updateProduct);
router.delete('/:id', validateObjectId, productController.deleteProduct);

export default router;