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
        const imagePath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${project.preview}${previewSlide}.jpg`;
        const videoPath = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${project.preview}${previewSlide}.mp4`;
        const emoji = getEmoji(project.id);
        
        const skillsHTML = project.skills.slice(0, 4).map(s => `<span class="skill">${s}</span>`).join('');
        
        card.innerHTML = `
            <div class="project-preview" style="position: relative; width: 100%; height: 220px; background: #0a0e14; overflow: hidden;">
                <canvas class="project-canvas" width="400" height="220" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 10; display: none;"></canvas>
                <img src="${imagePath}" class="project-image" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: 10;" alt="preview">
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
        const canvasEl = card.querySelector('.project-canvas');
        const previewDiv = card.querySelector('.project-preview');
        const placeholderEl = card.querySelector('.placeholder-image');
        
        // Hide placeholder when image loads
        imgEl.onload = () => {
            placeholderEl.style.display = 'none';
        };
        
        checkVideoExists(videoPath).then(exists => {
            if (exists) {
                card.classList.add('has-video');
                console.log(`Video found, capturing frame: ${project.id}`);
                
                // Extract first frame from video to canvas
                const tempVideo = document.createElement('video');
                tempVideo.crossOrigin = 'anonymous';
                tempVideo.src = videoPath;
                tempVideo.muted = true;
                
                tempVideo.onloadedmetadata = () => {
                    console.log(`Video loaded: ${project.id}, dimensions: ${tempVideo.videoWidth}x${tempVideo.videoHeight}`);
                    
                    // Set canvas size to match video
                    const ctx = canvasEl.getContext('2d');
                    canvasEl.width = tempVideo.videoWidth;
                    canvasEl.height = tempVideo.videoHeight;
                    
                    // Draw first frame
                    ctx.drawImage(tempVideo, 0, 0);
                    console.log(`Frame captured to canvas: ${project.id}`);
                    
                    // Show canvas, hide image
                    canvasEl.style.display = 'block';
                    imgEl.style.display = 'none';
                    placeholderEl.style.display = 'none';
                };
                
                tempVideo.onerror = () => {
                    console.log(`Video load failed: ${project.id}, using image fallback`);
                };
                
                // Create playable video element
                const playVideoEl = document.createElement('video');
                playVideoEl.className = 'project-video';
                playVideoEl.muted = true;
                playVideoEl.playsinline = true;
                playVideoEl.src = videoPath;
                playVideoEl.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: 5; display: none;';
                
                previewDiv.appendChild(playVideoEl);
                
                // Hover to play
                card.addEventListener('mouseenter', () => {
                    canvasEl.style.display = 'none';
                    playVideoEl.style.display = 'block';
                    playVideoEl.play();
                });
                
                card.addEventListener('mouseleave', () => {
                    playVideoEl.pause();
                    playVideoEl.currentTime = 0;
                    playVideoEl.style.display = 'none';
                    canvasEl.style.display = 'block';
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
        width: 100%; height: 100%; object-fit: cover;
        border-radius: 8px;
    `;

    let images = [];
    let currentImageIndex = 0;

    const updateCounter = (counterEl) => {
        if (counterEl) {
            counterEl.textContent = images.length > 0 ? `${currentImageIndex + 1} / ${images.length}` : '';
        }
    };

    const updateImage = (counterEl) => {
        if (images.length > 0) {
            img.src = images[currentImageIndex];
        }
        updateCounter(counterEl);
    };

    const updateArrows = (prevBtn, nextBtn) => {
        if (images.length <= 1) {
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
        } else {
            prevBtn.style.display = 'block';
            nextBtn.style.display = 'block';
        }
    };

    bubbleContainer.appendChild(img);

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
        if (images.length > 0) {
            currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
            updateImage(counter);
        }
    });

    nextBtn.addEventListener('click', () => {
        if (images.length > 0) {
            currentImageIndex = (currentImageIndex + 1) % images.length;
            updateImage(counter);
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

    // Load images
    const loadImages = async () => {
        const imageFolderPath = `projects/${project.id}/images/`;
        for (let i = 1; i <= 10; i++) {
            const url = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}${i}.jpg`;
            try {
                const response = await fetch(url, { method: 'HEAD' });
                if (response.ok) {
                    images.push(url);
                }
            } catch (e) {
                // Skip if not found
            }
        }
        
        if (images.length === 0) {
            const previewUrl = `https://raw.githubusercontent.com/nicholas-gerasev/nicholas-gerasev.github.io/main/${imageFolderPath}preview.jpg`;
            try {
                const response = await fetch(previewUrl, { method: 'HEAD' });
                if (response.ok) {
                    images.push(previewUrl);
                }
            } catch (e) {
                // Skip
            }
        }

        if (images.length > 0) {
            img.src = images[0];
            img.style.display = 'block';
        } else {
            img.style.display = 'none';
            bubbleContainer.style.background = '#546a76';
            bubbleContainer.style.display = 'flex';
            bubbleContainer.textContent = getEmoji(project.id);
            bubbleContainer.style.fontSize = '4rem';
        }
        
        updateCounter(counter);
        updateArrows(prevBtn, nextBtn);
    };

    loadImages();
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