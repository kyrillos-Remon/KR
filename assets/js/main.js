import { db } from './firebase-config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const typewriterElement = document.getElementById('typewriter');
const words = ["Front-End Developer", "UI/UX Enthusiast", "Web Performance Optimizer", "Python Explorer"];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeEffect() {
    if (!typewriterElement) return;
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
        typewriterElement.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typewriterElement.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
    }

    let typeSpeed = isDeleting ? 50 : 100;

    if (!isDeleting && charIndex === currentWord.length) {
        typeSpeed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        typeSpeed = 500;
    }

    setTimeout(typeEffect, typeSpeed);
}

window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    const progressBar = document.getElementById('scroll-progress');
    if (progressBar) progressBar.style.width = scrolled + '%';
});

async function loadProjects() {
    const container = document.getElementById("portfolio-container");
    const projectsCount = document.getElementById("projects-count");
    if (!container) return;

    try {
        const querySnapshot = await getDocs(collection(db, "projects"));
        container.innerHTML = "";
        let count = 0;

        querySnapshot.forEach((docSnap) => {
            count++;
            const data = docSnap.data();
            const projectCard = document.createElement("div");
            projectCard.className = "project-card";
            projectCard.setAttribute("data-tilt", "");

            projectCard.innerHTML = `
                <div class="project-img">
                    <img src="${data.image || 'kr2.png'}" alt="${data.title || 'Project'}">
                </div>
                <h3>${data.title || 'Project Title'}</h3>
                <p>${data.description || ''}</p>
                ${data.link ? `<a href="${data.link}" target="_blank" class="btn-secondary" style="margin-top: 15px; text-align: center;">View Project</a>` : ''}
            `;
            container.appendChild(projectCard);
        });

        if (projectsCount) projectsCount.textContent = count;

        if (typeof VanillaTilt !== 'undefined') {
            VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
                max: 15,
                speed: 400,
                glare: true,
                "max-glare": 0.2
            });
        }
    } catch (error) {
        console.error("Error loading projects:", error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    typeEffect();
    loadProjects();
});