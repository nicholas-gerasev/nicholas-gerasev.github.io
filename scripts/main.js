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
        const grid = document.getElementById('projects-grid');
        if (grid) {
            grid.innerHTML = '<p style="color: #41ead4;">Error loading projects</p>';
        }
    }
}

function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.addEventListener('click', () => openModal(project));
        
        const previewSlide = project.previewSlide || 1;
        const gifPath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${project.preview}${previewSlide}.gif`;
        const imagePath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${project.preview}${previewSlide}.jpg`;
        const videoPath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${project.preview}${previewSlide}.mp4`;
        const emoji = getEmoji(project.id);
        
        const skillsHTML = project.skills.slice(0, 4).map(s => `<span class="skill">${s}</span>`).join('');
        
        card.innerHTML = `
            <div class="project-preview" style="position: relative; width: 100%; height: 220px; background: #0a0e14; overflow: hidden; display: flex; align-items: center; justify-content: center;">
                <img src="${gifPath}" class="project-image" style="max-width: 100%; max-height: 100%; object-fit: contain; z-index: 10;" alt="preview">
                <video class="project-video-still" muted playsinline style="max-width: 100%; max-height: 100%; object-fit: contain; z-index: 10; display: none;"></video>
                <div class="placeholder-image" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(135deg, #41ead4 0%, #546a76 100%); display: flex; align-items: center; justify-content: center; color: rgba(255, 255, 255, 0.7); font-size: 3rem; font-weight: bold; z-index: 1;">${emoji}</div>
            </div>
            <div class="project-info">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.shortDescription}</p>
                <div class="skills">${skillsHTML}</div>
            </div>
        `;
        
        grid.appendChild(card);
        
        const imgEl = card.querySelector('.project-image');
        const stillVideoEl = card.querySelector('.project-video-still');
        const previewDiv = card.querySelector('.project-preview');
        const placeholderEl = card.querySelector('.placeholder-image');
        
        imgEl.onerror = () => {
            imgEl.src = imagePath;
        };
        
        imgEl.onload = () => {
            placeholderEl.style.display = 'none';
        };
        
        checkVideoExists(videoPath).then(exists => {
            if (exists) {
                card.classList.add('has-video');
                
                stillVideoEl.src = videoPath;
                stillVideoEl.currentTime = 0;
                
                stillVideoEl.onloadedmetadata = () => {
                    imgEl.style.display = 'none';
                    stillVideoEl.style.display = 'block';
                };
                
                const playVideoEl = document.createElement('video');
                playVideoEl.className = 'project-video';
                playVideoEl.muted = true;
                playVideoEl.playsinline = true;
                playVideoEl.src = videoPath;
                playVideoEl.style.cssText = 'max-width: 100%; max-height: 100%; object-fit: contain; z-index: 15; display: none; border-radius: 8px;';
                
                previewDiv.appendChild(playVideoEl);
                
                card.addEventListener('mouseenter', () => {
                    stillVideoEl.style.display = 'none';
                    playVideoEl.style.display = 'block';
                    playVideoEl.play();
                });
                
                card.addEventListener('mouseleave', () => {
                    playVideoEl.pause();
                    playVideoEl.currentTime = 0;
                    playVideoEl.style.display = 'none';
                    stillVideoEl.style.display = 'block';
                });
            }
        });
    });
}

async function checkVideoExists(url) {
    try {
        const response = await fetch(url, { method: 'HEAD' });
        return response.ok;
    } catch (e) {
        return false;
    }
}

async function checkVideoExists(url) {
    try {
        const response = await fetch(url, { method: 'HEAD' });
        return response.ok;
    } catch (e) {
        return false;
    }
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

    const close = document.createElement('button');
    close.innerHTML = '✕';
    close.style.cssText = `
        position: absolute; top: 1rem; right: 1rem;
        background: none; border: none; width: 40px; height: 40px;
        font-size: 2rem; cursor: pointer; color: #88a0a8;
        font-weight: bold; transition: all 0.3s ease;
    `;
    close.addEventListener('mouseover', () => { close.style.color = '#41ead4'; });
    close.addEventListener('mouseout', () => { close.style.color = '#88a0a8'; });
    close.onclick = () => { modal.remove(); };
    content.appendChild(close);

    const title = document.createElement('h2');
    title.textContent = project.title;
    title.style.cssText = `margin: 0 0 1rem 0; padding-right: 3rem;`;
    content.appendChild(title);

    const bubbleContainer = document.createElement('div');
    bubbleContainer.style.cssText = `
        position: relative; width: 100%; height: 400px;
        margin-bottom: 1.5rem; display: flex; align-items: center;
        justify-content: center;
    `;

const img = document.createElement('img');
img.style.cssText = `
    max-width: 100%; max-height: 100%; object-fit: contain;
    border-radius: 8px;
`;

const video = document.createElement('video');
video.muted = true;
video.controls = true;
video.style.cssText = `
    max-width: 100%; max-height: 100%; object-fit: contain;
    border-radius: 8px; display: none;
