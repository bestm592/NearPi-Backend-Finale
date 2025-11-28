const express = require('express');
const router = express.Router();

// بيانات تجريبية للمستخدمين
const usersData = [
    {
        id: 1,
        username: 'user1',
        email: 'user1@example.com',
        password: 'password123',
        services_count: 3,
        products_count: 2,
        rating: 4.5
    }
];

// تسجيل الدخول
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Missing username or password' 
        });
    }
    
    const user = usersData.find(u => u.username === username && u.password === password);
    
    if (!user) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid credentials' 
        });
    }
    
    res.json({ 
        success: true, 
        token: 'dummy_jwt_token_' + user.id,
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }
    });
});

// إنشاء حساب جديد
router.post('/create', (req, res) => {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Missing required fields' 
        });
    }
    
    // التحقق من عدم وجود المستخدم
    const existingUser = usersData.find(u => u.username === username || u.email === email);
    if (existingUser) {
        return res.status(409).json({ 
            success: false, 
            message: 'User already exists' 
        });
    }
    
    const newUser = {
        id: usersData.length + 1,
        username,
        email,
        password,
        services_count: 0,
        products_count: 0,
        rating: 0
    };
    
    usersData.push(newUser);
    
    res.json({ 
        success: true, 
        message: 'User created successfully',
        user: {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email
        }
    });
});

// جلب بيانات المستخدم
router.get('/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const user = usersData.find(u => u.id === userId);
    
    if (!user) {
        return res.status(404).json({ 
            success: false, 
            message: 'User not found' 
        });
    }
    
    // إرجاع البيانات بدون كلمة المرور
    const { password, ...userWithoutPassword } = user;
    
    res.json(userWithoutPassword);
});

// تحديث بيانات المستخدم
router.put('/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const userIndex = usersData.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        return res.status(404).json({ 
            success: false, 
            message: 'User not found' 
        });
    }
    
    // تحديث البيانات
    usersData[userIndex] = {
        ...usersData[userIndex],
        ...req.body,
        id: userId // التأكد من عدم تغيير المعرف
    };
    
    const { password, ...userWithoutPassword } = usersData[userIndex];
    
    res.json({ 
        success: true, 
        message: 'User updated successfully',
        user: userWithoutPassword
    });
});

module.exports = router;
