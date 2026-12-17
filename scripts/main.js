let projects = [];
let currentPage = 'bio';

document.addEventListener('DOMContentLoaded', () => {
    console.log('Page loaded, initializing...');
    loadProjects();
    setupNavigation();
});

async function loadProjects() {
    try {
        const response = await fetch('data/projects.json');
        const data = await response.json();
        projects = data.projects.sort((a, b) => a.order - b.order);
        renderProjects();
    } catch (error) {
        console.error('Error loading projects:', error);
        document.getElementById('projects-grid').innerHTML = '<p style="color: #41ead4;">Error loading projects</p>';
    }
}

function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    grid.innerHTML = '';

    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        
        const skillsHTML = project.skills.slice(0, 4).map(skill => `<span class="skill">${skill}</span>`).join('');
        
        const previewSlide = project.previewSlide || 1;
        const imagePath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${project.preview}${previewSlide}.jpg`;
        
        const emoji = getEmoji(project.id);

        card.innerHTML = `
            <div class="project-preview">
                <img src="${imagePath}" class="project-image" onload="this.nextElementSibling.style.display='none'" onerror="this.style.display='none'">
                <div class="placeholder-image" style="display:flex; position:absolute; width:100%; height:100%; top:0; left:0;">${emoji}</div>
            </div>
            <div class="project-info">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.shortDescription}</p>
                <div class="skills">${skillsHTML}</div>
            </div>
        `;

        card.addEventListener('click', () => openModal(project));
        grid.appendChild(card);
    });
}

function getEmoji(id) {
    const map = {
        'point-to-point': '📡',
        'auto-battleship': '🎮',
        'bling-box': '💎',
        'minecraft-redstone': '🧱',
        'mini-vtol': '🚁',
        'drillouette': '🔧',
        'elmers-pump': '🔄'
    };
    return map[id] || '⚙️';
}

function openModal(project) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.8); display: flex; align-items: center;
        justify-content: center; z-index: 1000;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        background: #2E3036; border-radius: 12px; padding: 2rem;
        max-width: 90%; max-height: 90vh; overflow-y: auto; color: #41ead4;
        position: relative; width: 100%; max-width: 700px;
    `;

    // CLOSE BUTTON (X)
    const close = document.createElement('button');
    close.innerHTML = '✕';
    close.style.cssText = `
        position: absolute; top: 1rem; right: 1rem;
        background: none; border: none; width: 40px; height: 40px;
        font-size: 2rem; cursor: pointer; color: #88a0a8;
        font-weight: bold; transition: all 0.3s ease;
    `;
    close.addEventListener('mouseover', () => close.style.color = '#41ead4');
    close.addEventListener('mouseout', () => close.style.color = '#88a0a8');
    close.onclick = () => modal.remove();
    content.appendChild(close);

    // TITLE
    const title = document.createElement('h2');
    title.textContent = project.title;
    title.style.cssText = `margin: 0 0 1rem 0; padding-right: 3rem;`;
    content.appendChild(title);

    // IMAGE BUBBLE CONTAINER
    const bubbleContainer = document.createElement('div');
    bubbleContainer.style.cssText = `
        position: relative; width: 100%; height: 400px;
        margin-bottom: 1.5rem; display: flex; align-items: center;
        justify-content: center;
    `;

    const img = document.createElement('img');
    img.style.cssText = `
        width: 100%; height: 100%; object-fit: cover;
        border-radius: 8px;
    `;

    let images = [];
    let currentImageIndex = 0;

    // LOAD IMAGES
    const loadImages = async () => {
        const imageFolderPath = `projects/${project.id}/images/`;