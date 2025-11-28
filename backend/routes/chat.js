const express = require('express');
const router = express.Router();

// بيانات تجريبية للدردشة
const chatRooms = [
    {
        id: 1,
        user1_id: 1,
        user2_id: 2,
        user1_name: 'أنا',
        user2_name: 'خالد علي',
        last_message: 'شكراً لك على الخدمة الممتازة.',
        last_message_time: new Date('2025-11-26T15:00:00Z').toISOString(),
        unread_count: 1,
    },
    {
        id: 2,
        user1_id: 1,
        user2_id: 3,
        user1_name: 'أنا',
        user2_name: 'فاطمة حسن',
        last_message: 'هل المنتج متوفر الآن؟',
        last_message_time: new Date('2025-11-25T10:30:00Z').toISOString(),
        unread_count: 0,
    },
];

const messages = [
    {
        id: 101,
        chat_room_id: 1,
        sender_id: 2,
        sender_name: 'خالد علي',
        content: 'أهلاً بك، كيف يمكنني مساعدتك؟',
        timestamp: new Date('2025-11-26T14:50:00Z').toISOString(),
        is_read: true,
    },
    {
        id: 102,
        chat_room_id: 1,
        sender_id: 1,
        sender_name: 'أنا',
        content: 'أريد طلب خدمة سباكة.',
        timestamp: new Date('2025-11-26T14:55:00Z').toISOString(),
        is_read: true,
    },
    {
        id: 103,
        chat_room_id: 1,
        sender_id: 2,
        sender_name: 'خالد علي',
        content: 'تم تأكيد الطلب، سأصل خلال ساعة.',
        timestamp: new Date('2025-11-26T14:58:00Z').toISOString(),
        is_read: false,
    },
    {
        id: 104,
        chat_room_id: 1,
        sender_id: 1,
        sender_name: 'أنا',
        content: 'شكراً لك على الخدمة الممتازة.',
        timestamp: new Date('2025-11-26T15:00:00Z').toISOString(),
        is_read: false,
    },
    {
        id: 201,
        chat_room_id: 2,
        sender_id: 1,
        sender_name: 'أنا',
        content: 'هل المنتج متوفر الآن؟',
        timestamp: new Date('2025-11-25T10:30:00Z').toISOString(),
        is_read: true,
    },
];

// جلب قائمة غرف الدردشة للمستخدم
router.get('/rooms/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    
    const userRooms = chatRooms.filter(room => room.user1_id === userId || room.user2_id === userId)
        .map(room => {
            const otherUserId = room.user1_id === userId ? room.user2_id : room.user1_id;
            const otherUserName = room.user1_id === userId ? room.user2_name : room.user1_name;
            
            return {
                id: room.id,
                other_user_id: otherUserId,
                other_user_name: otherUserName,
                last_message: room.last_message,
                last_message_time: room.last_message_time,
                unread_count: room.unread_count,
            };
        });

    res.json({
        success: true,
        rooms: userRooms.sort((a, b) => new Date(b.last_message_time) - new Date(a.last_message_time)),
    });
});

// جلب رسائل غرفة دردشة معينة
router.get('/messages/:roomId', (req, res) => {
    const roomId = parseInt(req.params.roomId);
    
    const roomMessages = messages.filter(msg => msg.chat_room_id === roomId)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    res.json({
        success: true,
        messages: roomMessages,
    });
});

// إرسال رسالة جديدة
router.post('/send', (req, res) => {
    const { chat_room_id, sender_id, content } = req.body;
    
    if (!chat_room_id || !sender_id || !content) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const newMessage = {
        id: messages.length + 1000,
        chat_room_id: parseInt(chat_room_id),
        sender_id: parseInt(sender_id),
        sender_name: sender_id === 1 ? 'أنا' : 'مستخدم آخر', // يجب جلب الاسم
        content,
        timestamp: new Date().toISOString(),
        is_read: false,
    };

    messages.push(newMessage);
    
    // تحديث آخر رسالة في الغرفة
    const roomIndex = chatRooms.findIndex(r => r.id === parseInt(chat_room_id));
    if (roomIndex !== -1) {
        chatRooms[roomIndex].last_message = content;
        chatRooms[roomIndex].last_message_time = newMessage.timestamp;
        chatRooms[roomIndex].unread_count += 1; // زيادة عدد الرسائل غير المقروءة للطرف الآخر
    }

    // هنا يتم إرسال الإشعار عبر Socket.io
    // io.to(`room-${chat_room_id}`).emit('new_message', newMessage);

    res.json({
        success: true,
        message: 'Message sent successfully',
        message_data: newMessage,
    });
});

module.exports = router;
