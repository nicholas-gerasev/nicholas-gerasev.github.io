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
    nextBtn.style.cssText = `
        position: absolute;
        right: 10px;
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
    nextBtn.addEventListener('mouseover', () => nextBtn.style.background = 'rgba(65, 234, 212, 1)');
    nextBtn.addEventListener('mouseout', () => nextBtn.style.background = 'rgba(65, 234, 212, 0.8)');
    imageContainer.appendChild(nextBtn);

    // IMAGE COUNTER
    const counter = document.createElement('div');
    counter.style.cssText = `
        position: absolute;
        bottom: 10px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.7);
        color: #41ead4;
        padding: 0.5rem 1rem;
        border-radius: 4px;
        font-size: 0.9rem;
        font-weight: 600;
    `;
    counter.textContent = 'Loading...';
    imageContainer.appendChild(counter);

    content.appendChild(imageContainer);

    // DESCRIPTION
    const description = document.createElement('p');
    description.className = 'modal-description';
    description.textContent = project.fullDescription || project.shortDescription;
    content.appendChild(description);

    // SKILLS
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

    // AUTO-LOAD IMAGES FROM FOLDER
    let images = [];
    let currentImageIndex = 0;

    async function loadImagesFromFolder() {
        const folderPath = project.preview; // e.g., "projects/point-to-point/images/"
        
        // Try loading common image formats in sequence
        const imageExtensions = ['jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'];
        const imageNames = [];
        
        // Try numbered format: 1.jpg, 2.jpg, 3.jpg, etc. OR preview.jpg, image-2.jpg, etc.
        for (let i = 0; i < 20; i++) {
            for (const ext of imageExtensions) {
                const paths = [
                    `${folderPath}${i}.${ext}`,
                    `${folderPath}image-${i}.${ext}`,
                    `${folderPath}${i.toString().padStart(2, '0')}.${ext}`,
                ];
                imageNames.push(...paths);
            }
        }
        
        // Also add preview as first image
        const previewPaths = [
            `${folderPath}preview.jpg`,
            `${folderPath}preview.png`,
            `${folderPath}1.jpg`,
            `${folderPath}01.jpg`,
        ];
        
        // Try to load each image
        for (const imagePath of previewPaths.concat(imageNames)) {
            try {
                const response = await fetch(imagePath, { method: 'HEAD' });
                if (response.ok) {
                    images.push(imagePath);
                }
            } catch (e) {
                // Image doesn't exist, continue
            }
        }
        
        // If no images found, use preview fallback
        if (images.length === 0) {
            images = [`${folderPath}preview.jpg`];
        }
        
        updateImage();
    }

    const updateImage = () => {
        if (images.length > 0) {
            image.src = images[currentImageIndex];
            counter.textContent = `${currentImageIndex + 1} / ${images.length}`;
        }
        
        // Hide arrows if only 1 image
        prevBtn.style.display = images.length > 1 ? 'flex' : 'none';
        nextBtn.style.display = images.length > 1 ? 'flex' : 'none';
    };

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

    // Load images from folder
    loadImagesFromFolder();

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });

    // Close on Escape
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
