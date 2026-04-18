const socket = io();
let currentUser = "";

async function register() {
    const user = { username: "Ahmed", password: "123" }; // تجريبي، استخدم المدخلات
    const res = await fetch('/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: document.getElementById('username').value, password: document.getElementById('password').value })
    });
    alert(await res.text());
}

async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const res = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    if (res.ok) {
        currentUser = username;
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('chat-container').classList.remove('hidden');
        document.getElementById('user-display').innerText = currentUser;
        socket.emit('join', currentUser);
    } else {
        alert('فشل الدخول');
    }
}

function sendMessage() {
    const text = document.getElementById('msgInput').value;
    if (text) {
        socket.emit('chatMessage', { text, type: 'text' });
        document.getElementById('msgInput').value = '';
    }
}

async function uploadFile() {
    const file = document.getElementById('fileInput').files[0];
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/upload', { method: 'POST', body: formData });
    const data = await res.json();
    socket.emit('chatMessage', { url: data.url, type: data.type.includes('image') ? 'image' : 'file' });
}

socket.on('message', (msg) => {
    const div = document.createElement('div');
    div.className = `message ${msg.user === currentUser ? 'my-msg' : 'other-msg'} ${msg.type === 'info' ? 'info' : ''}`;
    
    if (msg.type === 'text') div.innerText = `${msg.user}: ${msg.text}`;
    else if (msg.type === 'image') div.innerHTML = `<b>${msg.user}:</b><br><img src="${msg.url}">`;
    else if (msg.type === 'file') div.innerHTML = `<b>${msg.user}:</b><br><a href="${msg.url}" target="_blank">تحميل ملف</a>`;
    else div.innerText = msg.text;

    document.getElementById('messages').appendChild(div);
    document.getElementById('messages').scrollTop = document.getElementById('messages').scrollHeight;
});


