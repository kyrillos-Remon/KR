function loadProjectsDynamically() {
    const portfolioGrid = document.getElementById('portfolio-grid');
    if (!portfolioGrid) return;

    // استعلام يجلب المشاريع المضافة من الـ Dashboard لحظياً
    db.collection("projects").orderBy("createdAt", "desc").onSnapshot((snapshot) => {
        portfolioGrid.innerHTML = '';
        let count = 0;

        snapshot.forEach((doc) => {
            const data = doc.data();
            count++;

            const techTags = data.tech ? data.tech.map(t => `<span style="background: rgba(168, 85, 247, 0.1); color: #a855f7; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600;">${escapeHtml(t)}</span>`).join(' ') : '';
            const isExtra = count > 3 ? 'extra-project hidden' : '';

            const projectCard = document.createElement('div');
            projectCard.className = `project-card ${isExtra}`;
            projectCard.innerHTML = `
                <div class="project-img">
                    <img src="${escapeHtml(data.image)}" alt="${escapeHtml(data.title)}" loading="lazy">
                </div>
                <div class="project-info">
                    <h3>${escapeHtml(data.title)}</h3>
                    <p>${escapeHtml(data.description)}</p>
                    <div class="project-tech" style="margin: 10px 0; display: flex; gap: 8px; flex-wrap: wrap;">
                        ${techTags}
                    </div>
                    <div class="project-links-container">
                        <a href="${escapeHtml(data.link)}" target="_blank" class="project-link">Live Demo <i class="fas fa-arrow-right"></i></a>
                    </div>
                </div>
            `;
            portfolioGrid.appendChild(projectCard);
        });

        const toggleBtn = document.getElementById('toggle-projects-btn');
        if (toggleBtn) {
            toggleBtn.style.display = count > 3 ? 'inline-block' : 'none';
        }
    });
}
