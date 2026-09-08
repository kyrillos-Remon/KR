function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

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

const portfolioContainer = document.getElementById('portfolio-container');
const projectsCountElement = document.getElementById('projects-count');
const toggleWrapper = document.getElementById('toggle-wrapper');
const toggleProjectsBtn = document.getElementById('toggle-projects-btn');

const INITIAL_PROJECTS_COUNT = 2;

db.collection("projects").orderBy("createdAt", "desc").onSnapshot(snapshot => {
    if (!portfolioContainer) return;
    portfolioContainer.innerHTML = '';

    if (projectsCountElement) {
        projectsCountElement.textContent = snapshot.docs.length + "+";
    }

    if (snapshot.empty) {
        portfolioContainer.innerHTML = '<p style="text-align: center; grid-column: 1/-1; color: #888;">No projects added yet.</p>';
        if (toggleWrapper) toggleWrapper.style.display = 'none';
        return;
    }

    snapshot.docs.forEach((doc, index) => {
        const data = doc.data();

        const techStack = data.tech 
            ? data.tech.split(',').map(t => `<span class="tech-tag">${escapeHtml(t.trim())}</span>`).join(' ') 
            : '';

        const isHidden = index >= INITIAL_PROJECTS_COUNT;

        const card = document.createElement('div');
        card.className = `project-card ${isHidden ? 'hidden-project' : ''}`;
        if (isHidden) card.style.display = 'none';

        const githubLinkHtml = data.githubLink 
            ? `<a href="${escapeHtml(data.githubLink)}" target="_blank" class="project-link github-link"><i class="fab fa-github"></i> Code</a>` 
            : '';

        card.innerHTML = `
            <div class="project-img">
                <img src="${escapeHtml(data.image)}" alt="${escapeHtml(data.title)}">
            </div>
            <div class="project-info">
                <h3>${escapeHtml(data.title)}</h3>
                <p>${escapeHtml(data.description)}</p>
                <div class="project-tech" style="display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0;">${techStack}</div>
                <div class="project-links-container" style="display: flex; gap: 15px; align-items: center; margin-top: 15px;">
                    <a href="${escapeHtml(data.demoLink)}" target="_blank" class="project-link">Live Demo <i class="fas fa-arrow-right"></i></a>
                    ${githubLinkHtml}
                </div>
            </div>
        `;

        portfolioContainer.appendChild(card);
    });

    if (snapshot.docs.length > INITIAL_PROJECTS_COUNT) {
        toggleWrapper.style.display = 'block';
    } else {
        toggleWrapper.style.display = 'none';
    }
});

if (toggleProjectsBtn) {
    toggleProjectsBtn.addEventListener('click', () => {
        const hiddenProjects = document.querySelectorAll('.hidden-project');
        const isExpanded = toggleProjectsBtn.getAttribute('data-expanded') === 'true';

        hiddenProjects.forEach(proj => {
            proj.style.display = isExpanded ? 'none' : 'flex';
        });

        if (isExpanded) {
            toggleProjectsBtn.innerHTML = 'Show More <i class="fas fa-chevron-down"></i>';
            toggleProjectsBtn.setAttribute('data-expanded', 'false');
        } else {
            toggleProjectsBtn.innerHTML = 'Show Less <i class="fas fa-chevron-up"></i>';
            toggleProjectsBtn.setAttribute('data-expanded', 'true');
        }
    });
}

const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksList = document.getElementById('nav-links');
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('is-active');
        navLinksList.classList.toggle('active');
    });
}

document.addEventListener('click', (e) => {
    if (mobileMenuBtn && navLinksList && !mobileMenuBtn.contains(e.target) && !navLinksList.contains(e.target)) {
        mobileMenuBtn.classList.remove('is-active');
        navLinksList.classList.remove('active');
    }
});

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        if (mobileMenuBtn) mobileMenuBtn.classList.remove('is-active');
        if (navLinksList) navLinksList.classList.remove('active');
    });
});

const form = document.getElementById('my-contact-form');
const modal = document.getElementById('thanks-modal');
const MAX_DAILY_MESSAGES = 3;

if (form) {
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        const honeypot = document.getElementById('honeypot').value;
        if (honeypot) return;

        const today = new Date().toISOString().split('T')[0];
        let savedData = JSON.parse(localStorage.getItem('userMsgLimit')) || { count: 0, date: today };

        if (savedData.date !== today) savedData = { count: 0, date: today };

        if (savedData.count >= MAX_DAILY_MESSAGES) {
            showLimitReachedModal();
            form.reset();
            return;
        }

        setSubmittingState(true);

        db.collection("messages").add({
            name: document.getElementById('user_name').value,
            email: document.getElementById('user_email').value,
            message: document.getElementById('user_message').value,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            savedData.count += 1;
            localStorage.setItem('userMsgLimit', JSON.stringify(savedData));
            showSuccessModal(MAX_DAILY_MESSAGES - savedData.count);
            form.reset();
            setSubmittingState(false);
        })
        .catch((error) => {
            console.error("Error sending message: ", error);
            alert("Something went wrong, please try again!");
            setSubmittingState(false);
        });
    });
}

function closeModal() { if (modal) modal.classList.remove('active'); }

function setSubmittingState(isSubmitting) {
    const submitBtn = document.getElementById('btn-submit-text');
    if (!submitBtn) return;
    if (isSubmitting) {
        submitBtn.innerHTML = "Sending... <i class='fas fa-spinner fa-spin'></i>";
        submitBtn.style.opacity = "0.7";
        submitBtn.style.pointerEvents = "none";
    } else {
        submitBtn.innerHTML = "Send Message <i class='fas fa-paper-plane'></i>";
        submitBtn.style.opacity = "1";
        submitBtn.style.pointerEvents = "auto";
    }
}

function showSuccessModal(remaining) {
    if (!modal) return;
    const modalTitle = modal.querySelector('h3');
    const modalDesc = modal.querySelector('p');
    if (modalTitle) modalTitle.textContent = "Thanks!";
    if (modalDesc) {
        modalDesc.textContent = remaining > 0 
            ? `Thank you for contacting us. We will get back to you soon. (${remaining} message(s) left today)`
            : "Thank you for contacting us. You have reached your daily limit of 3 messages.";
    }
    modal.classList.add('active');
}

function showLimitReachedModal() {
    if (!modal) return;
    const modalTitle = modal.querySelector('h3');
    const modalDesc = modal.querySelector('p');
    if (modalTitle) modalTitle.textContent = "Daily Limit Reached";
    if (modalDesc) modalDesc.textContent = "You have already sent 3 messages today. Please try again tomorrow!";
    modal.classList.add('active');
}

const sections = document.querySelectorAll('section');
const navLi = document.querySelectorAll('nav .nav-links li a');

const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLi.forEach(a => {
                a.classList.remove('active');
                if (a.getAttribute('href') === `#${id}`) a.classList.add('active');
            });
        }
    });
}, { rootMargin: '-50% 0px -50% 0px' });

sections.forEach(section => navObserver.observe(section));

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15, rootMargin: "0px 0px -100px 0px" });

document.querySelectorAll('.reveal').forEach(section => revealObserver.observe(section));
