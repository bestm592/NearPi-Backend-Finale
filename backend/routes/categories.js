const express = require('express');
const router = express.Router();

// فئات الخدمات
const serviceCategories = [
    'صيانة منزلية',
    'تنظيف',
    'توصيل',
    'تعليم',
    'تقنية',
    'صحة وجمال',
    'نقل وشحن',
    'استشارات'
];

// فئات المنتجات
const productCategories = [
    'إلكترونيات',
    'أثاث',
    'رياضة',
    'كتب',
    'ملابس',
    'أدوات منزلية',
    'ألعاب',
    'سيارات'
];

// جلب فئات الخدمات
router.get('/services', (req, res) => {
    res.json({
        success: true,
        categories: serviceCategories
    });
});

// جلب فئات المنتجات
router.get('/products', (req, res) => {
    res.json({
        success: true,
        categories: productCategories
    });
});

module.exports = router;
