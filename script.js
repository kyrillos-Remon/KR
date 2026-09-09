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

// جلب المشاريع ديناميكياً من Firebase
function loadPublicProjects() {
    const grid = document.getElementById('portfolio-projects-grid');
    if (!grid) return;

    db.collection("projects").orderBy("timestamp", "desc").onSnapshot((snapshot) => {
        grid.innerHTML = '';
        if (snapshot.empty) {
            grid.innerHTML = '<p style="text-align: center; color: #888; grid-column: 1/-1;">No projects added yet.</p>';
            return;
        }

        snapshot.forEach((doc) => {
            const data = doc.data();
            const techBadges = data.tech ? data.tech.map(t => `<span style="background: rgba(168, 85, 247, 0.1); color: #a855f7; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600;">${escapeHtml(t)}</span>`).join(' ') : '';

            const card = document.createElement('div');
            card.className = 'project-card';
            card.innerHTML = `
                <div class="project-img">
                    <img src="${escapeHtml(data.image)}" alt="${escapeHtml(data.title)}" loading="lazy">
                </div>
                <div class="project-info">
                    <h3>${escapeHtml(data.title)}</h3>
                    <p>${escapeHtml(data.description)}</p>
                    <div class="project-tech" style="margin: 10px 0; display: flex; gap: 8px; flex-wrap: wrap;">
                        ${techBadges}
                    </div>
                    <div class="project-links-container">
                        <a href="${escapeHtml(data.github)}" target="_blank" class="project-link">View Code <i class="fab fa-github"></i></a>
                        <a href="${escapeHtml(data.demo)}" target="_blank" class="project-link">Live Demo <i class="fas fa-arrow-right"></i></a>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    });
}

document.addEventListener('DOMContentLoaded', loadPublicProjects);

// نموذج التواصل وحماية Honeypot
const form = document.getElementById('my-contact-form');
if (form) {
    form.addEventListener('submit', function(event) {
        event.preventDefault();

        const honeypot = document.getElementById('honeypot').value;
        if (honeypot) return; // حظر البوتات فوراً

        const name = document.getElementById('user_name').value.trim();
        const email = document.getElementById('user_email').value.trim();
        const message = document.getElementById('user_message').value.trim();

        if (!name || !email || !message) return;

        db.collection("messages").add({
            name: name,
            email: email,
            message: message,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => {
            alert("Message sent successfully!");
            form.reset();
        }).catch(() => {
            alert("Error sending message.");
        });
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
