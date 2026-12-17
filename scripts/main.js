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
        for (let i = 1; i <= 10; i++) {
            const url = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}${i}.jpg`;
            try {
                const response = await fetch(url, { method: 'HEAD' });
                if (response.ok) {
                    images.push(url);
                }
            } catch (e) {}
        }
        
        // Fallback to preview.jpg if no numbered images
        if (images.length === 0) {
            const previewUrl = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}preview.jpg`;
            try {
                const response = await fetch(previewUrl, { method: 'HEAD' });
                if (response.ok) images.push(previewUrl);
            } catch (e) {}
        }

        // Update display
        if (images.length > 0) {
            img.src = images[0];
            img.style.display = 'block';
        } else {
            img.style.display = 'none';
            bubbleContainer.style.background = '#546a76';
            bubbleContainer.style.display = 'flex';
            bubbleContainer.textContent = getEmoji(project);
            bubbleContainer.style.fontSize = '4rem';
        }
        updateCounter();
        updateArrows();
    };

    const updateImage = () => {
        if (images.length > 0) {
            img.src = images[currentImageIndex];
        }
        updateCounter();
    };

    const updateCounter = () => {
        if (counter) {
            counter.textContent = images.length > 0 ? `${currentImageIndex + 1} / ${images.length}` : '';
        }
    };

    const updateArrows = () => {
        if (images.length <= 1) {
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
        } else {
            prevBtn.style.display = 'block';
            nextBtn.style.display = 'block';
        }
    };

    bubbleContainer.appendChild(img);

    // LEFT ARROW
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
    prevBtn.onclick = () => {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateImage();
    };
    bubbleContainer.appendChild(prevBtn);

    // RIGHT ARROW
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
    nextBtn.onclick = () => {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateImage();
    };
    bubbleContainer.appendChild(nextBtn);

    // COUNTER
    const counter = document.createElement('div');
    counter.style.cssText = `
        position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.7); color: #88a0a8;
        padding: 0.5rem 1rem; border-radius: 4px; font-size: 0.9rem;
    `;
    bubbleContainer.appendChild(counter);

    content.appendChild(bubbleContainer);

    // DESCRIPTION
    const desc = document.createElement('p');
    desc.textContent = project.fullDescription;
    desc.style.cssText = `color: #88a0a8; line-height: 1.6; margin-bottom: 1rem;`;
    content.appendChild(desc);

    // SKILLS
    const skillsContainer = document.createElement('div');
    skillsContainer.style.cssText = `margin-top: 1rem;`;
    project.skills.forEach(skill => {
        const tag = document.createElement('span');
        tag.textContent = skill;
        tag.style.cssText = `
            display: inline-block; background: #546a76; color: #41ead4;
            padding: 0.5rem 1rem; margin: 0.25rem; border-radius: 4px;
            font-size: 0.85rem;
        `;
        skillsContainer.appendChild(tag);
    });
    content.appendChild(skillsContainer);

    modal.appendChild(content);
    document.body.appendChild(modal);

    // CLOSE ON ESC OR OUTSIDE CLICK
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modal.remove();
    });

    loadImages();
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