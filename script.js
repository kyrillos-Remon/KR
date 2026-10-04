// Remove loader safely on load
function dismissLoader() {
    const loader = document.getElementById('intro-loader');
    if (loader) {
        loader.classList.add('active');
        setTimeout(() => {
            loader.style.display = 'none';
            if (loader.parentNode) loader.parentNode.removeChild(loader);
            document.documentElement.style.overflow = 'auto';
            document.body.style.overflow = 'auto';
        }, 800);
    } else {
        document.documentElement.style.overflow = 'auto';
        document.body.style.overflow = 'auto';
    }
}

window.addEventListener('load', dismissLoader);
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(dismissLoader, 1500); // Fallback timeout
});

// Firebase Setup
const firebaseConfig = {
    apiKey: "AIzaSyA97oVLYP7xzJWV0jyFVV5n2pwEGdpvLds",
    authDomain: "kyrillos-remon.firebaseapp.com",
    projectId: "kyrillos-remon",
    storageBucket: "kyrillos-remon.firebasestorage.app",
    messagingSenderId: "274277525849",
    appId: "1:274277525849:web:bcd0d4111a22164aa30448"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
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
    } catch (err) {
        console.error("Error loading projects:", err);
    }
}

document.addEventListener('DOMContentLoaded', loadDynamicProjects);

// Mobile Nav Menu Handler
const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksList = document.getElementById('nav-links');

if (mobileMenuBtn && navLinksList) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('is-active');
        navLinksList.classList.toggle('active');
    });

    // Close menu when clicking on any nav link
    const navLinksItems = document.querySelectorAll('.nav-links a');
    navLinksItems.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinksList.classList.contains('active')) {
                navLinksList.classList.remove('active');
                mobileMenuBtn.classList.remove('is-active');
            }
        });
    });
}

// Contact Form Handler
const form = document.getElementById('my-contact-form');
const modal = document.getElementById('thanks-modal');

if (form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const honeypot = document.getElementById('honeypot');
        if (honeypot && honeypot.value) return;

        db.collection("messages").add({
            name: document.getElementById('user_name').value,
            email: document.getElementById('user_email').value,
            message: document.getElementById('user_message').value,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            if (modal) modal.classList.add('active');
            form.reset();
        })
        .catch(err => {
            alert("Error sending message: " + err.message);
        });
    });
}

function closeModal() {
    if (modal) modal.classList.remove('active');
}

// Smooth Intersection Observer for Scroll Animations
const revealObserverOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: "0px 0px -40px 0px"
};

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            
            // Stagger animation for grid cards
            const children = entry.target.querySelectorAll('.feature-card, .skill-card, .project-card');
            children.forEach((child, index) => {
                child.style.transitionDelay = `${index * 0.12}s`;
            });

            observer.unobserve(entry.target);
        }
    });
}, revealObserverOptions);

document.addEventListener('DOMContentLoaded', () => {
    const revealSections = document.querySelectorAll('.reveal');
    revealSections.forEach(section => revealObserver.observe(section));
});
