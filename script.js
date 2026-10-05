function dismissLoader() {
    const loader = document.getElementById('intro-loader');
    if (loader && !loader.classList.contains('dismissed')) {
        loader.classList.add('active');
        setTimeout(() => {
            loader.classList.add('dismissed');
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
    setTimeout(dismissLoader, 1500);
});

const progressBar = document.createElement('div');
progressBar.id = 'scroll-progress';
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    progressBar.style.width = scrolled + '%';
});

const words = ["Front-End Interfaces.", "Responsive Web Apps.", "Clean JS Architectures."];
let i = 0;
let timer;

function typingEffect() {
    const typingElement = document.getElementById('typing-text');
    if (!typingElement) return;

    let word = words[i].split("");
    var loopTyping = function() {
        if (word.length > 0) {
            typingElement.innerHTML += word.shift();
        } else {
            setTimeout(deletingEffect, 2000);
            return false;
        }
        timer = setTimeout(loopTyping, 100);
    };
    loopTyping();
}

function deletingEffect() {
    const typingElement = document.getElementById('typing-text');
    if (!typingElement) return;

    let word = words[i].split("");
    var loopDeleting = function() {
        if (word.length > 0) {
            word.pop();
            typingElement.innerHTML = word.join("");
        } else {
            if (words.length > (i + 1)) {
                i++;
            } else {
                i = 0;
            }
            setTimeout(typingEffect, 500);
            return false;
        }
        timer = setTimeout(loopDeleting, 50);
    };
    loopDeleting();
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('typing-text')) {
        typingEffect();
    }
});

function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' 
        ? '<i class="fas fa-check-circle"></i>' 
        : '<i class="fas fa-exclamation-circle"></i>';

    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
    }, 4000);
}

const firebaseConfig = {
    apiKey: "AIzaSyA97oVLYP7xzJWV0jyFVV5n2pwEGdpvLds",
    authDomain: "kyrillos-remon.firebaseapp.com",
    projectId: "kyrillos-remon",
    storageBucket: "kyrillos-remon.firebasestorage.app",
    messagingSenderId: "274277525849",
    appId: "1:274277525849:web:bcd0d4111a22164aa30448"
};

if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = (typeof firebase !== 'undefined') ? firebase.firestore() : null;

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

let allProjectsData = [];
let currentIndex = 0;

function setupRealtimeProjects() {
    const grid = document.getElementById('portfolio-grid');
    if (!grid || !db) return;

    db.collection("projects").onSnapshot(snapshot => {
        allProjectsData = [];
        snapshot.forEach(doc => {
            allProjectsData.push({ id: doc.id, ...doc.data() });
        });

        // Sort by order ASC, fallback to createdAt DESC
        allProjectsData.sort((a, b) => {
            const orderA = typeof a.order === 'number' ? a.order : 999;
            const orderB = typeof b.order === 'number' ? b.order : 999;
            if (orderA !== orderB) return orderA - orderB;
            const timeA = a.createdAt ? a.createdAt.seconds || 0 : 0;
            const timeB = b.createdAt ? b.createdAt.seconds || 0 : 0;
            return timeB - timeA;
        });

        if (allProjectsData.length === 0) {
            grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-muted);">No projects found yet.</p>';
            document.getElementById('pagination-container').style.display = 'none';
            return;
        }

        if (currentIndex >= allProjectsData.length) {
            currentIndex = Math.max(0, allProjectsData.length - 1);
        }

        renderCurrentProject();
    }, err => {
        console.error("Error listening to projects:", err);
    });
}

function renderCurrentProject() {
    const grid = document.getElementById('portfolio-grid');
    const paginationContainer = document.getElementById('pagination-container');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const pageIndicator = document.getElementById('page-indicator');

    if (!grid || allProjectsData.length === 0) return;

    grid.innerHTML = '';
    const data = allProjectsData[currentIndex];
    const techList = typeof data.tech === 'string' ? data.tech.split(',') : (data.tech || []);

    const card = document.createElement('div');
    card.className = 'project-card single-project-card';

    const techBadges = techList.map(t => 
        `<span class="tech-tag">${escapeHtml(t.trim())}</span>`
    ).join('');

    const githubBtn = data.githubUrl ? `
        <a href="${escapeHtml(data.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn-github" aria-label="Code">
            <i class="fab fa-github"></i> <span>Code</span>
        </a>
    ` : '';

    card.innerHTML = `
        <div class="project-img">
            <img src="${escapeHtml(data.imageUrl)}" alt="${escapeHtml(data.title)}" loading="lazy">
        </div>
        <div class="project-info">
            <h3>${escapeHtml(data.title)}</h3>
            <p>${escapeHtml(data.description)}</p>
            <div class="project-tech">
                ${techBadges}
            </div>
            <div class="project-links-container">
                <a href="${escapeHtml(data.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-live-demo">
                    <span>Live Demo</span> <i class="fas fa-external-link-alt"></i>
                </a>
                ${githubBtn}
            </div>
        </div>
    `;
    grid.appendChild(card);

    if (paginationContainer) {
        paginationContainer.style.display = 'flex';
        pageIndicator.textContent = `${currentIndex + 1} / ${allProjectsData.length}`;

        prevBtn.disabled = (currentIndex === 0);
        nextBtn.disabled = (currentIndex === allProjectsData.length - 1);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setupRealtimeProjects();

    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                renderCurrentProject();
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentIndex < allProjectsData.length - 1) {
                currentIndex++;
                renderCurrentProject();
            }
        });
    }
});

const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksList = document.getElementById('nav-links');

if (mobileMenuBtn && navLinksList) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('is-active');
        navLinksList.classList.toggle('active');
    });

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

const navbar = document.querySelector('nav');
const sections = document.querySelectorAll('section, header');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    let currentSectionId = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 120;
        const sectionHeight = section.offsetHeight;
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            currentSectionId = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (currentSectionId && link.getAttribute('href').includes(currentSectionId)) {
            link.classList.add('active');
        }
    });
});

const form = document.getElementById('my-contact-form');

if (form && db) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const honeypot = document.getElementById('honeypot');
        if (honeypot && honeypot.value) return;

        const btn = document.getElementById('btn-submit-text');
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sending...`;
        btn.disabled = true;

        db.collection("messages").add({
            name: document.getElementById('user_name').value,
            email: document.getElementById('user_email').value,
            message: document.getElementById('user_message').value,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            showToast("Thank you! Your message has been sent successfully.", "success");
            form.reset();
        })
        .catch(err => {
            showToast("Failed to send message: " + err.message, "error");
        })
        .finally(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
        });
    });
}

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

document.addEventListener('DOMContentLoaded', () => {
    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => revealObserver.observe(el));
});
