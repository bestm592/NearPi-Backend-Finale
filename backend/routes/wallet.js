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

// بيانات محفظة تجريبية
const getMockWallet = (userId) => {
    // في التطبيق الحقيقي، سيتم جلب البيانات من قاعدة البيانات
    const mockWallet = {
        userId: userId,
        balanceSar: 1500.50,
        balanceUsd: 405.14,
        balanceEur: 360.12,
        balancePi: 350.75,
        transactions: [
            { id: uuidv4(), type: 'deposit', amount: 1000.00, currency: 'SAR', description: 'إيداع أولي', date: new Date(Date.now() - 86400000 * 5).toISOString() },
            { id: uuidv4(), type: 'payment', amount: 50.00, currency: 'PI', description: 'دفع خدمة صيانة', date: new Date(Date.now() - 86400000 * 3).toISOString() },
            { id: uuidv4(), type: 'refund', amount: 200.00, currency: 'SAR', description: 'استرداد منتج', date: new Date(Date.now() - 86400000 * 2).toISOString() },
            { id: uuidv4(), type: 'withdrawal', amount: 500.00, currency: 'SAR', description: 'سحب نقدي', date: new Date(Date.now() - 86400000 * 1).toISOString() },
            { id: uuidv4(), type: 'payment', amount: 10.00, currency: 'PI', description: 'دفع منتج', date: new Date().toISOString() },
        ].sort((a, b) => new Date(b.date) - new Date(a.date)),
    };
    return mockWallet;
};

// جلب بيانات المحفظة
router.get('/:userId', (req, res) => {
    const { userId } = req.params;
    const wallet = getMockWallet(userId);
    res.json(wallet);
});

// إضافة عملية جديدة (للتجربة)
router.post('/:userId/transaction', (req, res) => {
    const { userId } = req.params;
    const { type, amount, currency, description } = req.body;

    if (!type || !amount || !currency || !description) {
        return res.status(400).json({ message: 'جميع حقول العملية مطلوبة' });
    }

    const newTransaction = {
        id: uuidv4(),
        type,
        amount,
        currency,
        description,
        date: new Date().toISOString(),
    };

    // في التطبيق الحقيقي، سيتم تحديث رصيد المستخدم في قاعدة البيانات
    // هنا نكتفي بإرجاع العملية الجديدة
    res.status(201).json(newTransaction);
});

module.exports = router;
