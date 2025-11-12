// Global variables
let currentSection = 'dashboard';
let isRecording = false;
let recognition = null;
let activityChart = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeUser();
    initializeNavigation();
    initializeMobileMenu();
    initializeChart();
    initializeVoiceRecognition();
    loadChatHistory();
});

// User initialization
function initializeUser() {
    const user = JSON.parse(localStorage.getItem('finlit_user'));
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('userName').textContent = user.name || 'Demo User';
}

// Navigation handling
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Get section name
            const sectionName = this.dataset.section;
            showSection(sectionName);
        });
    });
}

// Show specific section
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show target section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionName;
        
        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'ai-tutor': 'AI Tutor',
            'lessons': 'Pelajaran',
            'progress': 'Progress',
            'tools': 'Tools Keuangan',
            'community': 'Komunitas',
            'settings': 'Pengaturan'
        };
        
        document.getElementById('pageTitle').textContent = titles[sectionName] || 'Dashboard';
    }
}

// Mobile menu handling
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    
    mobileMenuBtn.addEventListener('click', function() {
        sidebar.classList.add('open');
    });
    
    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.remove('open');
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });
}

// Initialize activity chart
function initializeChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return;
    
    activityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
            datasets: [{
                label: 'Waktu Belajar (menit)',
                data: [45, 60, 30, 75, 90, 40, 55],
                borderColor: '#4facfe',
                backgroundColor: 'rgba(79, 172, 254, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#4facfe',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        color: '#666'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#666'
                    }
                }
            },
            elements: {
                point: {
                    hoverRadius: 8
                }
            }
        }
    });
}

// Voice recognition initialization
function initializeVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'id-ID';
        
        recognition.onstart = function() {
            isRecording = true;
            const voiceBtn = document.getElementById('voiceBtn');
            voiceBtn.classList.add('recording');
            voiceBtn.innerHTML = '<i class="fas fa-stop"></i>';
        };
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chatInput').value = transcript;
            sendMessage();
        };
        
        recognition.onend = function() {
            isRecording = false;
            const voiceBtn = document.getElementById('voiceBtn');
            voiceBtn.classList.remove('recording');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            showNotification('Terjadi kesalahan pada pengenalan suara', 'error');
        };
    }
}

// Voice button handler
document.getElementById('voiceBtn').addEventListener('click', function() {
    if (!recognition) {
        showNotification('Browser Anda tidak mendukung pengenalan suara', 'error');
        return;
    }
    
    if (isRecording) {
        recognition.stop();
    } else {
        recognition.start();
    }
});

// AI Chat functionality
function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    input.value = '';
    
    // Simulate AI response
    setTimeout(() => {
        const aiResponse = generateAIResponse(message);
        addMessage(aiResponse, 'ai');
        saveChatHistory();
    }, 1000 + Math.random() * 2000);
}

