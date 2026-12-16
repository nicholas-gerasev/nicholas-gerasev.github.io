function renderProjects() {
    const grid = document.getElementById('projects-grid');
    grid.innerHTML = '';

    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        
        // Build skills HTML (max 4)
        const skillsHTML = project.skills
            .slice(0, 4)
            .map(skill => `<span class="skill">${skill}</span>`)
            .join('');

        // Check for hover video
        const hasVideo = project.hoverVideo && project.hoverVideo !== '';
        const videoHTML = hasVideo 
            ? `<video class="project-video" muted playsinline autoplay loop>
                 <source src="${project.hoverVideo}" type="video/mp4">
               </video>`
            : '';

        // Get preview slide number
        const previewSlideNum = project.previewSlide || 1;
        const imageFolderPath = project.preview;
        const previewImagePath = `${imageFolderPath}${previewSlideNum}.jpg`;

        // Get project emoji
        const projectEmoji = getProjectEmoji(project.id);

        card.innerHTML = `
            <div class="project-preview">
                <img src="${previewImagePath}" alt="${project.title}" class="project-image" onerror="this.style.display='none'">
                <div class="placeholder-image" style="display: flex; position: absolute; width: 100%; height: 100%; top: 0; left: 0;">${projectEmoji}</div>
                ${videoHTML}
            </div>
            <div class="project-info">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.shortDescription || project.title}</p>
                <div class="skills">
                    ${skillsHTML}
                </div>
            </div>
        `;

        card.addEventListener('click', () => openProjectDetail(project));
        grid.appendChild(card);
    });
}