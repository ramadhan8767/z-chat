 const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// تخزين مؤقت للمستخدمين (في الواقع يفضل استخدام قاعدة بيانات)
const users = [];

app.use(express.static('public'));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// إعداد رفع الملفات
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// مسارات تسجيل الدخول وإنشاء الحساب
app.post('/register', (req, res) => {
    const { username, password } = req.body;
    if (users.find(u => u.username === username)) return res.status(400).send('المستخدم موجود');
    users.push({ username, password });
    res.status(200).send('تم التسجيل');
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) res.status(200).json({ username });
    else res.status(401).send('بيانات خاطئة');
});

app.post('/upload', upload.single('file'), (req, res) => {
    res.json({ url: `/uploads/${req.file.filename}`, type: req.file.mimetype });
});

io.on('connection', (socket) => {
    socket.on('join', (username) => {
        socket.username = username;
        io.emit('message', { user: 'System', text: `${username} انضم للدردشة`, type: 'info' });
    });

    socket.on('chatMessage', (data) => {
        io.emit('message', { user: socket.username, ...data });
    });
});

server.listen(3000, () => console.log('Z-Chat running on http://localhost:3000'));