function addMessage(content, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatarIcon = sender === 'ai' ? 'fa-robot' : 'fa-user';
    
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas ${avatarIcon}"></i>
        </div>
        <div class="message-content">
            <p>${content}</p>
            ${sender === 'ai' ? `
                <div class="message-actions">
                    <button class="speak-btn" onclick="speakMessage(this)">
                        <i class="fas fa-volume-up"></i>
                    </button>
                </div>
            ` : ''}
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Generate AI response (simulated)
function generateAIResponse(userMessage) {
    const responses = {
        'investasi': 'Investasi adalah penanaman modal atau dana dengan harapan mendapatkan keuntungan di masa depan. Ada berbagai jenis investasi seperti saham, obligasi, reksa dana, dan properti. Setiap jenis investasi memiliki tingkat risiko dan potensi keuntungan yang berbeda.',
        'menabung': 'Menabung yang efektif dimulai dengan membuat anggaran dan menetapkan tujuan yang jelas. Sisihkan minimal 20% dari penghasilan untuk tabungan. Gunakan metode "bayar diri sendiri dulu" - sisihkan uang untuk tabungan sebelum memenuhi kebutuhan lainnya.',
        'saham': 'Saham adalah surat berharga yang menunjukkan kepemilikan seseorang terhadap suatu perusahaan. Ketika Anda membeli saham, Anda menjadi pemilik sebagian kecil dari perusahaan tersebut. Keuntungan dari saham bisa berupa dividen dan capital gain.',
        'obligasi': 'Obligasi adalah surat utang yang diterbitkan oleh pemerintah atau perusahaan. Berbeda dengan saham, obligasi memberikan pendapatan tetap berupa bunga (kupon) dan lebih aman dibandingkan saham, namun potensi keuntungannya juga lebih terbatas.',
        'dana darurat': 'Dana darurat adalah uang yang disisihkan khusus untuk menghadapi situasi tak terduga seperti kehilangan pekerjaan atau kebutuhan medis mendadak. Idealnya, dana darurat sebesar 6-12 kali pengeluaran bulanan dan disimpan dalam instrumen yang mudah dicairkan.'
    };
    
    // Simple keyword matching
    const lowerMessage = userMessage.toLowerCase();
    for (const [keyword, response] of Object.entries(responses)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }
    
    // Default responses
    const defaultResponses = [
        'Terima kasih atas pertanyaannya! Saya akan membantu Anda memahami konsep keuangan tersebut. Bisakah Anda memberikan detail lebih spesifik?',
        'Pertanyaan yang bagus! Dalam dunia keuangan, penting untuk memahami dasar-dasarnya terlebih dahulu. Mari kita bahas step by step.',
        'Saya senang Anda tertarik untuk belajar! Literasi keuangan memang sangat penting. Apa aspek spesifik yang ingin Anda pelajari lebih dalam?',
        'Excellent question! Mari saya jelaskan dengan cara yang mudah dipahami. Apakah Anda sudah familiar dengan konsep dasar keuangan personal?'
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

// Quick question handler
function askQuestion(question) {
    document.getElementById('chatInput').value = question;
    sendMessage();
}

// Text-to-speech functionality
function speakMessage(button) {
    const messageContent = button.closest('.message-content').querySelector('p').textContent;
    
    if ('speechSynthesis' in window) {
        // Stop any ongoing speech
        speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(messageContent);
        utterance.lang = 'id-ID';
        utterance.rate = 0.9;
        utterance.pitch = 1;
        
        // Change button icon during speech
        const icon = button.querySelector('i');
        const originalClass = icon.className;
        icon.className = 'fas fa-stop';
        
        utterance.onend = function() {
            icon.className = originalClass;
        };
        
        utterance.onerror = function() {
            icon.className = originalClass;
            showNotification('Terjadi kesalahan pada text-to-speech', 'error');
        };
        
        speechSynthesis.speak(utterance);
    } else {
        showNotification('Browser Anda tidak mendukung text-to-speech', 'error');
    }
}

// Chat input handler
function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Clear chat
function clearChat() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="message ai-message">
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <p>Chat telah dibersihkan. Saya siap membantu Anda dengan pertanyaan baru!</p>
                <div class="message-actions">
                    <button class="speak-btn" onclick="speakMessage(this)">
                        <i class="fas fa-volume-up"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    localStorage.removeItem('finlit_chat_history');
}

// Save chat history
function saveChatHistory() {
    const chatMessages = document.getElementById('chatMessages');
    const messages = Array.from(chatMessages.children).map(msg => {
        const isAI = msg.classList.contains('ai-message');
        const content = msg.querySelector('.message-content p').textContent;
        return { sender: isAI ? 'ai' : 'user', content };
    });
    
    localStorage.setItem('finlit_chat_history', JSON.stringify(messages));
}

// Load chat history
function loadChatHistory() {
    const history = localStorage.getItem('finlit_chat_history');
    if (history) {
        const messages = JSON.parse(history);
        const chatMessages = document.getElementById('chatMessages');
        
        // Clear default message
        chatMessages.innerHTML = '';
        
        messages.forEach(msg => {
            addMessage(msg.content, msg.sender);
        });
    }
}

// Logout function
function logout() {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
        localStorage.removeItem('finlit_user');
        localStorage.removeItem('finlit_remember');
        localStorage.removeItem('finlit_chat_history');
        window.location.href = 'index.html';
    }
}

// Notification system (reuse from login)
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add notification styles if not exists
    if (!document.querySelector('style[data-notification]')) {
        const style = document.createElement('style');
        style.setAttribute('data-notification', 'true');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1000;
                min-width: 300px;
                max-width: 400px;
                border-radius: 10px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
                animation: slideIn 0.3s ease-out;
            }
            .notification.success { background: linear-gradient(135deg, #4CAF50, #45a049); color: white; }
            .notification.error { background: linear-gradient(135deg, #f44336, #d32f2f); color: white; }
            .notification.info { background: linear-gradient(135deg, #2196F3, #1976D2); color: white; }
            .notification-content { display: flex; align-items: center; padding: 15px 20px; gap: 10px; }
            .notification-content i:first-child { font-size: 1.2rem; }
            .notification-content span { flex: 1; font-weight: 500; }
            .notification-close { background: none; border: none; color: inherit; cursor: pointer; padding: 5px; border-radius: 50%; transition: background 0.3s ease; }
            .notification-close:hover { background: rgba(255, 255, 255, 0.2); }
            @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-info-circle';
    }
}

// Responsive chart handling
window.addEventListener('resize', function() {
    if (activityChart) {
        activityChart.resize();
    }
});

// Auto-save user activity
setInterval(() => {
    const user = JSON.parse(localStorage.getItem('finlit_user'));
    if (user) {
        user.lastActivity = new Date().toISOString();
        localStorage.setItem('finlit_user', JSON.stringify(user));
    }
}, 60000); // Save every minute