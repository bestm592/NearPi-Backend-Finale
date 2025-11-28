const express = require('express');
const router = express.Router();

// بيانات تجريبية للمنتجات
const productsData = [
    { 
        id: 201, 
        title: 'هاتف آيفون 13', 
        description: 'هاتف آيفون 13 بحالة ممتازة، 128 جيجا، لون أزرق',
        price: 2500, 
        price_pi: 250, 
        category: 'إلكترونيات',
        seller_name: 'أحمد محمد',
        image_url: null,
        condition: 'like_new',
        is_favorite: false,
        latitude: 24.7136,
        longitude: 46.6753
    },
    { 
        id: 202, 
        title: 'لابتوب ديل', 
        description: 'لابتوب ديل Inspiron 15، معالج i5، رام 8 جيجا',
        price: 1800, 
        price_pi: 180, 
        category: 'إلكترونيات',
        seller_name: 'خالد علي',
        image_url: null,
        condition: 'used',
        is_favorite: false,
        latitude: 24.7150,
        longitude: 46.6780
    },
    { 
        id: 203, 
        title: 'طاولة طعام خشبية', 
        description: 'طاولة طعام خشبية فاخرة تتسع لـ 6 أشخاص',
        price: 1200, 
        price_pi: 120, 
        category: 'أثاث',
        seller_name: 'فاطمة حسن',
        image_url: null,
        condition: 'like_new',
        is_favorite: false,
        latitude: 24.7120,
        longitude: 46.6740
    },
    { 
        id: 204, 
        title: 'دراجة هوائية', 
        description: 'دراجة هوائية جبلية، 21 سرعة، حالة ممتازة',
        price: 600, 
        price_pi: 60, 
        category: 'رياضة',
        seller_name: 'محمد سعيد',
        image_url: null,
        condition: 'used',
        is_favorite: false,
        latitude: 24.7160,
        longitude: 46.6760
    },
    { 
        id: 205, 
        title: 'كتب دراسية', 
        description: 'مجموعة كتب دراسية للمرحلة الثانوية',
        price: 150, 
        price_pi: 15, 
        category: 'كتب',
        seller_name: 'سارة أحمد',
        image_url: null,
        condition: 'used',
        is_favorite: false,
        latitude: 24.7100,
        longitude: 46.6720
    },
    { 
        id: 206, 
        title: 'ساعة ذكية', 
        description: 'ساعة ذكية Apple Watch Series 6، جديدة في العلبة',
        price: 1500, 
        price_pi: 150, 
        category: 'إلكترونيات',
        seller_name: 'عمر يوسف',
        image_url: null,
        condition: 'new',
        is_favorite: false,
        latitude: 24.7140,
        longitude: 46.6770
    },
    { 
        id: 207, 
        title: 'كاميرا كانون', 
        description: 'كاميرا كانون EOS 80D مع عدسة 18-55mm',
        price: 3000, 
        price_pi: 300, 
        category: 'إلكترونيات',
        seller_name: 'نورة عبدالله',
        image_url: null,
        condition: 'like_new',
        is_favorite: false,
        latitude: 24.7110,
        longitude: 46.6730
    },
    { 
        id: 208, 
        title: 'أريكة مودرن', 
        description: 'أريكة مودرن 3 مقاعد، لون رمادي، حالة ممتازة',
        price: 2000, 
        price_pi: 200, 
        category: 'أثاث',
        seller_name: 'عبدالرحمن سالم',
        image_url: null,
        condition: 'like_new',
        is_favorite: false,
        latitude: 24.7155,
        longitude: 46.6765
    }
];

// حساب المسافة بين نقطتين (بالكيلومتر)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// جلب جميع المنتجات مع فلاتر
router.get('/all', (req, res) => {
    let results = [...productsData];
    
    // إضافة المسافة إذا تم توفير الموقع
    if (req.query.lat && req.query.lng) {
        const lat = parseFloat(req.query.lat);
        const lng = parseFloat(req.query.lng);
        results = results.map(product => ({
            ...product,
            distance: calculateDistance(lat, lng, product.latitude, product.longitude)
        }));
        results.sort((a, b) => a.distance - b.distance);
    }
    
    // فلتر الفئة
    if (req.query.category) {
        results = results.filter(p => p.category === req.query.category);
    }
    
    // فلتر الحالة
    if (req.query.condition) {
        results = results.filter(p => p.condition === req.query.condition);
    }
    
    // فلتر السعر الأدنى
    if (req.query.minPrice) {
        const minPrice = parseFloat(req.query.minPrice);
        results = results.filter(p => p.price >= minPrice);
    }
    
    // فلتر السعر الأقصى
    if (req.query.maxPrice) {
        const maxPrice = parseFloat(req.query.maxPrice);
        results = results.filter(p => p.price <= maxPrice);
    }
    
    res.json({
        success: true,
        results: results
    });
});

// البحث في المنتجات
router.get('/search', (req, res) => {
    const query = req.query.q ? req.query.q.toLowerCase() : '';
    
    if (!query) {
        return res.json({ success: true, results: productsData });
    }
    
    const results = productsData.filter(product => 
        product.title.toLowerCase().includes(query) ||
        (product.description && product.description.toLowerCase().includes(query)) ||
        (product.category && product.category.toLowerCase().includes(query))
    );
    
    res.json({
        success: true,
        results: results
    });
});

// جلب تفاصيل منتج محدد
router.get('/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const product = productsData.find(p => p.id === productId);
    
    if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    res.json({ 
        success: true, 
        product: product 
    });
});

// إنشاء منتج جديد
router.post('/create', (req, res) => {
    const newProduct = {
        id: productsData.length + 201,
        ...req.body,
        is_favorite: false
    };
    
    productsData.push(newProduct);
    
    res.json({ 
        success: true, 
        message: 'Product created successfully', 
        product: newProduct 
    });
});

module.exports = router;
