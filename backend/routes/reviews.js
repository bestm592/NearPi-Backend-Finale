const express = require('express');
const router = express.Router();

// بيانات تجريبية للمراجعات
const reviewsData = [
    {
        id: 1,
        item_id: 101,
        item_type: 'service',
        user_id: 2,
        username: 'علي خالد',
        user_avatar_url: 'https://via.placeholder.com/150',
        rating: 4.5,
        comment: 'خدمة كهربائي ممتازة وسريعة، أنصح به بشدة.',
        date: new Date('2025-11-20T10:00:00Z').toISOString(),
    },
    {
        id: 2,
        item_id: 101,
        item_type: 'service',
        user_id: 3,
        username: 'سارة فهد',
        user_avatar_url: 'https://via.placeholder.com/150',
        rating: 5.0,
        comment: 'أفضل كهربائي تعاملت معه، أسعار معقولة وجودة عالية.',
        date: new Date('2025-11-21T12:30:00Z').toISOString(),
    },
    {
        id: 3,
        item_id: 201,
        item_type: 'product',
        user_id: 4,
        username: 'يوسف أحمد',
        user_avatar_url: 'https://via.placeholder.com/150',
        rating: 4.0,
        comment: 'هاتف آيفون 13 بحالة جيدة جداً كما ذكر البائع.',
        date: new Date('2025-11-22T15:45:00Z').toISOString(),
    },
];

// جلب مراجعات عنصر معين
router.get('/:itemType/:itemId', (req, res) => {
    const { itemType, itemId } = req.params;
    const id = parseInt(itemId);

    const itemReviews = reviewsData.filter(r => r.item_type === itemType && r.item_id === id);

    const totalRating = itemReviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = itemReviews.length > 0 ? totalRating / itemReviews.length : 0.0;

    res.json({
        success: true,
        average_rating: parseFloat(averageRating.toFixed(1)),
        total_reviews: itemReviews.length,
        reviews: itemReviews.sort((a, b) => new Date(b.date) - new Date(a.date)),
    });
});

// إضافة مراجعة جديدة
router.post('/submit', (req, res) => {
    const { item_id, item_type, user_id, rating, comment } = req.body;

    if (!item_id || !item_type || !user_id || !rating || !comment) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const newReview = {
        id: reviewsData.length + 1,
        item_id,
        item_type,
        user_id,
        username: 'مستخدم جديد', // يجب جلب الاسم من الـ User Service
        user_avatar_url: 'https://via.placeholder.com/150',
        rating: parseFloat(rating),
        comment,
        date: new Date().toISOString(),
    };

    reviewsData.push(newReview);

    res.json({
        success: true,
        message: 'Review submitted successfully',
        review: newReview,
    });
});

module.exports = router;
