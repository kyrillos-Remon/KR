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

if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

const mobileMenuBtn = document.getElementById('mobile-menu');
const navLinksList = document.getElementById('nav-links');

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

const form = document.getElementById('my-contact-form');
const modal = document.getElementById('thanks-modal');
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

        const remaining = MAX_DAILY_MESSAGES - savedData.count;
        showSuccessModal(remaining);
        
        form.reset();
        setSubmittingState(false);
    })
    .catch((error) => {
        console.error("Error sending message: ", error);
        alert("Something went wrong, please try again!");
        setSubmittingState(false);
    });
});

function closeModal() {
    modal.classList.remove('active');
}

function setSubmittingState(isSubmitting) {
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
    modalTitle.textContent = "Thanks!";
    if (remaining > 0) {
        modalDesc.textContent = `Thank you for contacting us. We will get back to you soon. (You can send ${remaining} more message${remaining > 1 ? 's' : ''} today)`;
    } else {
        modalDesc.textContent = "Thank you for contacting us. You have reached your daily limit of 3 messages for today.";
    }
    modal.classList.add('active');
}

function showLimitReachedModal() {
    modalTitle.textContent = "Daily Limit Reached";
    modalDesc.textContent = "You have already sent 3 messages today. Please try again tomorrow!";
    modal.classList.add('active');
}

const sections = document.querySelectorAll('section');
const navLi = document.querySelectorAll('nav .nav-links li a');

const navObserverOptions = {
    root: null,
    rootMargin: '-50% 0px -50% 0px',
    threshold: 0
};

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
}, navObserverOptions);

sections.forEach(section => navObserver.observe(section));

const revealObserverOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: "0px 0px -100px 0px"
};

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
        }
    });
}, revealObserverOptions);

const revealSections = document.querySelectorAll('.reveal');
revealSections.forEach(section => revealObserver.observe(section));
