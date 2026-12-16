// Global state
let projects = [];
let currentPage = 'projects';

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
        profilePlaceholder.style.cssText = `
            font-size: 100px;
            background: linear-gradient(135deg, #41ead4 0%, #546a76 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            border: 3px solid #41ead4;
        `;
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

        // Create placeholder if image doesn't exist
        const projectEmoji = getProjectEmoji(project.id);

        card.innerHTML = `
            <div class="project-preview">
                <img src="${project.preview}" alt="${project.title}" class="project-image" onerror="this.style.display='none'">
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

    const image = document.createElement('img');
    image.className = 'modal-image';
    image.src = project.preview;
    image.alt = project.title;
    image.onerror = function() {
        this.style.background = 'linear-gradient(135deg, #41ead4 0%, #546a76 100%)';
        this.style.display = 'flex';
        this.style.alignItems = 'center';
        this.style.justifyContent = 'center';
        this.innerHTML = getProjectEmoji(project.id);
        this.style.fontSize = '80px';
    };
    content.appendChild(image);

    const description = document.createElement('p');
    description.className = 'modal-description';
    description.textContent = project.fullDescription || project.shortDescription;
    content.appendChild(description);

    const skillsLabel = document.createElement('h3');
    skillsLabel.className = 'modal-skills-label';
    skillsLabel.textContent = 'Skills & Technologies';
    content.appendChild(skillsLabel);

    const skillsDiv = document.createElement('div');
    skillsDiv.className = 'modal-skills';
    project.skills.forEach(skill => {
        const skillTag = document.createElement('span');
        skillTag.className = 'skill';
        skillTag.textContent = skill;
        skillsDiv.appendChild(skillTag);
    });
    content.appendChild(skillsDiv);

    modal.appendChild(content);
    document.body.appendChild(modal);

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });

    // Close on Escape key
    const closeOnEscape = (e) => {
        if (e.key === 'Escape') {
            modal.remove();
            document.removeEventListener('keydown', closeOnEscape);
        }
    };
    document.addEventListener('keydown', closeOnEscape);
}

// Navigation setup
function setupNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.getAttribute('data-page');
            switchPage(page);
            
            // Update active button
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

// Switch pages
function switchPage(page) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.classList.remove('active'));
    
    const targetPage = document.getElementById(`${page}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    currentPage = 'projects';
}