`;

    let media = [];
    let currentImageIndex = 0;

    const updateCounter = (counterEl) => {
        if (counterEl) {
            counterEl.textContent = media.length > 0 ? `${currentImageIndex + 1} / ${media.length}` : '';
        }
    };

    const updateMedia = (counterEl) => {
        if (media.length > 0) {
            const item = media[currentImageIndex];
            if (item.type === 'image') {
                img.src = item.url;
                img.style.display = 'block';
                video.style.display = 'none';
            } else {
                video.src = item.url;
                video.style.display = 'block';
                img.style.display = 'none';
            }
        }
        updateCounter(counterEl);
    };

    const updateArrows = (prevBtn, nextBtn) => {
        if (media.length <= 1) {
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
        } else {
            prevBtn.style.display = 'block';
            nextBtn.style.display = 'block';
        }
    };

    bubbleContainer.appendChild(img);
    bubbleContainer.appendChild(video);

    const prevBtn = document.createElement('button');
    prevBtn.innerHTML = '❮';
    prevBtn.style.cssText = `
        position: absolute; left: 15px; top: 50%; transform: translateY(-50%);
        background: none; border: none;
        font-size: 2.5rem; cursor: pointer; color: #88a0a8;
        font-weight: bold; transition: all 0.3s ease; z-index: 10;
        padding: 0; width: auto; height: auto;
    `;
    prevBtn.addEventListener('mouseover', () => { prevBtn.style.color = '#41ead4'; });
    prevBtn.addEventListener('mouseout', () => { prevBtn.style.color = '#88a0a8'; });
    bubbleContainer.appendChild(prevBtn);

    const nextBtn = document.createElement('button');
    nextBtn.innerHTML = '❯';
    nextBtn.style.cssText = `
        position: absolute; right: 15px; top: 50%; transform: translateY(-50%);
        background: none; border: none;
        font-size: 2.5rem; cursor: pointer; color: #88a0a8;
        font-weight: bold; transition: all 0.3s ease; z-index: 10;
        padding: 0; width: auto; height: auto;
    `;
    nextBtn.addEventListener('mouseover', () => { nextBtn.style.color = '#41ead4'; });
    nextBtn.addEventListener('mouseout', () => { nextBtn.style.color = '#88a0a8'; });
    bubbleContainer.appendChild(nextBtn);

    const counter = document.createElement('div');
    counter.style.cssText = `
        position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.7); color: #88a0a8;
        padding: 0.5rem 1rem; border-radius: 4px; font-size: 0.9rem;
    `;
    bubbleContainer.appendChild(counter);

    prevBtn.addEventListener('click', () => {
        if (media.length > 0) {
            currentImageIndex = (currentImageIndex - 1 + media.length) % media.length;
            updateMedia(counter);
        }
    });

    nextBtn.addEventListener('click', () => {
        if (media.length > 0) {
            currentImageIndex = (currentImageIndex + 1) % media.length;
            updateMedia(counter);
        }
    });

    content.appendChild(bubbleContainer);

    const desc = document.createElement('p');
    desc.textContent = project.fullDescription;
    desc.style.cssText = `color: #88a0a8; line-height: 1.6; margin-bottom: 1rem;`;
    content.appendChild(desc);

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

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modal.remove();
        }
    });

// Load images and videos
const loadMedia = async () => {
    const imageFolderPath = `projects/${project.id}/images/`;
    
    // Check for JPG images (1-10)
    for (let i = 1; i <= 10; i++) {
        const url = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}${i}.jpg`;
        try {
            const response = await fetch(url, { method: 'HEAD' });
            if (response.ok) {
                media.push({ type: 'image', url });
            }
        } catch (e) {}
    }

    // Check for GIF images (1-10)
    for (let i = 1; i <= 10; i++) {
        const url = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}${i}.gif`;
        try {
            const response = await fetch(url, { method: 'HEAD' });
            if (response.ok) {
                media.push({ type: 'image', url });
            }
        } catch (e) {}
    }

    // Check for videos (1-10)
    for (let i = 1; i <= 10; i++) {
        const url = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}${i}.mp4`;
        try {
            const response = await fetch(url, { method: 'HEAD' });
            if (response.ok) {
                media.push({ type: 'video', url });
            }
        } catch (e) {}
    }

    // Sort by number extracted from URL
    media.sort((a, b) => {
        const aNum = parseInt(a.url.match(/\/(\d+)\.(jpg|gif|mp4)/)[1]);
        const bNum = parseInt(b.url.match(/\/(\d+)\.(jpg|gif|mp4)/)[1]);
        return aNum - bNum;
    });

    if (media.length > 0) {
        updateMedia(counter);
    } else {
        img.style.display = 'none';
        video.style.display = 'none';
        bubbleContainer.style.background = '#546a76';
        bubbleContainer.style.display = 'flex';
        bubbleContainer.textContent = getEmoji(project.id);
        bubbleContainer.style.fontSize = '4rem';
    }
    updateArrows(prevBtn, nextBtn);
};

    loadMedia();
}

function setupNavigation() {
    const btns = document.querySelectorAll('.nav-btn');
    
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.getAttribute('data-page');
            
            btns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const pageElement = document.getElementById(`${page}-page`);
            if (pageElement) {
                pageElement.classList.add('active');
            }
        });
    });
}