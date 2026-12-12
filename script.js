function dismissLoader() {
    const loader = document.getElementById('intro-loader');
    if (loader && !loader.classList.contains('dismissed') && !loader.dataset.dismissing) {
        loader.dataset.dismissing = 'true';
        setTimeout(() => {
            loader.classList.add('active');
            setTimeout(() => {
                loader.classList.add('dismissed');
                document.documentElement.style.overflow = 'auto';
                document.body.style.overflow = 'auto';
            }, 300);
        }, 200);
    } else if (!loader || loader.classList.contains('dismissed')) {
        document.documentElement.style.overflow = 'auto';
        document.body.style.overflow = 'auto';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const codeElem = document.getElementById('loader-code-text');
    if (!codeElem) return;

    const codeString = "> initializing kyrillos.sbs...\n> loading frontend stack...\n> status: ready [OK]";
    let idx = 0;

    function typeCode() {
        if (idx < codeString.length) {
            codeElem.innerHTML += codeString.charAt(idx) === '\n' ? '<br>' : codeString.charAt(idx);
            idx++;
            setTimeout(typeCode, 12);
        }
    }
    typeCode();

    const loaderEl = document.getElementById('intro-loader');
    if (loaderEl) {
        loaderEl.addEventListener('click', () => {
            loaderEl.classList.add('dismissed');
            document.documentElement.style.overflow = 'auto';
            document.body.style.overflow = 'auto';
        });
    }

    setTimeout(dismissLoader, 900);
});

window.addEventListener('load', () => {
    setTimeout(dismissLoader, 700);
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
    
    const icon = document.createElement('i');
    icon.className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';

    const msg = document.createElement('span');
    msg.textContent = message;

    toast.append(icon, document.createTextNode(' '), msg);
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
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function safeHttpUrl(raw) {
    try {
        const u = new URL(String(raw || '').trim());
        return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '#';
    } catch (e) {
        return '#';
    }
}

let allProjectsData = [];
let currentIndex = 0;

async function loadDynamicProjects() {
    const grid = document.getElementById('portfolio-grid');
    if (!grid) return;
    if (!db) {
        grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-muted);">Projects are temporarily unavailable. Please try again later.</p>';
        updateNavButtons();
        return;
    }

    try {
        const snapshot = await db.collection("projects").get();
        if (snapshot.empty) {
            grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-muted);">No projects found yet.</p>';
            updateNavButtons();
            return;
        }

        allProjectsData = [];
        snapshot.forEach(doc => {
            allProjectsData.push({ id: doc.id, ...doc.data() });
        });

        allProjectsData.sort((a, b) => (a.order || 999) - (b.order || 999));

        renderProjects();
        setupNavigation();
        setupSwipeEvents();
    } catch (err) {
        console.error("Error loading projects:", err);
        grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--text-muted);">Projects are temporarily unavailable. Please try again later.</p>';
        updateNavButtons();
    }
}

function getVisibleCount() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
}

function getGapSize() {
    if (window.innerWidth <= 768) return 20;
    if (window.innerWidth <= 1024) return 20;
    return 30;
}

