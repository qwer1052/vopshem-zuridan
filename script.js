
const firstNameInput = document.getElementById('firstname');
const lastNameInput = document.getElementById('lastname');
const phoneInput = document.getElementById('phone');
const addressInput = document.getElementById('address');
const submitBtn = document.getElementById('submit-btn');
const profileModal = document.getElementById('profile-modal');
const adminLoginModal = document.getElementById('admin-login-modal');
const adminPanel = document.getElementById('admin-panel');
const mainSiteWrapper = document.getElementById('main-site-wrapper');

// Brauzer xotirasidan (LocalStorage) ma'lumotlarni tekshirish yoki yaratish
let usersList = JSON.parse(localStorage.getItem('registeredUsers')) || [];
let newsList = JSON.parse(localStorage.getItem('siteNews')) || [
    {
        id: 1,
        title: "Trafalgar Shifoxonasi Yangi Texnologiyalarni joriy etdi",
        text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Shifoxonamiz endi masofaviy tibbiy xizmatlarni yanada yuqori sifatda taqdim etadi. Ushbu matn admin panelni tekshirish uchun yozilgan tayyor Lorem matnidir.",
        image: "https://img.icons8.com/fluency/96/hospital.png",
        styleClass: "style-blue"
    }
];

window.addEventListener('DOMContentLoaded', () => {
    renderNews();
    updateAdminDashboard();
    
    // Agar foydalanuvchi oldin ro'yxatdan o'tgan bo'lsa, profil oynasini qayta ko'rsatmaydi
    if(!sessionStorage.getItem('userSessionActive')) {
        if(document.body) document.body.style.overflow = 'hidden'; // Skrollni yopish
    } else {
        if(profileModal) profileModal.style.display = 'none';
    }
});

[firstNameInput, lastNameInput].forEach(input => {
    if(input) {
        input.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[0-9]/g, '');
        });
    }
});

if(phoneInput) {
    phoneInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9+\s()-]/g, '');
    });
}

function isFormValid() {
    if (!firstNameInput || !lastNameInput || !phoneInput || !addressInput) return false;
    return firstNameInput.value.trim() !== '' && 
           lastNameInput.value.trim() !== '' && 
           phoneInput.value.trim() !== '' && 
           addressInput.value.trim() !== '';
}

document.addEventListener('mousemove', (e) => {
    if(!profileModal || !submitBtn) return;
    
    // Agar profil oynasi yopiq bo'lsa yoki hamma narsa to'g'ri to'ldirilgan bo'lsa tugma qochmaydi
    if (profileModal.style.display === 'none' || isFormValid()) {
        submitBtn.style.transform = 'translate(0, 0)';
        return;
    }

    const btnRect = submitBtn.getBoundingClientRect();
    const btnX = btnRect.left + btnRect.width / 2;
    const btnY = btnRect.top + btnRect.height / 2;
    
    // Sichqoncha va tugma markazi orasidagi masofa
    const distance = Math.hypot(e.clientX - btnX, e.clientY - btnY);

    // Agar sichqoncha tugmaga 120px yaqinlashsa, tugma silliq qochadi
    if (distance < 120) {
        const angle = Math.atan2(e.clientY - btnY, e.clientX - btnX);
        const pushMax = 80; // Qochish radiusi
        const pushDist = (120 - distance) * (pushMax / 120);

        const moveX = -Math.cos(angle) * pushDist;
        const moveY = -Math.sin(angle) * pushDist;

        submitBtn.style.transform = `translate(${moveX}px, ${moveY}px)`;
    }
});

if(submitBtn) {
    submitBtn.addEventListener('click', () => {
        if (isFormValid()) {
            const newUser = {
                name: `${firstNameInput.value} ${lastNameInput.value}`,
                phone: phoneInput.value,
                address: addressInput.value
            };
            
            usersList.push(newUser);
            localStorage.setItem('registeredUsers', JSON.stringify(usersList));
            sessionStorage.setItem('userSessionActive', 'true');

            // Oynani chiroyli effekt bilan yopish
            if(profileModal) {
                profileModal.classList.add('hide-modal');
                setTimeout(() => {
                    profileModal.style.display = 'none';
                    document.body.style.overflow = 'auto'; 
                    updateAdminDashboard();
                }, 600);
            }
        }
    });
}

window.openAdminLogin = function() { 
    if(adminLoginModal) adminLoginModal.style.display = 'flex'; 
}

window.closeAdminLogin = function() { 
    if(adminLoginModal) adminLoginModal.style.display = 'none'; 
}

