const express = require('express');
const router = express.Router();

// بيانات تجريبية للإشعارات
const notificationsData = [
    {
        id: 1,
        user_id: 1,
        title: 'رسالة جديدة',
        body: 'لديك رسالة جديدة من خالد علي بخصوص خدمة السباكة.',
        timestamp: new Date('2025-11-27T09:00:00Z').toISOString(),
        is_read: false,
        type: 'message',
        payload: { chat_room_id: 1 },
    },
    {
        id: 2,
        user_id: 1,
        title: 'تمت مراجعة خدمتك',
        body: 'قام علي خالد بمراجعة خدمتك بتقييم 4.5 نجوم.',
        timestamp: new Date('2025-11-27T08:30:00Z').toISOString(),
        is_read: false,
        type: 'review',
        payload: { item_id: 101, item_type: 'service' },
    },
    {
        id: 3,
        user_id: 1,
        title: 'عرض جديد',
        body: 'عرض جديد على خدمات التنظيف بخصم 20%!',
        timestamp: new Date('2025-11-26T15:00:00Z').toISOString(),
        is_read: true,
        type: 'system',
        payload: null,
    },
];

// جلب إشعارات المستخدم
router.get('/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    
    const userNotifications = notificationsData.filter(n => n.user_id === userId)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
        success: true,
        notifications: userNotifications,
    });
});

// وضع علامة "مقروء" على إشعار
router.post('/read/:notificationId', (req, res) => {
    const notificationId = parseInt(req.params.notificationId);
    
    const notificationIndex = notificationsData.findIndex(n => n.id === notificationId);
    
    if (notificationIndex !== -1) {
        notificationsData[notificationIndex].is_read = true;
        res.json({
            success: true,
            message: 'Notification marked as read',
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Notification not found',
        });
    }
});

module.exports = router;
