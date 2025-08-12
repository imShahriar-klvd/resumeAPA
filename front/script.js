const API_URL = "http://localhost:3000/api/resume";

// selectors same as before...
const Selector = {
    name: '#name',
    title: '#title',
    contacts: '#contacts',
    avatarWrap: '#avatar-wrap',
    about: '#about',
    skills: '#skills',
    education: '#education',
    experience: '#experience',
    projects: '#projects',
    error: '#error',
    themeToggle: '#theme-toggle',
    skillTemplate: '#skill-template'    
};

function create(tag, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
}

function setText(des, text) {
    const el = document.querySelector(des); 
    if (el) el.textContent = text ?? '';
}

async function loadMyResume() {
    try {
        const res = await fetch(API_URL, { cache: "no-store" });
        if (!res.ok) throw new Error(`Failed to load resume (${res.status})`);
        const data = await res.json();
        renderAll(data);
    } catch (err) {
        console.error(err);
        const errorEl = document.querySelector(Selector.error);
        errorEl.textContent = err.message;
        errorEl.hidden = false;
    }
}

function renderHeader(personal) {
    setText(Selector.name, `${personal.firstName ?? ''} ${personal.lastName ?? ''}`);
    setText(Selector.title, personal.title ?? '');
    const contacts = document.querySelector(Selector.contacts);
    contacts.innerHTML = '';
    const contactItems = [
        { k: 'email', v: personal.email, href: `mailto:${personal.email}` },
        { k: 'phone', v: personal.phone, href: `tel:${personal.phone}` },
        { k: 'github', v: personal.github, href: personal.github }
    ];
    contactItems.forEach(it => {
        if (!it.v) return;
        const a = create('a');
        a.href = it.href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = it.k === 'email' ? it.v : it.k;
        contacts.appendChild(a);
    });
    const avat = document.querySelector(Selector.avatarWrap);
    if (personal.photo) {
        avat.style.backgroundImage = `url("${personal.photo}")`;
        avat.style.backgroundSize = 'cover';
        avat.style.backgroundPosition = 'center';
        avat.textContent = '';
    } else {
        const initials = ((personal.firstName || '')[0] || '') + ((personal.lastName || '')[0] || '');
        avat.textContent = initials.toUpperCase();
    }
}

function renderAbout(personal) {
    const sec = document.querySelector(Selector.about);
    sec.innerHTML = '<h2>About</h2>';
    if (personal.summary) {
        const p = create('p');
        p.textContent = personal.summary;
        p.className = 'muted';
        sec.appendChild(p);
    } else {
        sec.style.display = 'none';
    }
}

function renderEducation(list) {
    const sec = document.querySelector(Selector.education);
    sec.innerHTML = '<h2>Education</h2>';
    if (!list || list.length === 0) { sec.style.display = 'none'; return; }
    list.forEach(item => {
        const div = create('div');
        div.innerHTML = `
            <strong>${item.institution} — ${item.degree || ''}</strong>
            <div class="muted">${item.start || ''} — ${item.end || ''}</div>
            <p class="muted">${item.description || ''}</p>
        `;
        sec.appendChild(div);
    });
}

function renderExperience(list) {
    const sec = document.querySelector(Selector.experience);
    sec.innerHTML = '<h2>Work</h2>';
    if (!list || list.length === 0) { sec.style.display = 'none'; return; }
    list.forEach(item => {
        const div = create('div');
        div.innerHTML = `
            <strong>${item.company} — ${item.role || ''}</strong>
            <div class="muted">${item.start || ''} — ${item.end || ''}</div>
            <p class="muted">${item.summary || ''}</p>
        `;
        sec.appendChild(div);
    });
}

function renderProjects(list) {
    const sec = document.querySelector(Selector.projects);
    sec.innerHTML = '<h2>Projects</h2>';
    if (!list || list.length === 0) { sec.style.display = 'none'; return; }
    list.forEach(pj => {
        const div = create('div');
        let link = pj.link 
            ? `<a href="${pj.link}" target="_blank" rel="noopener">${pj.name}</a>` 
            : pj.name;
        div.innerHTML = `
            <strong>${link} — ${pj.role || ''}</strong>
            <div class="muted">${pj.start || ''} — ${pj.end || ''}</div>
            <p class="muted">${pj.description || ''}</p>
        `;
        sec.appendChild(div);
    });
}

function renderSkills(skills) {
    const sec = document.querySelector(Selector.skills);
    sec.innerHTML = '<h2>Skills</h2>';
    if (!skills || skills.length === 0) { sec.style.display = 'none'; return; }
    const tpl = document.querySelector(Selector.skillTemplate);
    const labels = ["Beginner", "Novice", "Intermediate", "Advanced", "Expert"];
    skills.forEach(s => {
        const node = tpl.content.cloneNode(true);
        const name = node.querySelector('.skill-name');
        const levelText = node.querySelector('.skill-level');
        const linesContainer = node.querySelector('.skill-lines');
        name.textContent = s.name;
        levelText.textContent = labels[s.level - 1] || '';
        for (let i = 1; i <= 5; i++) {
            const line = document.createElement('div');
            line.classList.add('line');
            if (i <= s.level) line.classList.add('active');
            linesContainer.appendChild(line);
        }
        sec.appendChild(node);
    });
}

function renderAll(data) {
    renderHeader(data.personal);
    renderAbout(data.personal);
    renderSkills(data.skills);
    renderEducation(data.education);
    renderExperience(data.experience);
    renderProjects(data.projects);
}

function loadTheme() {
    const t = localStorage.getItem('theme');
    console.log('Loading theme from localStorage:', t);
    if (t === 'dark') {
        document.body.classList.add('dark');
        console.log('Dark theme applied');
    }
    updateThemeButton();
}

function updateThemeButton() {
    const btn = document.querySelector(Selector.themeToggle);
    btn.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
}

function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeButton();
    console.log('Theme toggled to:', isDark ? 'dark' : 'light');
}

document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    document.querySelector(Selector.themeToggle).addEventListener('click', toggleTheme);
    loadMyResume();
});
