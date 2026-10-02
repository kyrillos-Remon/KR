document.documentElement.style.overflow = 'hidden';
document.body.style.overflow = 'hidden';

window.addEventListener('load', () => {
    const loader = document.getElementById('intro-loader');
    setTimeout(() => {
        if (loader) {
            loader.classList.add('active');
            setTimeout(() => {
                loader.remove();
                document.documentElement.style.overflow = '';
                document.body.style.overflow = '';
            }, 1200);
        }
    }, 1200);
});

const firebaseConfig = {
    apiKey: "AIzaSyA97oVLYP7xzJWV0jyFVV5n2pwEGdpvLds",
    authDomain: "kyrillos-remon.firebaseapp.com",
    projectId: "kyrillos-remon",
    storageBucket: "kyrillos-remon.firebasestorage.app",
    messagingSenderId: "274277525849",
    appId: "1:274277525849:web:bcd0d4111a22164aa30448"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Fetch Dynamic Projects
async function loadDynamicProjects() {
    const grid = document.getElementById('portfolio-grid');
    if (!grid) return;

    try {
        const snapshot = await db.collection("projects").orderBy("createdAt", "desc").get();
        if (snapshot.empty) return;

        grid.innerHTML = '';

        snapshot.forEach(doc => {
            const data = doc.data();
            const techList = typeof data.tech === 'string' ? data.tech.split(',') : (data.tech || []);

            const card = document.createElement('div');
            card.className = 'project-card';
            card.setAttribute('data-tilt', '');

            const techBadges = techList.map(t => 
                `<span style="background: rgba(168, 85, 247, 0.1); color: #a855f7; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600;">${escapeHtml(t.trim())}</span>`
            ).join('');

            card.innerHTML = `
                <div class="project-img">
                    <img src="${escapeHtml(data.imageUrl)}" alt="${escapeHtml(data.title)}" loading="lazy">
                </div>
                <div class="project-info">
                    <h3>${escapeHtml(data.title)}</h3>
                    <p>${escapeHtml(data.description)}</p>
                    <div class="project-tech" style="margin: 10px 0; display: flex; gap: 8px; flex-wrap: wrap;">
                        ${techBadges}
                    </div>
                    <div class="project-links-container">
                        <a href="${escapeHtml(data.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-live-demo">
                            <span>Live Preview</span> <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });

        if (typeof VanillaTilt !== 'undefined') {
            VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
                max: 8,
                speed: 400,
                glare: true,
                "max-glare": 0.15
            });
        }

    } catch (err) {
        console.error("Error loading projects:", err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('intro-loader');
    
    // إخفاء الـ Loader دائماً حتى لو حدث خطأ في أي مكتبة أخرى
    setTimeout(() => {
        if (loader) {
            loader.classList.add('active');
            setTimeout(() => {
                loader.style.display = 'none';
                document.documentElement.style.overflow = '';
                document.body.style.overflow = '';
            }, 1000);
        }
    }, 1000);
});

// Mobile Nav
const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksList = document.getElementById('nav-links');

mobileMenuBtn.addEventListener('click', () => {
    mobileMenuBtn.classList.toggle('is-active');
    navLinksList.classList.toggle('active');
});

// Contact Form
const form = document.getElementById('my-contact-form');
const modal = document.getElementById('thanks-modal');

form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (document.getElementById('honeypot').value) return;

    db.collection("messages").add({
        name: document.getElementById('user_name').value,
        email: document.getElementById('user_email').value,
        message: document.getElementById('user_message').value,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then(() => {
        modal.classList.add('active');
        form.reset();
    });
});

function closeModal() {
    modal.classList.remove('active');
}
