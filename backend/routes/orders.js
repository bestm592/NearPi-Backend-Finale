const express = require('express');
const router = express.Router();
const db = require('../db.json');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, '../db.json');

// دالة مساعدة لحفظ التغييرات في db.json
const saveDb = (data) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

// جلب جميع الطلبات للمستخدم (سواء صادرة أو واردة)
router.get('/:userId', (req, res) => {
    const { userId } = req.params;
    const orders = db.orders.filter(order => order.userId === userId || order.sellerId === userId);
    res.json(orders);
});

// إنشاء طلب جديد
router.post('/create', (req, res) => {
    const { userId, itemId, itemType, itemTitle, price, pricePi, sellerId } = req.body;

    if (!userId || !itemId || !itemType || !itemTitle || !price || !pricePi || !sellerId) {
        return res.status(400).json({ message: 'جميع الحقول مطلوبة' });
    }

    const newOrder = {
        id: uuidv4(),
        userId,
        itemId,
        itemType,
        itemTitle,
        price,
        pricePi,
        sellerId,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    db.orders.push(newOrder);
    saveDb(db);

    res.status(201).json(newOrder);
});

// تحديث حالة الطلب
router.put('/:orderId/status', (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'processing', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: 'حالة الطلب غير صالحة' });
    }

    const orderIndex = db.orders.findIndex(order => order.id === orderId);

    if (orderIndex === -1) {
        return res.status(404).json({ message: 'الطلب غير موجود' });
    }

    db.orders[orderIndex].status = status;
    db.orders[orderIndex].updatedAt = new Date().toISOString();
    saveDb(db);

    res.json(db.orders[orderIndex]);
});

module.exports = router;
