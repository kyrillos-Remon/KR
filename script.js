// Ensure body scroll is active when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('intro-loader');
    
    if (loader) {
        setTimeout(() => {
            loader.classList.add('active');
            setTimeout(() => {
                loader.style.display = 'none';
                document.body.style.overflow = 'auto';
            }, 600);
        }, 600);
    } else {
        document.body.style.overflow = 'auto';
    }
});

// Firebase Configuration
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

// Mobile Navigation Toggle
const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksList = document.getElementById('nav-links');

if (mobileMenuBtn && navLinksList) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('is-active');
        navLinksList.classList.toggle('active');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('is-active');
            navLinksList.classList.remove('active');
        });
    });
}

// Show More / Show Less Projects Logic
const toggleBtn = document.getElementById('toggle-projects-btn');
if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
        const extraProjects = document.querySelectorAll('.extra-project');
        const isExpanded = toggleBtn.getAttribute('data-expanded') === 'true';

        extraProjects.forEach(proj => {
            if (isExpanded) {
                proj.classList.remove('show');
                setTimeout(() => proj.classList.add('hidden'), 400);
            } else {
                proj.classList.remove('hidden');
                setTimeout(() => proj.classList.add('show'), 10);
            }
        });

        if (isExpanded) {
            toggleBtn.innerHTML = `Show More <i class="fas fa-chevron-down" style="margin-left: 8px;"></i>`;
            toggleBtn.setAttribute('data-expanded', 'false');
        } else {
            toggleBtn.innerHTML = `Show Less <i class="fas fa-chevron-up" style="margin-left: 8px;"></i>`;
            toggleBtn.setAttribute('data-expanded', 'true');
        }
    });
}

// Contact Form Handler
const form = document.getElementById('my-contact-form');
const modal = document.getElementById('thanks-modal');

if (form && modal) {
    const modalTitle = modal.querySelector('h3');
    const modalDesc = modal.querySelector('p');
    const submitBtn = document.getElementById('btn-submit-text');
    const MAX_DAILY_MESSAGES = 3;

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        const honeypot = document.getElementById('honeypot').value;
        if (honeypot) return;

        const today = new Date().toISOString().split('T')[0];
        let savedData = JSON.parse(localStorage.getItem('userMsgLimit')) || { count: 0, date: today };

        if (savedData.date !== today) {
            savedData = { count: 0, date: today };
        }

        if (savedData.count >= MAX_DAILY_MESSAGES) {
            showLimitReachedModal(modalTitle, modalDesc, modal);
            form.reset();
            return;
        }

        setSubmittingState(submitBtn, true);

        db.collection("messages").add({
            name: document.getElementById('user_name').value,
            email: document.getElementById('user_email').value,
            message: document.getElementById('user_message').value,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            savedData.count += 1;
            localStorage.setItem('userMsgLimit', JSON.stringify(savedData));

            const remaining = MAX_DAILY_MESSAGES - savedData.count;
            showSuccessModal(modalTitle, modalDesc, modal, remaining);
            
            form.reset();
            setSubmittingState(submitBtn, false);
        })
        .catch((error) => {
            console.error("Error sending message: ", error);
            alert("Something went wrong, please try again!");
            setSubmittingState(submitBtn, false);
        });
    });
}

function closeModal() {
    const modal = document.getElementById('thanks-modal');
    if (modal) modal.classList.remove('active');
}

function setSubmittingState(btn, isSubmitting) {
    if (!btn) return;
    if (isSubmitting) {
        btn.innerHTML = "Sending... <i class='fas fa-spinner fa-spin'></i>";
        btn.style.opacity = "0.7";
        btn.style.pointerEvents = "none";
    } else {
        btn.innerHTML = "Send Message <i class='fas fa-paper-plane'></i>";
        btn.style.opacity = "1";
        btn.style.pointerEvents = "auto";
    }
}

function showSuccessModal(title, desc, modal, remaining) {
    title.textContent = "Thanks!";
    if (remaining > 0) {
        desc.textContent = `Thank you for contacting us. We will get back to you soon. (You can send ${remaining} more message${remaining > 1 ? 's' : ''} today)`;
    } else {
        desc.textContent = "Thank you for contacting us. You have reached your daily limit of 3 messages for today.";
    }
    modal.classList.add('active');
}

function showLimitReachedModal(title, desc, modal) {
    title.textContent = "Daily Limit Reached";
    desc.textContent = "You have already sent 3 messages today. Please try again tomorrow!";
    modal.classList.add('active');
}

// Scroll Intersection Observers
const sections = document.querySelectorAll('section');
const navLi = document.querySelectorAll('nav .nav-links li a');

if (sections.length > 0) {
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLi.forEach(a => {
                    a.classList.remove('active');
                    if (a.getAttribute('href') === `#${id}`) {
                        a.classList.add('active');
                    }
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
}
