// Global state
let projects = [];
let currentPage = 'bio';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProjects();
    setupNavigation();
    generatePlaceholders();
});

// Generate placeholder images
function generatePlaceholders() {
    const profilePlaceholder = document.getElementById('profilePlaceholder');
    if (profilePlaceholder) {
        profilePlaceholder.innerHTML = '👨‍💼';
    }
}

// Load projects from JSON
async function loadProjects() {
    try {
        const response = await fetch('data/projects.json');
        const data = await response.json();
        projects = data.projects.sort((a, b) => a.order - b.order);
        renderProjects();
    } catch (error) {
        console.error('Error loading projects:', error);
        document.getElementById('projects-grid').innerHTML = 
            '<div style="color: #41ead4; padding: 2rem; grid-column: 1/-1; text-align: center;"><p>⚠️ Unable to load projects. Please check data/projects.json</p></div>';
    }
}

// Render projects to grid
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
        
        // Use full GitHub raw URL for images
        const fullImagePath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${previewImagePath}`;

        // Get project emoji
        const projectEmoji = getProjectEmoji(project.id);

        card.innerHTML = `
            <div class="project-preview">
                <img src="${fullImagePath}" alt="${project.title}" class="project-image" onload="this.nextElementSibling.style.display='none'" onerror="this.style.display='none'">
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

// Get emoji for project
function getProjectEmoji(projectId) {
    const emojiMap = {
        'point-to-point': '📡',
        'auto-battleship': '🎮',
        'bling-box': '💎',
        'minecraft-redstone': '🧱',
        'mini-vtol': '🚁',
        'drillouette': '🔧',
        'elmers-pump': '🔄'
    };
    return emojiMap[projectId] || '⚙️';
}

// Open project detail modal
function openProjectDetail(project) {
    const modal = document.createElement('div');
    modal.className = 'project-modal';

    const content = document.createElement('div');
    content.className = 'modal-content';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'modal-close';
    closeBtn.innerHTML = '✕';
    closeBtn.addEventListener('click', () => modal.remove());
    content.appendChild(closeBtn);

    const title = document.createElement('h2');
    title.textContent = project.title;
    content.appendChild(title);

    // IMAGE GALLERY CONTAINER
    const imageContainer = document.createElement('div');
    imageContainer.style.cssText = `
        position: relative;
        width: 100%;
        height: 400px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 2rem;
    `;

    // Main image
    const image = document.createElement('img');
    image.className = 'modal-image';
    image.alt = project.title;
    image.onerror = function() {
        this.style.background = 'linear-gradient(135deg, #41ead4 0%, #546a76 100%)';
        this.innerHTML = getProjectEmoji(project.id);
        this.style.fontSize = '80px';
    };
    imageContainer.appendChild(image);

    // LEFT ARROW
    const prevBtn = document.createElement('button');
    prevBtn.innerHTML = '❮';
    prevBtn.style.cssText = `
        position: absolute;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(65, 234, 212, 0.8);
        border: none;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        font-size: 1.5rem;
        cursor: pointer;
        color: #0a0e14;
        font-weight: bold;
        transition: all 0.3s ease;
        z-index: 10;
    `;
    prevBtn.addEventListener('mouseover', () => prevBtn.style.background = 'rgba(65, 234, 212, 1)');
    prevBtn.addEventListener('mouseout', () => prevBtn.style.background = 'rgba(65, 234, 212, 0.8)');
    imageContainer.appendChild(prevBtn);

    // RIGHT ARROW
    const nextBtn = document.createElement('button');
    nextBtn.innerHTML = '❯';