function renderProjects() {
    const grid = document.getElementById('portfolio-grid');
    if (!grid) return;

    grid.innerHTML = '';

    allProjectsData.forEach(data => {
        const techList = typeof data.tech === 'string' ? data.tech.split(',') : (data.tech || []);
        
        const card = document.createElement('div');
        card.className = 'project-card';

        const techBadges = techList.map(t => 
            `<span class="tech-tag">${escapeHtml(t.trim())}</span>`
        ).join('');

        const githubBtn = data.githubUrl ? `
            <a href="${escapeHtml(safeHttpUrl(data.githubUrl))}" target="_blank" rel="noopener noreferrer" class="btn-github" aria-label="Code">
                <i class="fab fa-github"></i> <span>Code</span>
            </a>
        ` : '';

        card.innerHTML = `
            <div class="project-img">
                <img src="${escapeHtml(safeHttpUrl(data.imageUrl))}" alt="${escapeHtml(data.title)}" loading="lazy" onerror="this.onerror=null;this.src='kr.webp';">
            </div>
            <div class="project-info">
                <h3>${escapeHtml(data.title)}</h3>
                <p>${escapeHtml(data.description)}</p>
                <div class="project-tech">
                    ${techBadges}
                </div>
                <div class="project-links-container">
                    <a href="${escapeHtml(safeHttpUrl(data.liveUrl))}" target="_blank" rel="noopener noreferrer" class="btn-live-demo">
                        <span>Live Demo</span> <i class="fas fa-external-link-alt"></i>
                    </a>
                    ${githubBtn}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    updateCarouselTransform();
}

function updateCarouselTransform() {
    const grid = document.getElementById('portfolio-grid');
    if (!grid) return;

    const visibleCount = getVisibleCount();
    const maxIndex = Math.max(0, allProjectsData.length - visibleCount);

    if (currentIndex > maxIndex) {
        currentIndex = maxIndex;
    }

    const gap = getGapSize();
    const wrapperWidth = grid.parentElement.clientWidth;
    const cardWidth = (wrapperWidth - (gap * (visibleCount - 1))) / visibleCount;
    const moveAmount = (cardWidth + gap) * currentIndex;

    grid.style.transform = `translateX(-${moveAmount}px)`;

    updateNavButtons();
}

function updateNavButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (!prevBtn || !nextBtn) return;

    const visibleCount = getVisibleCount();
    const maxIndex = Math.max(0, allProjectsData.length - visibleCount);

    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= maxIndex;
}

function setupNavigation() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    if (prevBtn) {
        prevBtn.onclick = () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateCarouselTransform();
            }
        };
    }

    if (nextBtn) {
        nextBtn.onclick = () => {
            const visibleCount = getVisibleCount();
            const maxIndex = Math.max(0, allProjectsData.length - visibleCount);
            if (currentIndex < maxIndex) {
                currentIndex++;
                updateCarouselTransform();
            }
        };
    }

    window.addEventListener('resize', () => {
        updateCarouselTransform();
    });
}

function setupSwipeEvents() {
    const wrapper = document.querySelector('.portfolio-carousel-wrapper');
    const grid = document.getElementById('portfolio-grid');
    if (!wrapper || !grid) return;

    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let isDragging = false;
    let hasMoved = false;

    function getPositionX(event) {
        return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
    }

    function touchStart(event) {
        if (event.target.closest('.btn-live-demo') || event.target.closest('.btn-github') || event.target.closest('a')) {
            return;
        }

        isDragging = true;
        hasMoved = false;
        startX = getPositionX(event);

        const visibleCount = getVisibleCount();
        const gap = getGapSize();
        const cardWidth = (grid.parentElement.clientWidth - (gap * (visibleCount - 1))) / visibleCount;
        prevTranslate = -((cardWidth + gap) * currentIndex);
    }

    function touchMove(event) {
        if (!isDragging) return;
        const currentPosition = getPositionX(event);
        const diff = currentPosition - startX;

        if (Math.abs(diff) > 8) {
            hasMoved = true;
            grid.classList.add('swiping');
            currentTranslate = prevTranslate + diff;
            grid.style.transform = `translateX(${currentTranslate}px)`;
        }
    }

    function touchEnd() {
        if (!isDragging) return;
        isDragging = false;
        grid.classList.remove('swiping');

        if (hasMoved) {
            const movedBy = currentTranslate - prevTranslate;
            const visibleCount = getVisibleCount();
            const maxIndex = Math.max(0, allProjectsData.length - visibleCount);

            if (movedBy < -40 && currentIndex < maxIndex) {
                currentIndex++;
            } else if (movedBy > 40 && currentIndex > 0) {
                currentIndex--;
            }
        }

        updateCarouselTransform();
    }

    wrapper.addEventListener('touchstart', touchStart, { passive: true });
    wrapper.addEventListener('touchmove', touchMove, { passive: true });
    wrapper.addEventListener('touchend', touchEnd);

    wrapper.addEventListener('mousedown', touchStart);
    wrapper.addEventListener('mousemove', touchMove);
    wrapper.addEventListener('mouseup', touchEnd);
    wrapper.addEventListener('mouseleave', () => {
        if (isDragging) touchEnd();
    });
}

document.addEventListener('DOMContentLoaded', loadDynamicProjects);

const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksList = document.getElementById('nav-links');

if (mobileMenuBtn && navLinksList) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('is-active');
        const isOpen = navLinksList.classList.toggle('active');
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    const navLinksItems = document.querySelectorAll('.nav-links a');
    navLinksItems.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinksList.classList.contains('active')) {
                navLinksList.classList.remove('active');
                mobileMenuBtn.classList.remove('is-active');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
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

if (form) {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const honeypot = document.getElementById('honeypot');
        if (honeypot && honeypot.value) return;

        if (!db) {
            showToast("Messaging is temporarily unavailable. Please try again later.", "error");
            return;
        }

        const name = document.getElementById('user_name').value.trim();
        const email = document.getElementById('user_email').value.trim();
        const message = document.getElementById('user_message').value.trim();

        if (!name || name.length > 100) {
            showToast("Please enter a valid name (up to 100 characters).", "error");
            return;
        }
        if (!email || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showToast("Please enter a valid email address.", "error");
            return;
        }
        if (!message || message.length > 2000) {
            showToast("Please enter a message (up to 2000 characters).", "error");
            return;
        }

        const btn = document.getElementById('btn-submit-text');
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sending...`;
        btn.disabled = true;

        db.collection("messages").add({
            name: name,
            email: email,
            message: message,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            showToast("Thank you! Your message has been sent successfully.", "success");
            form.reset();
        })
        .catch(err => {
            console.error("Error sending message:", err);
            showToast("Failed to send message. Please try again later.", "error");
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
