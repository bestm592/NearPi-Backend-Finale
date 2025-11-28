const express = require('express');
const router = express.Router();

// تخزين مؤقت للمفضلة (في التطبيق الحقيقي يتم استخدام قاعدة بيانات)
const userFavorites = {
    services: {}, // { userId: [serviceId1, serviceId2, ...] }
    products: {}  // { userId: [productId1, productId2, ...] }
};

// ==================== Favorite Services ====================

// إضافة خدمة للمفضلة
router.post('/services/add', (req, res) => {
    const { user_id, service_id } = req.body;
    
    if (!user_id || !service_id) {
        return res.status(400).json({ success: false, message: 'Missing user_id or service_id' });
    }
    
    if (!userFavorites.services[user_id]) {
        userFavorites.services[user_id] = [];
    }
    
    if (!userFavorites.services[user_id].includes(service_id)) {
        userFavorites.services[user_id].push(service_id);
    }
    
    res.json({
        success: true,
        message: 'Service added to favorites'
    });
});

// إزالة خدمة من المفضلة
router.post('/services/remove', (req, res) => {
    const { user_id, service_id } = req.body;
    
    if (!user_id || !service_id) {
        return res.status(400).json({ success: false, message: 'Missing user_id or service_id' });
    }
    
    if (userFavorites.services[user_id]) {
        userFavorites.services[user_id] = userFavorites.services[user_id].filter(
            id => id !== service_id
        );
    }
    
    res.json({
        success: true,
        message: 'Service removed from favorites'
    });
});

// جلب الخدمات المفضلة
router.get('/services/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    const favoriteIds = userFavorites.services[userId] || [];
    
    // في التطبيق الحقيقي، يتم جلب بيانات الخدمات من قاعدة البيانات
    // هنا نرجع بيانات تجريبية
    const favoriteServices = [
        { 
            id: 101, 
            title: 'خدمة كهربائي محترف', 
            price: 150, 
            price_pi: 15,
            category: 'صيانة منزلية',
            is_favorite: true
        },
        { 
            id: 103, 
            title: 'تنظيف منازل', 
            price: 200, 
            price_pi: 20,
            category: 'تنظيف',
            is_favorite: true
        }
    ];
    
    res.json({
        success: true,
        results: favoriteServices
    });
});

// ==================== Favorite Products ====================

// إضافة منتج للمفضلة
router.post('/products/add', (req, res) => {
    const { user_id, product_id } = req.body;
    
    if (!user_id || !product_id) {
        return res.status(400).json({ success: false, message: 'Missing user_id or product_id' });
    }
    
    if (!userFavorites.products[user_id]) {
        userFavorites.products[user_id] = [];
    }
    
    if (!userFavorites.products[user_id].includes(product_id)) {
        userFavorites.products[user_id].push(product_id);
    }
    
    res.json({
        success: true,
        message: 'Product added to favorites'
    });
});

// إزالة منتج من المفضلة
router.post('/products/remove', (req, res) => {
    const { user_id, product_id } = req.body;
    
    if (!user_id || !product_id) {
        return res.status(400).json({ success: false, message: 'Missing user_id or product_id' });
    }
    
    if (userFavorites.products[user_id]) {
        userFavorites.products[user_id] = userFavorites.products[user_id].filter(
            id => id !== product_id
        );
    }
    
    res.json({
        success: true,
        message: 'Product removed from favorites'
    });
});

// جلب المنتجات المفضلة
router.get('/products/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    const favoriteIds = userFavorites.products[userId] || [];
    
    // بيانات تجريبية
    const favoriteProducts = [
        { 
            id: 201, 
            title: 'هاتف آيفون 13', 
            price: 2500, 
            price_pi: 250,
            category: 'إلكترونيات',
            condition: 'like_new',
            is_favorite: true
        },
        { 
            id: 206, 
            title: 'ساعة ذكية', 
            price: 1500, 
            price_pi: 150,
            category: 'إلكترونيات',
            condition: 'new',
            is_favorite: true
        }
    ];
    
    res.json({
        success: true,
        results: favoriteProducts
    });
});

module.exports = router;
