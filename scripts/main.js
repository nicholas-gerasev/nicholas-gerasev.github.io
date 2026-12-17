let projects = [];
let currentPage = 'bio';

document.addEventListener('DOMContentLoaded', () = {
    loadProjects();
    setupNavigation();
});

async function loadProjects() {
    try {
        const response = await fetch('dataprojects.json');
        const data = await response.json();
        projects = data.projects.sort((a, b) = a.order - b.order);
        renderProjects();
    } catch (error) {
        console.error('Error', error);
        document.getElementById('projects-grid').innerHTML = 'p style=color #41ead4;Error loading projectsp';
    }
}

function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    grid.innerHTML = '';

    projects.forEach(project = {
        const card = document.createElement('div');
        card.className = 'project-card';
        
        const skillsHTML = project.skills.slice(0, 4).map(skill = `span class=skill${skill}span`).join('');
        
        const previewSlide = project.previewSlide  1;
        const imagePath = `httpsraw.githubusercontent.comnicholas-gerasevnicholas-gerasev.github.iomain${project.preview}${previewSlide}.jpg`;
        
        const emoji = getEmoji(project.id);

        card.innerHTML = `
            div class=project-preview
                img src=${imagePath} class=project-image onload=this.nextElementSibling.style.display='none' onerror=this.style.display='none'
                div class=placeholder-image style=displayflex; positionabsolute; width100%; height100%; top0; left0;${emoji}div
            div
            div class=project-info
                h3 class=project-title${project.title}h3
                p class=project-description${project.shortDescription}p
                div class=skills${skillsHTML}div
            div
        `;

        card.addEventListener('click', () = openModal(project));
        grid.appendChild(card);
    });
}

function getEmoji(id) {
    const map = {
        'point-to-point' '📡',
        'auto-battleship' '🎮',
        'bling-box' '💎',
        'minecraft-redstone' '🧱',
        'mini-vtol' '🚁',
        'drillouette' '🔧',
        'elmers-pump' '🔄'
    };
    return map[id]  '⚙️';
}

function openModal(project) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position fixed; top 0; left 0; right 0; bottom 0;
        background rgba(0,0,0,0.95); display flex;
        align-items center; justify-content center;
        z-index 1000; padding 2rem;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        background linear-gradient(135deg, #2E3036 0%, #546a76 100%);
        border-radius 12px; padding 3rem; max-width 800px;
        width 100%; border 2px solid #41ead4;
        position relative; max-height 90vh; overflow-y auto;
    `;

    const close = document.createElement('button');
    close.innerHTML = '✕';
    close.style.cssText = `
        position absolute; top 1rem; right 1rem;
        background #41ead4; border none; width 40px; height 40px;
        border-radius 50%; font-size 1.5rem; cursor pointer; color #0a0e14;
    `;
    close.onclick = () = modal.remove();
    content.appendChild(close);

    const title = document.createElement('h2');
    title.textContent = project.title;
    title.style.cssText = `color #41ead4; font-size 2rem; margin-bottom 1.5rem;`;
    content.appendChild(title);

    const img = document.createElement('img');
    img.src = `httpsraw.githubusercontent.comnicholas-gerasevnicholas-gerasev.github.iomain${project.preview}1.jpg`;
    img.style.cssText = `width 100%; height