window.checkAdminCredentials = function() {
    const userField = document.getElementById('admin-username').value;
    const passField = document.getElementById('admin-password').value;

    if(userField === "SHOHJAHON" && passField === "QWER1052") {
        if(adminLoginModal) adminLoginModal.style.display = 'none';
        if(mainSiteWrapper) mainSiteWrapper.style.display = 'none'; 
        if(adminPanel) adminPanel.style.display = 'block';         
        
        const adminForm = document.getElementById('admin-form');
        if(adminForm) adminForm.reset();
        
        updateAdminDashboard();
    } else {
        alert("Xato! Admin ismi yoki parol noto'g'ri.");
    }
}

window.logoutAdmin = function() {
    if(adminPanel) adminPanel.style.display = 'none';
    if(mainSiteWrapper) mainSiteWrapper.style.display = 'block';
}

function updateAdminDashboard() {
    const totalUsersEl = document.getElementById('total-users-count');
    const totalNewsEl = document.getElementById('total-news-count');
    const tbody = document.getElementById('users-table-body');

    if(totalUsersEl) totalUsersEl.innerText = usersList.length;
    if(totalNewsEl) totalNewsEl.innerText = newsList.length;

    if(!tbody) return;
    tbody.innerHTML = '';
    
    usersList.forEach((user, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td><b>${user.name}</b></td>
                <td>${user.phone}</td>
                <td>${user.address}</td>
            </tr>
        `;
    });
}

function renderNews() {
    const grid = document.getElementById('news-grid');
    if(!grid) return;
    
    grid.innerHTML = '';
    
    if(newsList.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; opacity:0.5; padding: 20px;">Hozircha yangiliklar yo'q...</p>`;
        return;
    }

    newsList.forEach(news => {
        const imgTag = news.image ? `<div class="service-icon"><img src="${news.image}" style="max-height:100%; border-radius:8px;" alt="Pic"></div>` : '';
        
        grid.innerHTML += `
            <div class="service-card ${news.styleClass}" id="news-card-${news.id}">
                ${imgTag}
                <h3>${news.title}</h3>
                <p>${news.text}</p>
                
                <div class="news-actions-panel">
                    <button class="action-btn style-btn" onclick="toggleNewsStyle(${news.id})">🎨 Stil</button>
                    <button class="action-btn delete-btn" onclick="deleteNews(${news.id})">🗑 O'chirish</button>
                </div>
            </div>
        `;
    });
}

window.addNewContent = function() {
    const titleEl = document.getElementById('news-title');
    const textEl = document.getElementById('news-text');
    const imageEl = document.getElementById('news-image');
    const styleSelectEl = document.getElementById('news-style-select');

    if(!titleEl || !textEl) return;

    const title = titleEl.value;
    const text = textEl.value;
    let image = imageEl ? imageEl.value.trim() : '';
    const styleClass = styleSelectEl ? styleSelectEl.value : 'style-blue';

    if(!title || !text) {
        alert("Iltimos, sarlavha va matnni to'liq kiriting!");
        return;
    }

    if(!image) {
        image = "https://img.icons8.com/fluency/48/news.png";
    }

    const newNews = {
        id: Date.now(),
        title: title,
        text: text,
        image: image,
        styleClass: styleClass
    };

    newsList.unshift(newNews); 
    localStorage.setItem('siteNews', JSON.stringify(newsList));
    
    const newsForm = document.getElementById('news-form');
    if(newsForm) newsForm.reset();
    
    renderNews();
    updateAdminDashboard();
    alert("Yangilik muvaffaqiyatli qo'shildi! News bo'limidan ko'rishingiz mumkin.");
}

window.deleteNews = function(id) {
    if(confirm("Ushbu yangilikni o'chirishni xohlaysizmi?")) {
        newsList = newsList.filter(item => item.id !== id);
        localStorage.setItem('siteNews', JSON.stringify(newsList));
        renderNews();
        updateAdminDashboard();
    }
}

window.toggleNewsStyle = function(id) {
    const styles = ['style-blue', 'style-dark', 'style-gradient'];
    
    newsList = newsList.map(item => {
        if(item.id === id) {
            let currentIndex = styles.indexOf(item.styleClass);
            let nextIndex = (currentIndex + 1) % styles.length;
            item.styleClass = styles[nextIndex];
        }
        return item;
    });
    
    localStorage.setItem('siteNews', JSON.stringify(newsList));
    renderNews();
}