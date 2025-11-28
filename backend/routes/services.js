const express = require('express');
const router = express.Router();

// بيانات تجريبية موسعة
const servicesData = [
    { 
        id: 101, 
        title: 'خدمة كهربائي محترف', 
        description: 'إصلاح جميع الأعطال الكهربائية المنزلية والتجارية',
        price: 150, 
        price_pi: 15, 
        latitude: 24.7136, 
        longitude: 46.6753,
        category: 'صيانة منزلية',
        provider_name: 'أحمد محمد',
        image_url: null,
        is_favorite: false
    },
    { 
        id: 102, 
        title: 'خدمة سباكة', 
        description: 'إصلاح تسريبات المياه وتركيب الأدوات الصحية',
        price: 120, 
        price_pi: 12, 
        latitude: 24.7150, 
        longitude: 46.6780,
        category: 'صيانة منزلية',
        provider_name: 'خالد علي',
        image_url: null,
        is_favorite: false
    },
    { 
        id: 103, 
        title: 'تنظيف منازل', 
        description: 'خدمة تنظيف شاملة للمنازل والشقق',
        price: 200, 
        price_pi: 20, 
        latitude: 24.7120, 
        longitude: 46.6740,
        category: 'تنظيف',
        provider_name: 'فاطمة حسن',
        image_url: null,
        is_favorite: false
    },
    { 
        id: 104, 
        title: 'توصيل طلبات', 
        description: 'خدمة توصيل سريعة داخل المدينة',
        price: 50, 
        price_pi: 5, 
        latitude: 24.7160, 
        longitude: 46.6760,
        category: 'توصيل',
        provider_name: 'محمد سعيد',
        image_url: null,
        is_favorite: false
    },
    { 
        id: 105, 
        title: 'دروس خصوصية', 
        description: 'دروس خصوصية في الرياضيات والفيزياء',
        price: 100, 
        price_pi: 10, 
        latitude: 24.7100, 
        longitude: 46.6720,
        category: 'تعليم',
        provider_name: 'سارة أحمد',
        image_url: null,
        is_favorite: false
    },
    { 
        id: 106, 
        title: 'صيانة أجهزة إلكترونية', 
        description: 'إصلاح الهواتف والحواسيب والأجهزة الإلكترونية',
        price: 180, 
        price_pi: 18, 
        latitude: 24.7140, 
        longitude: 46.6770,
        category: 'تقنية',
        provider_name: 'عمر يوسف',
        image_url: null,
        is_favorite: false
    }
];

// حساب المسافة بين نقطتين (بالكيلومتر)
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // نصف قطر الأرض بالكيلومتر
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// جلب الخدمات القريبة
router.get('/nearby', (req, res) => {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const radius = parseFloat(req.query.radius) || 5;
    
    if (!lat || !lng) {
        return res.status(400).json({ success: false, message: 'Missing lat or lng' });
    }
    
    // حساب المسافة لكل خدمة
    const servicesWithDistance = servicesData.map(service => {
        const distance = calculateDistance(lat, lng, service.latitude, service.longitude);
        return { ...service, distance };
    });
    
    // فلترة الخدمات حسب نطاق البحث
    const nearbyServices = servicesWithDistance.filter(s => s.distance <= radius);
    
    // ترتيب حسب المسافة
    nearbyServices.sort((a, b) => a.distance - b.distance);
    
    res.json({
        success: true,
        results: nearbyServices
    });
});

// جلب جميع الخدمات مع فلاتر
router.get('/all', (req, res) => {
    let results = [...servicesData];
    
    // فلتر الفئة
    if (req.query.category) {
        results = results.filter(s => s.category === req.query.category);
    }
    
    // فلتر السعر الأدنى
    if (req.query.minPrice) {
        const minPrice = parseFloat(req.query.minPrice);
        results = results.filter(s => s.price >= minPrice);
    }
    
    // فلتر السعر الأقصى
    if (req.query.maxPrice) {
        const maxPrice = parseFloat(req.query.maxPrice);
        results = results.filter(s => s.price <= maxPrice);
    }
    
    res.json({
        success: true,
        results: results
    });
});

// البحث في الخدمات
router.get('/search', (req, res) => {
    const query = req.query.q ? req.query.q.toLowerCase() : '';
    
    if (!query) {
        return res.json({ success: true, results: servicesData });
    }
    
    const results = servicesData.filter(service => 
        service.title.toLowerCase().includes(query) ||
        (service.description && service.description.toLowerCase().includes(query)) ||
        (service.category && service.category.toLowerCase().includes(query))
    );
    
    res.json({
        success: true,
        results: results
    });
});

// جلب تفاصيل خدمة محددة
router.get('/:id', (req, res) => {
    const serviceId = parseInt(req.params.id);
    const service = servicesData.find(s => s.id === serviceId);
    
    if (!service) {
        return res.status(404).json({ success: false, message: 'Service not found' });
    }
    
    res.json({ 
        success: true, 
        service: service 
    });
});

// إنشاء خدمة جديدة
router.post('/create', (req, res) => {
    const newService = {
        id: servicesData.length + 101,
        ...req.body,
        is_favorite: false
    };
    
    servicesData.push(newService);
    
    res.json({ 
        success: true, 
        message: 'Service created successfully', 
        service: newService 
    });
});

module.exports = router;
