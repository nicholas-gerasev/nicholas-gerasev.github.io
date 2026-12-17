let projects = [];
let currentPage = 'bio';

document.addEventListener('DOMContentLoaded', () => {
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
        console.error('Error:', error);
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
        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0,0,0,0.95); display: flex;
        align-items: center; justify-content: center;
        z-index: 1000; padding: 2rem;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        background: linear-gradient(135deg, #2E3036 0%, #546a76 100%);
        border-radius: 12px; padding: 3rem; max-width: 800px;
        width: 100%; border: 2px solid #41ead4;
        position: relative; max-height: 90vh; overflow-y: auto;
    `;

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

// ... later in image bubble section:

// LEFT ARROW (no bubble)
const prevBtn = document.createElement('button');
prevBtn.innerHTML = '❮';
prevBtn.style.cssText = `
    position: absolute; left: 15px; top: 50%; transform: translateY(-50%);
    background: none; border: none;
    font-size: 2.5rem; cursor: pointer; color: #88a0a8;
    font-weight: bold; transition: all 0.3s ease; z-index: 10;
    padding: 0; width: auto; height: auto;
`;
prevBtn.addEventListener('mouseover', () => prevBtn.style.color = '#41ead4');
prevBtn.addEventListener('mouseout', () => prevBtn.style.color = '#88a0a8');
bubbleContainer.appendChild(prevBtn);

// RIGHT ARROW (no bubble)
const nextBtn = document.createElement('button');
nextBtn.innerHTML = '❯';
nextBtn.style.cssText = `
    position: absolute; right: 15px; top: 50%; transform: translateY(-50%);
    background: none; border: none;
    font-size: 2.5rem; cursor: pointer; color: #88a0a8;
    font-weight: bold; transition: all 0.3s ease; z-index: 10;
    padding: 0; width: auto; height: auto;
`;
nextBtn.addEventListener('mouseover', () => nextBtn.style.color = '#41ead4');
nextBtn.addEventListener('mouseout', () => nextBtn.style.color = '#88a0a8');
bubbleContainer.appendChild(nextBtn);

    // COUNTER (on bubble)
    const counter = document.createElement('div');
    counter.style.cssText = `
        position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.7); color: #41ead4;
        padding: 0.5rem 1rem; border-radius: 4px;
        font-size: 0.9rem; font-weight: 600; z-index: 10;
    `;
    bubbleContainer.appendChild(counter);

    content.appendChild(bubbleContainer);

    const desc = document.createElement('p');
    desc.textContent = project.fullDescription;
    desc.style.cssText = `color: #88a0a8; font-size: 1rem; line-height: 1.8; margin-bottom: 2rem;`;
    content.appendChild(desc);

    const skillLabel = document.createElement('h3');
    skillLabel.textContent = 'Skills';
    skillLabel.style.cssText = `color: #41ead4; margin-bottom: 1rem;`;
    content.appendChild(skillLabel);

    const skillsDiv = document.createElement('div');
    skillsDiv.style.cssText = `display: flex; flex-wrap: wrap; gap: 0.5rem;`;
    project.skills.forEach(skill => {
        const tag = document.createElement('span');
        tag.textContent = skill;
        tag.className = 'skill';
        skillsDiv.appendChild(tag);
    });
    content.appendChild(skillsDiv);

    modal.appendChild(content);
    document.body.appendChild(modal);

    // CAROUSEL LOGIC
    let currentImageIndex = 0;
    const imageFolderPath = project.preview;
    let images = [];

    // Load available images
    async function loadImages() {
    // Check which images actually exist (1-10)
    for (let i = 1; i <= 10; i++) {
        const imagePath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}${i}.jpg`;
        
        try {
            // Check if image exists with HEAD request
            const response = await fetch(imagePath, { method: 'HEAD' });
            if (response.ok) {
                images.push(imagePath);
            }
        } catch (error) {
            // Image doesn't exist, skip it
        }
    }
    
    // If no images found, use the preview image
    if (images.length === 0) {
        const previewPath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}preview.jpg`;
        images.push(previewPath);
    }
    
    updateImage();
}

    function updateImage() {
        if (images.length > 0) {
            img.src = images[currentImageIndex];
            counter.textContent = `${currentImageIndex + 1} / ${images.length}`;
        }
        
        // Hide arrows if only 1 image
        prevBtn.style.display = images.length > 1 ? 'flex' : 'none';
        nextBtn.style.display = images.length > 1 ? 'flex' : 'none';
    }

    prevBtn.addEventListener('click', () => {
        if (images.length > 0) {
            currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
            updateImage();
        }
    });

    nextBtn.addEventListener('click', () => {
        if (images.length > 0) {
            currentImageIndex = (currentImageIndex + 1) % images.length;
            updateImage();
        }
    });

    loadImages();

    // Close on outside click
    modal.addEventListener('click', e => e.target === modal && modal.remove());
    
    // Close on Escape
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') modal.remove();
    });
}

function setupNavigation() {
    const btns = document.querySelectorAll('.nav-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.getAttribute('data-page');
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const pages = document.querySelectorAll('.page');
            pages.forEach(p => p.classList.remove('active'));
            document.getElementById(`${page}-page`).classList.add('active');
        });
    });
}