const $=id=>document.getElementById(id),
profileKey='careerbuild_profile_v1',
notificationKey='careerbuild_notifications_v1';
let profile=null;
let skillMatchOnly=false;
function esc(v) {
    return String(v??'').replace(/[&<>"']/g, c=>( {
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }
    [c]));
}
function initials(n) {
    return (n||'U').trim().split(/\s+/).slice(0, 2).map(x=>x[0]).join('').toUpperCase();
}
function saveProfile() {
    localStorage.setItem(profileKey, JSON.stringify(profile));
}
function profileDefaults() {
    profile.skills=Array.isArray(profile.skills)?profile.skills: [];
    profile.education=Array.isArray(profile.education)?profile.education: [];
    profile.projects=Array.isArray(profile.projects)?profile.projects: [];
    profile.experience=Array.isArray(profile.experience)?profile.experience: [];
}
function updateOnboardingStep(step) {
    document.querySelectorAll('[data-step-indicator]').forEach(el=> {
        const n=Number(el.dataset.stepIndicator);el.classList.toggle('active', n===step);el.classList.toggle('done', n<step);
    });
    $('step-label').textContent=`STEP ${step} OF 3`;
    $('progress-fill').style.width=step>=2?'100%': '0%';
    const second=$('progress-fill-2');
    if(second) second.style.width=step>=3?'100%': '0%';
}
function showOtp() {
    $('profile-form').classList.add('hidden');
    $('otp-step').classList.remove('hidden');
    updateOnboardingStep(2);
    generateOtp();
}
function generateOtp() {
    const code=String(Math.floor(100000+Math.random()*900000));
    $('demo-otp').textContent=code;
    $('otp-input').value='';
    $('otp-error').textContent='';
    $('otp-step').dataset.code=code;
}
$('verify-otp').addEventListener('click', ()=> {
    if($('otp-input').value===$('otp-step').dataset.code) {
        $('otp-step').classList.add('hidden');$('notification-step').classList.remove('hidden');updateOnboardingStep(3);
    }
    else {
        $('otp-error').textContent='Incorrect OTP. Please enter the demo code shown above.';
    }
});
$('resend-otp').addEventListener('click', generateOtp);

$('profile-form').addEventListener('submit', e=> {
    e.preventDefault();if(!$('profile-form').reportValidity())return;let phone=$('phone').value.trim();if(phone.replace(/\D/g, '').length<7) {
        $('form-error').textContent='Please enter a valid mobile number.';return;
    }
    $('form-error').textContent='';profile= {
        fullName: $('fullName').value.trim(), phone, email: $('email').value.trim(), country: $('country').value, skills: [], education: [], projects: [], experience: [], photo: '', resumeName: '', photoZoom: 100
    };saveProfile();showOtp();
});

$('allow-notifications').addEventListener('click', async()=> {
    let allowed=false;if('Notification'in window) {
        try {
            allowed=await Notification.requestPermission()==='granted';
        }
        catch {
        }
    }
    localStorage.setItem(notificationKey, allowed?'yes': 'no');openApp();
});
$('deny-notifications').addEventListener('click', ()=> {
    localStorage.setItem(notificationKey, 'no');openApp();
});
const pages= {
    home: 'Home',
    internships: 'Internships',
    jobs: 'Jobs',
    notifications: 'Notifications',
    profile: 'Profile'
};
function openApp() {
    $('onboarding').classList.add('hidden');
    $('app').classList.remove('hidden');
    $('side-name').textContent=profile.fullName.split(' ')[0];
    $('side-avatar').textContent=initials(profile.fullName);
    $('top-avatar').textContent=initials(profile.fullName);
    render('home');
}
function syncGlobalSearch() {
    const global=$('global-search');
    if(!global)return;
    const local=document.querySelector('#home-search, #opp-search');
    if(local) {
        local.value=global.value;
        local.dispatchEvent(new Event('input', {
            bubbles: true
        }));
    }
    else if(window.currentOpportunityRefresh) {
        window.currentOpportunityRefresh();
    }
}
$('global-search').addEventListener('input', syncGlobalSearch);
function render(page) {
    document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active', b.dataset.page===page));
    $('page-heading').textContent=pages[page]||'Home';
    $('global-search').value='';
    if(page==='home') {
        renderHome();
    }
    else if(page==='internships'||page==='jobs') {
        renderOpportunities(page)
    }
    else if(page==='notifications') {
        renderNotifications();
    }
    else renderProfile();
}
const demoOpportunities = [ {
    id: 1, type: 'internship', title: 'Python Developer Intern', company: 'BrightByte Technologies', mode: 'Remote', location: 'Remote · India', skills: ['Python', 'Git', 'REST API'], description: 'Help build and test backend features with guidance from the engineering team.', postedHours: 12, stipend: '₹8,000–₹12,000 / month', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 2, type: 'internship', title: 'Data Analyst Intern', company: 'Northstar Analytics', mode: 'Hybrid', location: 'Indore, Madhya Pradesh', skills: ['Excel', 'SQL', 'Power BI'], description: 'Clean datasets, prepare dashboards, and share simple data insights.', postedHours: 36, stipend: '₹10,000 / month', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 3, type: 'internship', title: 'Frontend Developer Intern', company: 'PixelSpring Studio', mode: 'On-site', location: 'Bengaluru, Karnataka', skills: ['HTML', 'CSS', 'JavaScript'], description: 'Build responsive interfaces and collaborate on UI improvements.', postedHours: 72, stipend: '₹12,000–₹15,000 / month', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 4, type: 'internship', title: 'AI / ML Intern', company: 'ModelMint Labs', mode: 'Remote', location: 'Remote · India', skills: ['Python', 'Pandas', 'Machine Learning'], description: 'Assist with data preparation and prototype machine-learning workflows.', postedHours: 5, stipend: '₹15,000 / month', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 5, type: 'job', title: 'Junior Python Developer', company: 'CodeHarbor Solutions', mode: 'Hybrid', location: 'Pune, Maharashtra', skills: ['Python', 'Django', 'SQL'], description: 'Develop and maintain API endpoints with the product team.', postedHours: 26, experience: 'Fresher', salary: '₹3–5 LPA', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 6, type: 'job', title: 'Data Analyst', company: 'ClearView Data', mode: 'On-site', location: 'Indore, Madhya Pradesh', skills: ['SQL', 'Excel', 'Power BI'], description: 'Create reports, validate data quality, and communicate trends.', postedHours: 49, experience: 'Fresher', salary: '₹2.8–4 LPA', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 7, type: 'job', title: 'Frontend Developer', company: 'Orbit Web Systems', mode: 'Remote', location: 'Remote · India', skills: ['JavaScript', 'React', 'CSS'], description: 'Deliver accessible, responsive product experiences.', postedHours: 96, experience: 'Experienced', salary: '₹6–10 LPA', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 8, type: 'job', title: 'Software Engineer', company: 'CloudCrest Digital', mode: 'Hybrid', location: 'Hyderabad, Telangana', skills: ['Java', 'Spring Boot', 'SQL'], description: 'Build and support services used by the platform team.', postedHours: 8, experience: 'Experienced', salary: '₹8–14 LPA', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 9, type: 'job', title: 'Data Scientist', company: 'InsightForge AI', mode: 'Remote', location: 'Remote · India', skills: ['Python', 'Pandas', 'Machine Learning', 'SQL'], description: 'Explore datasets, build predictive models, and communicate insights to the product team.', postedMinutes: 5, experience: 'Fresher', salary: '₹5–8 LPA', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 10, type: 'job', title: 'Python Developer', company: 'NovaStack Technologies', mode: 'Hybrid', location: 'Indore, Madhya Pradesh', skills: ['Python', 'Django', 'REST API', 'SQL'], description: 'Build backend features and APIs for customer-facing applications.', postedMinutes: 10, experience: 'Fresher', salary: '₹3–5 LPA', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 11, type: 'internship', title: 'Machine Learning Intern', company: 'Aster AI Labs', mode: 'Remote', location: 'Remote · India', skills: ['Python', 'Scikit-learn', 'Pandas'], description: 'Support experiments and prepare datasets for machine-learning prototypes.', postedMinutes: 35, stipend: '₹12,000 / month', url: 'https://www.linkedin.com/jobs/'
}, {
    id: 12, type: 'job', title: 'Data Analyst', company: 'BluePeak Analytics', mode: 'On-site', location: 'Indore, Madhya Pradesh', skills: ['SQL', 'Excel', 'Python', 'Power BI'], description: 'Turn business data into clear reports and actionable insights.', postedMinutes: 120, experience: 'Experienced', salary: '₹4–7 LPA', url: 'https://www.linkedin.com/jobs/'
}];
function ageMinutes(o) {
    return o.postedMinutes??(o.postedHours??0)*60;
}
function timeAgoMinutes(minutes) {
    if(minutes<1)return 'just now';
    if(minutes<60)return `${Math.floor(minutes)} minute${Math.floor(minutes)===1?'':'s'} ago`;
    const hours=Math.floor(minutes/60);
    if(hours<24)return `${hours} hour${hours===1?'':'s'} ago`;
    const days=Math.floor(hours/24);
    if(days<30)return `${days} day${days===1?'':'s'} ago`;
    const months=Math.floor(days/30);
    return `${months} month${months===1?'':'s'} ago`;
}
function opportunityCard(o) {
    const type=o.type==='internship'?'internship': 'job';
    return `<article class="opportunity-card"><div class="opp-card-top"><div class="company-mark">${esc(o.company.split(/\s+/).map(w=>w[0]).slice(0,2).join(''))}</div><div class="opp-title-wrap"><h3>${esc(o.title)}</h3><p class="company-name">${esc(o.company)} · ${type==='internship'?'Internship':'Job'}</p></div><span class="work-mode mode-${o.mode.toLowerCase().replace('-','')}">${esc(o.mode)}</span></div><div class="opp-meta"><span>⌖ ${esc(o.location)}</span><span>◷ Posted ${timeAgoMinutes(ageMinutes(o))}</span><span>◈ ${esc(type==='internship'?o.stipend:o.salary)}</span>${type==='job'?`<span class="experience-pill">${esc(o.experience)}</span>`:''}</div><p class="opp-description">${esc(o.description)}</p><div class="required-skills"><strong>Skills required</strong><div class="skill-tags">${o.skills.map(skill=>`<span>${esc(skill)}</span>`).join('')}</div></div><div class="opp-card-bottom"><small>Apply directly through CareerBuild</small><button type="button" class="apply-link" data-apply="${o.id}">Apply now ↗</button></div></article>`;
}
function renderHome() {
    $('page-content').innerHTML=`<div class="op-page-head"><div><h1 class="page-title">Latest opportunities</h1><p class="intro">All jobs, internships, and recent company alerts in one place, newest first.</p></div></div>${skillMatchOnly?'<div class="cb-match-banner">🎯 Showing opportunities matched to your saved profile skills <button type="button" id="cb-clear-match">Show all</button></div>':''}<div class="filter-footer home-count-row"><span id="home-count" class="intro"></span></div><div id="home-opportunity-list" class="opportunity-list"></div>`;
    const search=$('global-search');
    function update() {
        const q=search.value.trim().toLowerCase();
        const items=demoOpportunities.filter(o=>(!skillMatchOnly||skillOverlap(o)>0)&&(!q||[o.title, o.company, o.location, ...o.skills].join(' ').toLowerCase().includes(q))).sort((a, b)=>skillMatchOnly?(skillOverlap(b)-skillOverlap(a)||ageMinutes(a)-ageMinutes(b)): ageMinutes(a)-ageMinutes(b));
        $('home-count').textContent=`${items.length} ${items.length===1?'opportunity':'opportunities'} found`;
        $('home-opportunity-list').innerHTML=items.length?items.map(opportunityCard).join(''): `<section class="panel empty"><h3>No matching opportunities</h3><p>Try Python, Data Scientist, developer, or a skill name.</p></section>`;
    }
    search.oninput=update;
    const clearMatch=$('cb-clear-match');
    if(clearMatch)clearMatch.onclick=()=> {
        skillMatchOnly=false;
        render('home');
    };
    update();
}
function renderNotifications() {
    const items=demoOpportunities.filter(o=>ageMinutes(o)<=24*60).sort((a, b)=>ageMinutes(a)-ageMinutes(b));
    $('page-content').innerHTML=`<div class="op-page-head"><div><h1 class="page-title">Recent company notifications</h1><p class="intro">New jobs and internships, sorted from newest to oldest.</p></div></div><div class="opportunity-list">${items.map(opportunityCard).join('')}</div>`;
}
function renderOpportunities(page) {
    const type=page==='internships'?'internship': 'job';
    $('page-content').innerHTML=`<div class="op-page-head"><div><h1 class="page-title">${type==='internship'?'All Internships':'All Jobs'}</h1><p class="intro">${type==='internship'?'Find internships by role, skills, and work mode.':'Find jobs by role, skills, work mode, and experience level.'}</p></div></div>
 <section class="panel opportunity-filters filter-only">
 <div class="filter-block"><span class="filter-title">Work mode</span><div class="filter-options"><label class="check-filter"><input type="checkbox" name="mode" value="Remote"> Remote</label><label class="check-filter"><input type="checkbox" name="mode" value="On-site"> On-site</label><label class="check-filter"><input type="checkbox" name="mode" value="Hybrid"> Hybrid</label></div></div>
 ${type==='job'?`<div class="filter-block"><span class="filter-title">Experience</span><div class="filter-options"><label class="check-filter"><input type="checkbox" name="experience" value="Fresher"> Fresher</label><label class="check-filter"><input type="checkbox" name="experience" value="Experienced"> Experienced</label></div></div>`:''}
 <div class="filter-footer"><span id="opp-count" class="intro"></span><button type="button" id="clear-filters" class="text-button">Clear filters</button></div></section>
 <div id="opportunity-list" class="opportunity-list"></div>`;
    const search=$('global-search');
    const inputs=[...document.querySelectorAll('.opportunity-filters input[type="checkbox"]')];
    function update() {
        const q=search.value.trim().toLowerCase();
        const modes=inputs.filter(x=>x.name==='mode'&&x.checked).map(x=>x.value);
        const exp=inputs.filter(x=>x.name==='experience'&&x.checked).map(x=>x.value);
        const items=demoOpportunities.filter(o=>o.type===type&&(!skillMatchOnly||skillOverlap(o)>0)&&(!q||[o.title, o.company, o.location, ...o.skills].join(' ').toLowerCase().includes(q))&&(!modes.length||modes.includes(o.mode))&&(type!=='job'||!exp.length||exp.includes(o.experience))).sort((a, b)=>skillMatchOnly?(skillOverlap(b)-skillOverlap(a)||ageMinutes(a)-ageMinutes(b)): ageMinutes(a)-ageMinutes(b));
        $('opp-count').textContent=`${items.length} ${items.length===1?'opportunity':'opportunities'} found`;
        $('opportunity-list').innerHTML=items.length?items.map(opportunityCard).join(''): `<section class="panel empty"><h3>No matching ${type==='job'?'jobs':'internships'}</h3><p>Try a different keyword or uncheck some filters.</p></section>`;
    }
    window.currentOpportunityRefresh=update;
    search.oninput=update;
    inputs.forEach(input=>input.addEventListener('change', update));
    $('clear-filters').addEventListener('click', ()=> {
        inputs.forEach(x=>x.checked=false);search.value='';update();
    });
    update();
}
function renderProfile() {
    profileDefaults();
    const photo=profile.photo?`<div class="photo-frame"><img class="profile-photo" src="${profile.photo}" alt="Profile photo"></div>`: `<div class="photo-fallback">${esc(initials(profile.fullName))}</div>`;
    const resume=`<section class="panel resume-panel"><div class="resume-head"><div><h3>CareerBuild Resume</h3><p class="intro">A clean, professional resume built from your saved profile.</p></div><button type="button" class="primary resume-download" id="download-resume">Download / Print PDF</button></div><div id="resume-preview" class="resume-preview"><div class="resume-banner"><h2>${esc(profile.fullName||'Your Name')}</h2><p>${esc(profile.phone||'Add mobile')} · ${esc(profile.email||'Add email')} · ${esc(profile.country||'')}</p></div>${profile.skills.length?`<section><h3>Skills</h3><p>${profile.skills.map(esc).join(' · ')}</p></section>`:''}${profile.experience.length?`<section><h3>Experience</h3>${profile.experience.map(x=>`<div class="resume-entry"><b>${esc(x.role)} — ${esc(x.company)}</b><small>${esc(x.duration||'')}</small><p>${esc(x.description||'')}</p></div>`).join('')}`:''}${profile.projects.length?`<section><h3>Projects</h3>${profile.projects.map(x=>`<div class="resume-entry"><b>${esc(x.title)}</b><p>${esc(x.description||'')}</p></div>`).join('')}`:''}${profile.education.length?`<section><h3>Education</h3>${profile.education.map(e=>`<div class="resume-entry"><b>${esc(e.level)} — ${esc(e.institution)}</b><small>${esc(e.year||'')} ${e.score?'· '+esc(e.score):''}</small></div>`).join('')}`:''}${!profile.skills.length&&!profile.education.length&&!profile.projects.length&&!profile.experience.length?'<p class="resume-empty">Add skills, education, projects, and experience in Settings to complete your resume.</p>':''}</div><div class="upload-resume-row resume-upload-box"><div><b>Upload your existing resume</b><p class="intro">Choose a PDF, DOC or DOCX from your device. Max 2 MB for this browser prototype.</p></div><label for="resume-file" class="upload">Choose resume file</label><input id="resume-file" class="file-input" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"><span id="resume-file-name" class="intro">${esc(profile.resumeName||'No uploaded resume')}</span><button type="button" class="text-button" id="delete-resume">Remove</button><p id="resume-error" class="error"></p></div></section>`;
    $('page-content').innerHTML=`<div class="profile-title-row"><div><h1 class="page-title">Your profile</h1><p class="intro">Your professional identity and resume, all in one place.</p></div><button type="button" class="profile-settings-icon" data-profile-tab="settings" aria-label="Profile settings" title="Settings"><span aria-hidden="true">⚙</span></button></div><section class="panel profile-head profile-summary"><div class="photo-tools">${photo}<div class="photo-actions"><label class="upload" for="photo-input">Upload photo</label><input class="file-input" id="photo-input" type="file" accept="image/*"><button type="button" class="text-button" id="delete-photo">Delete photo</button><p id="photo-error" class="error"></p></div></div><div class="profile-summary-text"><h3>${esc(profile.fullName)}</h3><p>${esc(profile.phone)} · ${esc(profile.email)}</p><p>${esc(profile.country||'')}</p><span class="profile-status-pill">Profile & resume workspace</span></div></section><div class="profile-tabs"><button type="button" class="profile-tab active" data-profile-tab="resume">Resume</button></div><div id="profile-resume-view">${resume}</div><div id="profile-details-view" class="hidden"><form id="profile-editor"><section class="panel settings-intro"><h3>Profile Settings</h3><p class="intro">Edit your contact details and manage the information used to build your resume. Remember to save your changes.</p></section><section class="panel"><h3>Personal information</h3><div class="editor-grid"><label>Full name<input id="edit-name" required value="${esc(profile.fullName)}"></label><label>Mobile number<input id="edit-phone" type="tel" required value="${esc(profile.phone)}"></label><label>Email<input id="edit-email" type="email" required value="${esc(profile.email)}"></label><label>Country<select id="edit-country">${['India','United States','United Kingdom','Canada','Australia','Other'].map(c=>`<option ${profile.country===c?'selected':''}>${c}</option>`).join('')}</select></label></div></section>
<section class="panel"><h3>Education</h3><div>${profile.education.map((e,i)=>`<div class="education-item"><div><b>${esc(e.level)}</b><p>${esc(e.institution)} ${e.year?'· '+esc(e.year):''} ${e.score?'· '+esc(e.score):''}</p></div><button type="button" class="remove" data-edu="${i}">Delete</button></div>`).join('')||'<p class="intro">Add 10th, 12th, college, or higher education.</p>'}</div><div class="education-grid"><label>Qualification<select id="edu-level"><option>10th</option><option>12th</option><option>Diploma</option><option>ITI</option><option>Bachelor’s degree</option><option>Master’s degree</option><option>PhD</option><option>Other</option></select></label><label>School / College<input id="edu-institution" placeholder="Institution name"></label><label>Passing year<input id="edu-year" placeholder="2025"></label><label>Percentage / CGPA<input id="edu-score" placeholder="82% or 8.1 CGPA"></label></div><button type="button" class="outline" id="add-edu">＋ Add education</button></section>
<section class="panel"><h3>Skills</h3><div class="skill-list">${profile.skills.map((s,i)=>`<span class="skill-chip">${esc(s)} <button type="button" data-skill="${i}" aria-label="Remove ${esc(s)}">×</button></span>`).join('')||'<p class="intro">No skills added yet.</p>'}</div><div class="skill-entry"><input id="new-skill" placeholder="e.g. HTML, Python, Communication"><button type="button" id="add-skill" class="outline">＋ Add skill</button></div><p id="skill-error" class="error"></p></section>
<section class="panel"><h3>Projects</h3>${profile.projects.map((x,i)=>`<div class="education-item"><div><b>${esc(x.title)}</b><p>${esc(x.description)}</p></div><button type="button" class="remove" data-project="${i}">Delete</button></div>`).join('')||'<p class="intro">Add academic or personal projects.</p>'}<div class="education-grid"><label>Project name<input id="project-title" placeholder="CareerBuild website"></label><label>Project description<input id="project-description" placeholder="What did you build?"></label></div><button type="button" class="outline" id="add-project">＋ Add project</button></section>
<section class="panel"><h3>Experience</h3>${profile.experience.map((x,i)=>`<div class="education-item"><div><b>${esc(x.role)} · ${esc(x.company)}</b><p>${esc(x.duration)} ${x.description?'· '+esc(x.description):''}</p></div><button type="button" class="remove" data-experience="${i}">Delete</button></div>`).join('')||'<p class="intro">Add internships, jobs, volunteering, or other experience.</p>'}<div class="education-grid"><label>Role<input id="exp-role" placeholder="Python Developer Intern"></label><label>Company<input id="exp-company" placeholder="Company name"></label><label>Duration<input id="exp-duration" placeholder="Jun 2025 – Aug 2025"></label><label>Description<input id="exp-description" placeholder="Main responsibilities"></label></div><button type="button" class="outline" id="add-experience">＋ Add experience</button></section><div class="save-row"><p id="save-status" class="success"></p><button class="primary" type="submit">Save all settings & update resume ✓</button></div></form></div>`;
    const refresh=()=> {
        saveProfile();
        renderProfile();
        const details=$('profile-details-view'),
        resumeView=$('profile-resume-view');
        if(details&&resumeView) {
            details.classList.remove('hidden');
            resumeView.classList.add('hidden');
            document.querySelectorAll('[data-profile-tab]').forEach(x=>x.classList.toggle('active', x.dataset.profileTab==='settings'));
        }
    };
    $('photo-input').addEventListener('change', e=> {
        const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/')||f.size>2*1024*1024) {
            $('photo-error').textContent='Choose an image file under 2 MB.';return;
        }
        const r=new FileReader();r.onload=()=> {
            profile.photo=r.result;refresh();
        };r.readAsDataURL(f);
    });
    $('delete-photo').onclick=()=> {
        profile.photo='';
        refresh();
    };
    $('add-skill').onclick=()=> {
        const input=$('new-skill'),
        s=input.value.trim();
        if(!s) {
            $('skill-error').textContent='Please type a skill first.';
            return;
        }
        if(profile.skills.some(x=>x.toLowerCase()===s.toLowerCase())) {
            $('skill-error').textContent='Skill already added.';
            return;
        }
        profile.skills.push(s);
        refresh();
    };
    $('add-edu').onclick=()=> {
        const institution=$('edu-institution').value.trim();
        if(!institution) {
            $('edu-institution').focus();
            return;
        }
        profile.education.push( {
            level: $('edu-level').value, institution, year: $('edu-year').value.trim(), score: $('edu-score').value.trim()
        });
        refresh();
    };
    $('add-project').onclick=()=> {
        const title=$('project-title').value.trim(),
        description=$('project-description').value.trim();
        if(!title) {
            $('project-title').focus();
            return;
        }
        profile.projects.push( {
            title, description
        });
        refresh();
    };
    $('add-experience').onclick=()=> {
        const role=$('exp-role').value.trim(),
        company=$('exp-company').value.trim();
        if(!role||!company) {
            alert('Please enter role and company.');
            return;
        }
        profile.experience.push( {
            role, company, duration: $('exp-duration').value.trim(), description: $('exp-description').value.trim()
        });
        refresh();
    };
    document.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=> {
        profile.skills.splice(+b.dataset.skill, 1);refresh();
    });
    document.querySelectorAll('[data-edu]').forEach(b=>b.onclick=()=> {
        profile.education.splice(+b.dataset.edu, 1);refresh();
    });
    document.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=> {
        profile.projects.splice(+b.dataset.project, 1);refresh();
    });
    document.querySelectorAll('[data-experience]').forEach(b=>b.onclick=()=> {
        profile.experience.splice(+b.dataset.experience, 1);refresh();
    });
    $('profile-editor').onsubmit=e=> {
        e.preventDefault();
        profile.fullName=$('edit-name').value.trim();
        profile.phone=$('edit-phone').value.trim();
        profile.email=$('edit-email').value.trim();
        profile.country=$('edit-country').value;
        saveProfile();
        $('side-name').textContent=profile.fullName.split(' ')[0];
        $('side-avatar').textContent=initials(profile.fullName);
        $('top-avatar').textContent=initials(profile.fullName);
        renderProfile();
        $('profile-details-view').classList.add('hidden');
        $('profile-resume-view').classList.remove('hidden');
        document.querySelectorAll('[data-profile-tab]').forEach(x=>x.classList.toggle('active', x.dataset.profileTab==='resume'));
    };
    document.querySelectorAll('[data-profile-tab]').forEach(b=>b.onclick=()=> {
        const settings=b.dataset.profileTab==='settings';$('profile-details-view').classList.toggle('hidden', !settings);$('profile-resume-view').classList.toggle('hidden', settings);document.querySelectorAll('[data-profile-tab]').forEach(x=>x.classList.toggle('active', x===b));
    });
    $('resume-file').addEventListener('change', e=> {
        const f=e.target.files[0];if(!f)return;if(f.size>2*1024*1024) {
            $('resume-error').textContent='Please choose a file under 2 MB for browser storage.';return;
        }
        const r=new FileReader();r.onload=()=> {
            try {
                profile.resumeName=f.name;profile.resumeData=r.result;saveProfile();$('resume-file-name').textContent=f.name;
            }
            catch(err) {
                $('resume-error').textContent='Could not save this file in browser storage. Try a smaller file.';
            }
        };r.readAsDataURL(f);
    });
    $('delete-resume').onclick=()=> {
        profile.resumeName='';
        profile.resumeData='';
        saveProfile();
        $('resume-file-name').textContent='No uploaded resume';
        $('resume-file').value='';
    };
    $('download-resume').onclick=()=> {
        const preview=$('resume-preview');
        const w=window.open('', '_blank');
        if(!w) {
            alert('Please allow pop-ups to print or save your resume as PDF.');
            return;
        }
        w.document.write(`<!doctype html><html><head><title>${esc(profile.fullName)} - Resume</title><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;color:#1f2937;margin:0;padding:32px;line-height:1.5}.resume{max-width:780px;margin:auto}.banner{background:#123579;color:white;padding:24px;border-radius:10px}.banner h1{margin:0 0 8px;font-size:28px}.banner p{margin:0;color:#e4ecff;font-size:12px}h2{font-size:15px;color:#123579;border-bottom:2px solid #dbeafe;padding-bottom:6px;margin-top:22px}.entry{margin:10px 0}.entry p{margin:4px 0;font-size:12px}.entry small{color:#64748b}ul{padding-left:18px}@media print{body{padding:0}.banner{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body><div class="resume"><div class="banner"><h1>${esc(profile.fullName)}</h1><p>${esc(profile.phone)} · ${esc(profile.email)} · ${esc(profile.country)}</p></div>${profile.skills.length?`<h2>SKILLS</h2><p>${profile.skills.map(esc).join(' · ')}</p>`:''}${profile.experience.length?`<h2>EXPERIENCE</h2>${profile.experience.map(x=>`<div class="entry"><b>${esc(x.role)} — ${esc(x.company)}</b><br><small>${esc(x.duration||'')}</small><p>${esc(x.description||'')}</p></div>`).join('')}`:''}${profile.projects.length?`<h2>PROJECTS</h2>${profile.projects.map(x=>`<div class="entry"><b>${esc(x.title)}</b><p>${esc(x.description||'')}</p></div>`).join('')}`:''}${profile.education.length?`<h2>EDUCATION</h2>${profile.education.map(e=>`<div class="entry"><b>${esc(e.level)} — ${esc(e.institution)}</b><br><small>${esc(e.year||'')} ${e.score?'· '+esc(e.score):''}</small></div>`).join('')}`:''}</div><script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script></body></html>`);
        w.document.close();
    };
}
document.addEventListener('click', e=> {
    const apply=e.target.closest('[data-apply]');if(apply) {
        const job=demoOpportunities.find(o=>o.id===Number(apply.dataset.apply));if(job) {
            $('apply-job-id').value=job.id;$('apply-job-title').textContent=job.title+' · '+job.company;$('apply-job-meta').innerHTML=`<span>${esc(job.type==='internship'?'Internship':'Full-time / job')}</span><span>${esc(job.mode)}</span><span>${esc(job.location)}</span><span>${esc(job.type==='internship'?job.stipend:job.salary)}</span>${job.experience?`<span>${esc(job.experience)}</span>`:''}<span>Posted ${timeAgoMinutes(ageMinutes(job))}</span>`;$('apply-job-description').textContent=job.description;$('apply-job-skills').innerHTML=job.skills.map(x=>`<span>${esc(x)}</span>`).join('');$('apply-job-conditions').innerHTML=`<p><b>Work mode:</b> ${esc(job.mode)}</p><p><b>Location:</b> ${esc(job.location)}</p><p><b>Compensation:</b> ${esc(job.type==='internship'?job.stipend:job.salary)}</p>${job.experience?`<p><b>Experience:</b> ${esc(job.experience)}</p>`:''}<p><b>What you may need:</b> relevant skills, accurate contact details, and a resume matching the role.</p>`;$('apply-name').value=profile.fullName||'';$('apply-email').value=profile.email||'';$('apply-phone').value=profile.phone||'';$('apply-cover').value='';$('apply-message').textContent='';$('apply-resume-title').textContent=profile.resumeName||'CareerBuild profile resume';$('apply-resume-description').textContent=profile.resumeName?'Uploaded resume selected: '+profile.resumeName: 'Automatically generated from your saved profile details';$('apply-modal').classList.remove('hidden');document.body.classList.add('drawer-open');
        }
        return;
    }
    const close=e.target.closest('[data-close-apply]');if(close||e.target.id==='apply-modal') {
        $('apply-modal').classList.add('hidden');document.body.classList.remove('drawer-open');return;
    }
    const b=e.target.closest('[data-page]');if(b&&profile)render(b.dataset.page);
});
$('application-form').addEventListener('submit', e=> {
    e.preventDefault();const apps=JSON.parse(localStorage.getItem('careerbuild_applications_v1')||'[]');const job=demoOpportunities.find(o=>o.id===Number($('apply-job-id').value));apps.push( {
        jobId: Number($('apply-job-id').value), job: $('apply-job-title').textContent, company: job?.company||'', name: $('apply-name').value.trim(), email: $('apply-email').value.trim(), phone: $('apply-phone').value.trim(), cover: $('apply-cover').value.trim(), resume: profile.resumeName||'CareerBuild profile resume', resumeData: profile.resumeData||'', profileResume:  {
            fullName: profile.fullName, phone: profile.phone, email: profile.email, country: profile.country, skills: profile.skills, education: profile.education, projects: profile.projects, experience: profile.experience
        }, submittedAt: new Date().toISOString()
    });localStorage.setItem('careerbuild_applications_v1', JSON.stringify(apps));$('apply-message').textContent='Application saved with your profile resume selected. Company delivery needs a connected backend.';setTimeout(()=> {
        $('apply-modal').classList.add('hidden');document.body.classList.remove('drawer-open');
    }, 2200);
});
// Career guidance uses saved profile skills and sample listings.
const careerTracks= {
    'web developer': ['HTML', 'CSS', 'JavaScript', 'Git', 'Responsive Design', 'React', 'REST API'],
    'frontend developer': ['HTML', 'CSS', 'JavaScript', 'Responsive Design', 'Git', 'React', 'Accessibility'],
    'backend developer': ['Python', 'Git', 'REST API', 'SQL', 'Django', 'Authentication', 'Testing'],
    'python developer': ['Python', 'Git', 'SQL', 'REST API', 'Django', 'Testing', 'Data Structures'],
    'data analyst': ['Excel', 'SQL', 'Python', 'Statistics', 'Power BI', 'Data Visualization', 'Pandas'],
    'data scientist': ['Python', 'Statistics', 'Pandas', 'SQL', 'Machine Learning', 'Scikit-learn', 'Data Visualization'],
    'ai/ml engineer': ['Python', 'Statistics', 'Pandas', 'Machine Learning', 'Scikit-learn', 'Deep Learning', 'Model Deployment'],
    'ai engineer': ['Python', 'Linear Algebra', 'Statistics', 'Machine Learning', 'Deep Learning', 'LLMs', 'Model Deployment', 'APIs'],
    'java developer': ['Java', 'Object-Oriented Programming', 'Data Structures', 'SQL', 'Spring Boot', 'REST API', 'Git', 'Testing'],
    'software developer': ['Programming', 'Data Structures', 'Algorithms', 'Git', 'SQL', 'Testing', 'REST API'],
    'full stack developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL', 'REST API', 'Git']
};
function normalizedSkill(skill) {
    const value=String(skill||'').toLowerCase().replace(/[^a-z0-9+#]/g, '');
    const aliases= {
        js: 'javascript',
        javascript: 'javascript',
        nodejs: 'nodejs',
        nodejavascript: 'nodejs',
        restapi: 'restapi',
        powerbi: 'powerbi'
    };
    return aliases[value]||value;
}
function profileSkillSet() {
    return new Set((profile?.skills||[]).map(normalizedSkill));
}
function skillOverlap(o) {
    const mine=profileSkillSet();
    return (o.skills||[]).filter(s=>mine.has(normalizedSkill(s))).length;
}
function trackScore(track) {
    const needed=careerTracks[track]||careerTracks['web developer'];
    const mine=profileSkillSet();
    const matched=needed.filter(s=>mine.has(normalizedSkill(s)));
    return {
        track,
        needed,
        matched,
        missing: needed.filter(s=>!mine.has(normalizedSkill(s))),
        percent: Math.round(matched.length/needed.length*100)
    };
}
function renderTrackCard(track) {
    const r=trackScore(track);
    return `<div class="cb-track-card"><div class="cb-track-top"><div><b>${esc(track.replace(/\b\w/g,c=>c.toUpperCase()))} readiness</b><small>${r.matched.length} of ${r.needed.length} core skills in your profile</small></div><strong>${r.percent}%</strong></div><div class="cb-progress"><span style="width:${r.percent}%"></span></div><div class="cb-track-detail"><b>Already in your profile</b><p>${r.matched.length?r.matched.map(esc).join(' · '):'No matching skills saved yet'}</p><b>Recommended next skills</b><p>${r.missing.length?r.missing.map(esc).join(' · '):'Great start — review projects and practical experience next.'}</p></div></div>`;
}
function aiReply(question) {
    const q=question.toLowerCase();
    const skills=profile?.skills||[];
    const matches=demoOpportunities.map(o=>( {
        ...o, overlap: skillOverlap(o)
    })).filter(o=>o.overlap>0).sort((a, b)=>b.overlap-a.overlap||ageMinutes(a)-ageMinutes(b));
    if(/internship|internships|opportunit|job|jobs|match|resume skills/.test(q)) {
        if(!skills.length)return `I can match opportunities to your resume, but your profile has no saved skills yet. Open **Profile → Settings**, add skills such as HTML, CSS or Python, and save. Then ask me again.`;
        if(!matches.length)return `Your saved skills are: **${skills.map(esc).join(', ')}**. I couldn't find a match in the current sample listings. Add more relevant skills or try another role. These are demo listings, not live vacancies.`;
        return `Based on your saved skills (**${skills.map(esc).join(', ')}**), these sample opportunities are the closest matches:\n\n${matches.slice(0,4).map((o,i)=>`${i+1}. **${o.title}** — ${o.company}\n   ${o.overlap} skill match${o.overlap===1?'':'es'}: ${o.skills.filter(s=>profileSkillSet().has(normalizedSkill(s))).join(', ')} · ${o.type==='internship'?'Internship':'Job'} · ${o.mode}`).join('\n\n')}\n\nTap **Show matching internships** below to filter the site. Listings are samples, not live company data.`;
    }
    if(/what.*learn|learn next|missing|improve|roadmap|skill|completion|score|percentage/.test(q)) {
        let track='web developer';
        const trackAliases=[['ai/ml engineer', 'ai/ml engineer'], ['ai engineer', 'ai engineer'], ['data analyst', 'data analyst'], ['data scientist', 'data scientist'], ['java developer', 'java developer'], ['python developer', 'python developer'], ['frontend developer', 'frontend developer'], ['backend developer', 'backend developer'], ['full stack developer', 'full stack developer'], ['software developer', 'software developer'], ['web developer', 'web developer']];
        for(const [alias, key] of trackAliases) {
            if(q.includes(alias)) {
                track=key;
                break;
            }
        }
        const r=trackScore(track);
        if(/completion|score|percentage|how much|check my/.test(q))return `Here is your current checklist estimate based on skills saved in your profile:\n${renderTrackCard(track)}\nThis is a learning checklist estimate, not a formal skill test. Add each skill to your profile only when you can use it in a project.`;
        return `For a **${track}**, your estimated core-skill coverage is **${r.percent}%** (${r.matched.length}/${r.needed.length}).\n\n**You already have:** ${r.matched.length?r.matched.join(', '):'No matching core skills saved'}\n\n**Learn next:** ${r.missing.length?r.missing.join(', '):'Build two portfolio projects and practise interviews'}\n\nSuggested order: learn one missing skill at a time, build a small project with it, add that project to your CareerBuild profile, then update your resume. This percentage is a checklist estimate based only on skills you saved, not a formal assessment.`;
    }
    if(/hello|hi\b|hey|namaste/.test(q))return `Hi ${profile?.fullName?esc(profile.fullName.split(' ')[0]):'there'}! 👋 I can estimate role readiness, identify skills to learn next, and match your profile with sample jobs and internships. Try “Check my web developer skill completion”.`;
    return `I can help with your saved profile skills and career plan. Ask me things like:\n• “Check my web developer skill completion”\n• “What should I learn next for data analyst?”\n• “Recommend internships based on my resume skills”\n\nYour saved skills: ${skills.length?skills.map(esc).join(', '):'none yet — add them in Profile → Settings'}.`;
}
function addAiMessage(text, who='assistant') {
    const box=$('cb-ai-messages');
    if(!box)return;
    const el=document.createElement('div');
    el.className=`cb-ai-message ${who==='user'?'user':'assistant'}`;
    el.innerHTML=who==='user'?`<p>${esc(text)}</p>`: text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/^• /gm, '• ').replace(/\n/g, '<br>');
    box.appendChild(el);
    box.scrollTop=box.scrollHeight;
}
function sendAiQuestion(question) {
    const q=String(question||'').trim();
    if(!q)return;
    addAiMessage(q, 'user');
    $('cb-ai-input').value='';
    const reply=aiReply(q);
    addAiMessage(reply);
    if(/internship|match|resume skills|opportunit/.test(q.toLowerCase())) {
        const box=$('cb-ai-messages');
        const action=document.createElement('button');
        action.type='button';
        action.className='cb-ai-match-action';
        action.textContent='Show matching internships';
        action.onclick=()=> {
            skillMatchOnly=true;
            $('cb-ai-panel').classList.add('hidden');
            render('internships');
        };
        box.appendChild(action);
        box.scrollTop=box.scrollHeight;
    }
}
(function initCareerBuildAI() {
    const widget=$('cb-ai-widget');if(!widget)return;const launcher=$('cb-ai-launcher'), panel=$('cb-ai-panel');launcher.addEventListener('click', ()=> {
        panel.classList.toggle('hidden');widget.classList.toggle('cb-ai-page-open', !panel.classList.contains('hidden'));if(!panel.classList.contains('hidden')&&!$('cb-ai-messages').children.length) {
            addAiMessage('Hi! I’m your CareerBuild career coach. Choose a role below or ask me anything. I’ll estimate your skill coverage from the skills saved in your profile and suggest what to learn next.');setTimeout(()=>$('cb-ai-input')?.focus(), 80);
        }
    });$('cb-ai-close').addEventListener('click', ()=> {
        panel.classList.add('hidden');widget.classList.remove('cb-ai-page-open');
    });$('cb-ai-form').addEventListener('submit', e=> {
        e.preventDefault();sendAiQuestion($('cb-ai-input').value);
    });document.querySelectorAll('[data-ai-prompt]').forEach(b=>b.addEventListener('click', ()=>sendAiQuestion(b.dataset.aiPrompt)));const originalOpenApp=openApp;openApp=function() {
        originalOpenApp();widget.classList.remove('hidden');
    };if(!$('app').classList.contains('hidden'))widget.classList.remove('hidden');
})();
// Start with onboarding on every page load.
