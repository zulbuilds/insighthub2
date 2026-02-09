/**
 * InsightHub Main Application
 * Author: Zul Suriya | Backend: Google Sheets API v4
 */

class InsightHubApp {
  constructor() {
    this.currentPage = 'dashboard';
    this.searchTerm = '';
    this.filterDept = '';
    this.filterTag = '';
    this.filterSkill = '';
  }

  async init() {
    document.body.innerHTML = `
      <div class="loading-screen">
        <div class="loading-content">
          <div class="loading-logo">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="12" fill="url(#lg)"/>
              <path d="M14 34V20h5v14h-5zm7.5-20V34h5V14h-5zM29 24v10h5V24h-5z" fill="white"/>
              <defs><linearGradient id="lg" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#f97316"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs>
            </svg>
          </div>
          <div class="spinner"></div>
          <p class="loading-text">Connecting to database...</p>
        </div>
      </div>`;

    const dbReady = await db.init();
    if (!dbReady) {
      document.body.innerHTML = `
        <div class="loading-screen">
          <div class="loading-content">
            <div style="font-size:3rem;margin-bottom:1rem">⚠️</div>
            <h2 style="color:var(--danger);margin-bottom:.5rem">Connection Error</h2>
            <p style="color:var(--text-secondary);margin-bottom:1.5rem">Could not connect to Google Sheets.</p>
            <button class="btn btn-primary" onclick="location.reload()">Retry</button>
          </div>
        </div>`;
      return;
    }
    this.render();
    this.setupEventListeners();
    this.loadPage('dashboard');
  }

  render() {
    document.body.innerHTML = `
      <div class="app-container">
        <div class="sidebar-overlay" id="sidebarOverlay"></div>
        <aside class="sidebar" id="sidebar">
          <div class="logo">
            <svg width="28" height="28" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="url(#lg2)"/><path d="M14 34V20h5v14h-5zm7.5-20V34h5V14h-5zM29 24v10h5V24h-5z" fill="white"/><defs><linearGradient id="lg2" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#f97316"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs></svg>
            <h1>InsightHub</h1>
          </div>
          <nav class="nav-menu">
            <a href="#" class="nav-item active" data-page="dashboard">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
              <span>Dashboard</span>
            </a>
            <a href="#" class="nav-item" data-page="employees">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
              <span>Employees</span>
            </a>
            <a href="#" class="nav-item" data-page="surveys">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
              <span>Surveys</span>
            </a>
            <a href="#" class="nav-item" data-page="training">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
              <span>Training Plans</span>
            </a>
          </nav>
          <div class="sidebar-footer">
            <button class="btn btn-ghost btn-small" id="resetDbBtn" title="Reset demo data">↻ Reset Demo</button>
          </div>
        </aside>
        <main class="main-content">
          <div class="top-bar">
            <button class="btn btn-ghost mobile-menu-btn" id="mobileMenuBtn">☰</button>
            <h2 class="page-title" id="pageTitle">Dashboard</h2>
            <div class="top-bar-actions">
              <button class="btn btn-ghost btn-small" id="exportBtn" title="Export data to CSV">📥 Export</button>
            </div>
          </div>
          <div class="content-wrapper" id="contentWrapper"></div>
        </main>
      </div>
      <div id="modalContainer"></div>`;
  }

  setupEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.loadPage(e.currentTarget.getAttribute('data-page'));
        this.closeMobileMenu();
      });
    });
    document.getElementById('resetDbBtn').addEventListener('click', async () => {
      if (confirm('Reset all data to demo defaults? This cannot be undone.')) {
        this.showLoading('Resetting database...');
        await db.resetDatabase();
        this.loadPage(this.currentPage);
        this.showNotification('Database reset successfully', 'success');
      }
    });
    document.getElementById('mobileMenuBtn').addEventListener('click', () => this.toggleMobileMenu());
    document.getElementById('sidebarOverlay').addEventListener('click', () => this.closeMobileMenu());
    document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
  }

  toggleMobileMenu() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('active');
  }
  closeMobileMenu() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
  }

  loadPage(page) {
    this.currentPage = page;
    this.searchTerm = ''; this.filterDept = ''; this.filterTag = ''; this.filterSkill = '';
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.getAttribute('data-page') === page));
    const titles = { dashboard:'Dashboard', employees:'Employees', surveys:'Surveys', training:'Training Plans' };
    document.getElementById('pageTitle').textContent = titles[page] || 'InsightHub';
    const cw = document.getElementById('contentWrapper');
    cw.innerHTML = '<div class="page-loader"><div class="spinner"></div></div>';
    switch(page) {
      case 'dashboard': this.renderDashboard(cw); break;
      case 'employees': this.renderEmployees(cw); break;
      case 'surveys': this.renderSurveys(cw); break;
      case 'training': this.renderTraining(cw); break;
    }
  }

  showLoading(msg='Loading...') {
    document.getElementById('contentWrapper').innerHTML = `<div class="page-loader"><div class="spinner"></div><p style="margin-top:1rem;color:var(--text-secondary)">${msg}</p></div>`;
  }

  // ─── DASHBOARD ─────────────────────────────────────────────────
  async renderDashboard(container) {
    try {
      const [analytics, surveys, plans, employees, activities, tags, allResponses] = await Promise.all([
        db.getAnalytics(), db.getSurveys(), db.getTrainingPlans(), db.getEmployees(),
        db.getActivityLog(15), db.getAllTags(), db.getSheetData('survey_responses')
      ]);
      const recentSurveys = surveys.slice(0, 3);
      const recentPlans = plans.slice(0, 5);
      const deptCounts = {};
      employees.forEach(e => { deptCounts[e.department] = (deptCounts[e.department] || 0) + 1; });
      const today = new Date().toISOString().split('T')[0];
      const upcomingReviews = employees.filter(e => e.next_review_date)
        .map(e => ({ name: e.name, date: e.next_review_date, overdue: e.next_review_date < today }))
        .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
      const completionRate = analytics.totalTrainingPlans > 0 ? Math.round((analytics.completedTrainingPlans / analytics.totalTrainingPlans) * 100) : 0;
      const uniqueRespondents = new Set(allResponses.map(r => `${r.survey_id}-${r.employee_id}`)).size;
      const possibleResponses = analytics.totalSurveys * analytics.totalEmployees;
      const responseRate = possibleResponses > 0 ? Math.round((uniqueRespondents / possibleResponses) * 100) : 0;
      const firstActivity = activities[activities.length - 1];
      const systemDate = firstActivity ? this.formatDate(firstActivity.created_at) : 'Today';

      container.innerHTML = `
        <div class="system-stats-bar">📊 Since ${systemDate}: <strong>${analytics.totalEmployees}</strong> employees, <strong>${analytics.totalSurveys}</strong> surveys, <strong>${responseRate}%</strong> response rate</div>
        <div class="grid grid-4 mb-lg">
          <div class="stat-card sc1"><div class="stat-icon">👥</div><div class="stat-label">Total Employees</div><div class="stat-value">${analytics.totalEmployees}</div></div>
          <div class="stat-card sc2"><div class="stat-icon">📋</div><div class="stat-label">Active Surveys</div><div class="stat-value">${analytics.totalSurveys}</div></div>
          <div class="stat-card sc3"><div class="stat-icon">💬</div><div class="stat-label">Survey Responses</div><div class="stat-value">${analytics.totalResponses}</div></div>
          <div class="stat-card sc4"><div class="stat-icon">🎯</div><div class="stat-label">Active Training</div><div class="stat-value">${analytics.activeTrainingPlans}</div></div>
        </div>
        <div class="grid grid-2 mb-lg">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Progress</h3></div>
            <div class="progress-stat"><label class="text-small text-muted">Training Completion</label><div class="progress-bar-wrapper"><div class="progress-bar" style="width:${completionRate}%"></div></div><span class="progress-label">${completionRate}%</span></div>
            <div class="progress-stat mt-md"><label class="text-small text-muted">Survey Response Rate</label><div class="progress-bar-wrapper"><div class="progress-bar pb-blue" style="width:${responseRate}%"></div></div><span class="progress-label">${responseRate}%</span></div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Departments</h3></div>
            <div class="dept-grid">${Object.entries(deptCounts).map(([dept, count]) => `<a href="#" class="dept-chip" onclick="app.filterByDept('${this.escapeAttr(dept)}');return false;"><span class="dept-count">${count}</span><span class="dept-name">${this.escapeHtml(dept)}</span></a>`).join('')}</div>
          </div>
        </div>
        <div class="grid grid-2 mb-lg">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Upcoming Reviews</h3></div>
            ${upcomingReviews.length > 0 ? upcomingReviews.map(r => `<div class="review-item ${r.overdue?'review-overdue':''}"><span>${this.escapeHtml(r.name)}</span><span class="text-small ${r.overdue?'text-danger':''}">${r.overdue?'⚠️ ':''}${this.formatDate(r.date)}</span></div>`).join('') : '<p class="empty-text">No upcoming reviews</p>'}
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Recent Activity</h3></div>
            ${activities.length > 0 ? `<div class="activity-feed">${activities.slice(0,8).map(a => `<div class="activity-item"><div class="activity-dot"></div><div class="activity-content"><span class="activity-action">${this.escapeHtml(a.action)}</span>${a.details?` — <span class="text-muted">${this.escapeHtml(a.details)}</span>`:''}<div class="activity-time">${this.timeAgo(a.created_at)}</div></div></div>`).join('')}</div>` : '<p class="empty-text">No activity yet</p>'}
          </div>
        </div>
        <div class="grid grid-2 mb-lg">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Recent Surveys</h3></div>
            ${recentSurveys.length > 0 ? `<table class="table"><thead><tr><th>Title</th><th>Created</th><th></th></tr></thead><tbody>${recentSurveys.map(s => `<tr><td><strong>${this.escapeHtml(s.title)}</strong></td><td class="text-muted">${this.formatDate(s.created_date)}</td><td><button class="btn btn-primary btn-small" onclick="app.viewSurveyResults(${s.id})">Results</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty-text">No surveys yet</p>'}
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Training Progress</h3></div>
            ${recentPlans.length > 0 ? recentPlans.map(p => `<div class="training-item"><div class="flex-between"><strong class="text-small">${this.escapeHtml(p.employee_name)}</strong><span class="badge badge-${this.getStatusColor(p.status)}">${p.status}</span></div><div class="text-small text-muted">${this.escapeHtml(p.skill_gap)}</div></div>`).join('') : '<p class="empty-text">No training plans</p>'}
          </div>
        </div>
        <div class="card"><div class="card-header"><h3 class="card-title">Department Overview</h3></div><canvas id="deptChart" height="200"></canvas></div>
      `;
      if (typeof Chart !== 'undefined' && Object.keys(deptCounts).length > 0) {
        const colors = ['#f97316','#ec4899','#8b5cf6','#3b82f6','#10b981','#f59e0b','#ef4444','#06b6d4'];
        new Chart(document.getElementById('deptChart'), {
          type: 'doughnut',
          data: { labels: Object.keys(deptCounts), datasets: [{ data: Object.values(deptCounts), backgroundColor: colors, borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position:'right', labels:{ padding:16, usePointStyle:true }}}, cutout:'60%' }
        });
      }
    } catch (err) {
      container.innerHTML = `<div class="error-state"><p>Error: ${err.message}</p><button class="btn btn-primary" onclick="app.loadPage('dashboard')">Retry</button></div>`;
    }
  }

  filterByDept(dept) { this.filterDept = dept; this.loadPage('employees'); }

  // ─── EMPLOYEES ─────────────────────────────────────────────────
  async renderEmployees(container) {
    try {
      const [employees, allTags, allSkills] = await Promise.all([db.getEmployees(), db.getAllTags(), db.getSheetData('employee_skills')]);
      const tagMap = {}; allTags.forEach(t => { if(!tagMap[t.employee_id]) tagMap[t.employee_id]=[]; tagMap[t.employee_id].push(t); });
      const skillMap = {}; allSkills.forEach(s => { if(!skillMap[s.employee_id]) skillMap[s.employee_id]=[]; skillMap[s.employee_id].push(s); });
      const departments = [...new Set(employees.map(e=>e.department))].sort();
      const tagNames = [...new Set(allTags.map(t=>t.tag_name))].sort();
      const skillNames = [...new Set(allSkills.map(s=>s.skill_name))].sort();

      container.innerHTML = `
        <div class="action-bar">
          <div class="search-filters">
            <div class="search-box"><input type="text" class="search-input" id="empSearch" placeholder="🔍 Search employees..." value="${this.escapeAttr(this.searchTerm)}"></div>
            <select class="filter-select" id="deptFilter"><option value="">All Departments</option>${departments.map(d=>`<option value="${this.escapeAttr(d)}" ${this.filterDept===d?'selected':''}>${this.escapeHtml(d)}</option>`).join('')}</select>
            <select class="filter-select" id="tagFilter"><option value="">All Tags</option>${tagNames.map(t=>`<option value="${this.escapeAttr(t)}" ${this.filterTag===t?'selected':''}>${this.escapeHtml(t)}</option>`).join('')}</select>
            <select class="filter-select" id="skillFilter"><option value="">All Skills</option>${skillNames.map(s=>`<option value="${this.escapeAttr(s)}" ${this.filterSkill===s?'selected':''}>${this.escapeHtml(s)}</option>`).join('')}</select>
          </div>
          <button class="btn btn-primary" id="addEmployeeBtn">+ Add Employee</button>
        </div>
        <div class="card"><div class="table-wrapper" id="empTableWrapper">${this.buildEmpTable(employees, tagMap, skillMap)}</div></div>
      `;
      document.getElementById('addEmployeeBtn').addEventListener('click', () => this.showEmployeeModal());
      const doFilter = () => {
        this.searchTerm = document.getElementById('empSearch').value;
        this.filterDept = document.getElementById('deptFilter').value;
        this.filterTag = document.getElementById('tagFilter').value;
        this.filterSkill = document.getElementById('skillFilter').value;
        document.getElementById('empTableWrapper').innerHTML = this.buildEmpTable(employees, tagMap, skillMap);
      };
      document.getElementById('empSearch').addEventListener('input', doFilter);
      ['deptFilter','tagFilter','skillFilter'].forEach(id => document.getElementById(id).addEventListener('change', doFilter));
    } catch(err) { container.innerHTML = `<div class="error-state"><p>${err.message}</p><button class="btn btn-primary" onclick="app.loadPage('employees')">Retry</button></div>`; }
  }

  buildEmpTable(employees, tagMap, skillMap) {
    let f = employees;
    if (this.searchTerm) { const s=this.searchTerm.toLowerCase(); f=f.filter(e=>e.name.toLowerCase().includes(s)||e.email.toLowerCase().includes(s)||e.job_title.toLowerCase().includes(s)); }
    if (this.filterDept) f=f.filter(e=>e.department===this.filterDept);
    if (this.filterTag) f=f.filter(e=>(tagMap[e.id]||[]).some(t=>t.tag_name===this.filterTag));
    if (this.filterSkill) f=f.filter(e=>(skillMap[e.id]||[]).some(s=>s.skill_name===this.filterSkill));
    if (!f.length) return `<div class="empty-state"><div class="empty-state-icon">👥</div><h3>No employees found</h3><p class="text-muted">${this.searchTerm||this.filterDept||this.filterTag?'Adjust your filters':'Add your first employee'}</p></div>`;
    return `<table class="table"><thead><tr><th>Name</th><th class="hide-mobile">Email</th><th class="hide-tablet">Title</th><th>Dept</th><th class="hide-mobile">Tags</th><th>Actions</th></tr></thead><tbody>${f.map(e=>{
      const et=tagMap[e.id]||[];
      return `<tr><td><strong>${this.escapeHtml(e.name)}</strong></td><td class="hide-mobile text-muted">${this.escapeHtml(e.email)}</td><td class="hide-tablet">${this.escapeHtml(e.job_title)}</td><td><span class="badge badge-secondary">${this.escapeHtml(e.department)}</span></td><td class="hide-mobile">${et.map(t=>`<span class="tag-badge" style="background:${t.tag_color}20;color:${t.tag_color};border:1px solid ${t.tag_color}40">${this.escapeHtml(t.tag_name)}</span>`).join(' ')}</td><td><div class="action-btns"><button class="btn btn-ghost btn-small" onclick="app.viewEmployee(${e.id})" title="View">👁️</button><button class="btn btn-ghost btn-small" onclick="app.editEmployee(${e.id})" title="Edit">✏️</button><button class="btn btn-ghost btn-small" onclick="app.deleteEmployee(${e.id})" title="Delete">🗑️</button></div></td></tr>`;
    }).join('')}</tbody></table>`;
  }

  // ─── EMPLOYEE MODAL ────────────────────────────────────────────
  async showEmployeeModal(id=null) {
    const emp = id ? await db.getEmployee(id) : null;
    const isEdit = !!emp;
    document.getElementById('modalContainer').innerHTML = `
      <div class="modal-overlay active" id="employeeModal">
        <div class="modal">
          <div class="modal-header"><h3>${isEdit?'Edit':'Add'} Employee</h3><button class="modal-close" onclick="app.closeModal('employeeModal')">&times;</button></div>
          <div class="modal-body">
            <form id="employeeForm">
              <div class="form-row"><div class="form-group"><label class="form-label">Name *</label><input type="text" class="form-input" name="name" value="${emp?.name||''}" required></div><div class="form-group"><label class="form-label">Email *</label><input type="email" class="form-input" name="email" value="${emp?.email||''}" required></div></div>
              <div class="form-row"><div class="form-group"><label class="form-label">Job Title *</label><input type="text" class="form-input" name="job_title" value="${emp?.job_title||''}" required></div><div class="form-group"><label class="form-label">Department *</label><input type="text" class="form-input" name="department" value="${emp?.department||''}" required></div></div>
              <div class="form-row"><div class="form-group"><label class="form-label">Start Date *</label><input type="date" class="form-input" name="start_date" value="${emp?.start_date||''}" required></div><div class="form-group"><label class="form-label">Next Review</label><input type="date" class="form-input" name="next_review_date" value="${emp?.next_review_date||''}"></div></div>
              <div class="form-group"><label class="form-label">Qualifications</label><textarea class="form-textarea" name="qualifications">${emp?.qualifications||''}</textarea></div>
              <div class="form-group"><label class="form-label">Courses Completed</label><textarea class="form-textarea" name="courses_completed">${emp?.courses_completed||''}</textarea></div>
            </form>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" onclick="app.closeModal('employeeModal')">Cancel</button><button class="btn btn-primary" id="saveEmpBtn">${isEdit?'Update':'Add'}</button></div>
        </div>
      </div>`;
    document.getElementById('saveEmpBtn').addEventListener('click', () => this.saveEmployee(id));
  }

  async saveEmployee(id) {
    const form = document.getElementById('employeeForm');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      if (id) await db.updateEmployee(id, data); else await db.addEmployee(data);
      this.closeModal('employeeModal'); this.loadPage('employees');
      this.showNotification(id?'Employee updated':'Employee added','success');
    } catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }

  async deleteEmployee(id) {
    if (!confirm('Delete this employee and all related data?')) return;
    try { await db.deleteEmployee(id); this.loadPage('employees'); this.showNotification('Employee deleted','success'); }
    catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }

  editEmployee(id) { this.showEmployeeModal(id); }

  // ─── VIEW EMPLOYEE PROFILE ────────────────────────────────────
  async viewEmployee(id) {
    const [emp, plans, skills, tags, links, notes] = await Promise.all([
      db.getEmployee(id), db.getTrainingPlans(id), db.getSkills(id), db.getTags(id), db.getLinks('employee',id), db.getNotes('employee',id)
    ]);
    if (!emp) return;
    const responses = (await db.getSheetData('survey_responses')).filter(r=>r.employee_id===id);
    const today = new Date().toISOString().split('T')[0];
    const overdue = emp.next_review_date && emp.next_review_date < today;
    const initials = emp.name.split(' ').map(n=>n[0]).join('');

    const tagColors = {'High Performer':'#10b981','Flight Risk':'#ef4444','New Hire':'#3b82f6','Promotion Ready':'#8b5cf6'};
    const defaultTags = ['High Performer','Flight Risk','New Hire','Promotion Ready'];

    document.getElementById('modalContainer').innerHTML = `
      <div class="modal-overlay active" id="viewEmpModal">
        <div class="modal modal-lg">
          <div class="modal-header"><h3>${this.escapeHtml(emp.name)}</h3><button class="modal-close" onclick="app.closeModal('viewEmpModal')">&times;</button></div>
          <div class="modal-body">
            <div class="profile-header">
              <div class="avatar">${initials}</div>
              <div class="profile-info">
                <h3>${this.escapeHtml(emp.name)}</h3>
                <p class="text-muted">${this.escapeHtml(emp.job_title)} · ${this.escapeHtml(emp.department)}</p>
                <p class="text-small text-muted">${this.escapeHtml(emp.email)} · Started ${this.formatDate(emp.start_date)}</p>
                ${emp.next_review_date?`<p class="text-small ${overdue?'text-danger':''}">${overdue?'⚠️ Overdue: ':'Next review: '}${this.formatDate(emp.next_review_date)}</p>`:''}
              </div>
            </div>

            <div class="profile-section">
              <div class="section-header"><h4>Tags</h4></div>
              <div class="tags-area">
                ${tags.map(t=>`<span class="tag-badge" style="background:${t.tag_color}20;color:${t.tag_color};border:1px solid ${t.tag_color}40">${this.escapeHtml(t.tag_name)} <button class="tag-remove" onclick="app.removeTag(${t.id},${id})">&times;</button></span>`).join(' ')}
                <div class="tag-add-row">
                  <select id="tagSelect" class="form-input form-input-sm"><option value="">Add tag...</option>${defaultTags.map(t=>`<option value="${t}" data-color="${tagColors[t]||'#6366f1'}">${t}</option>`).join('')}<option value="__custom">Custom...</option></select>
                  <button class="btn btn-ghost btn-small" onclick="app.addTagFromSelect(${id})">+</button>
                </div>
              </div>
            </div>

            <div class="profile-section">
              <div class="section-header"><h4>Skills</h4></div>
              <div class="skills-area">
                ${skills.map(s=>`<div class="skill-item"><span class="skill-name">${this.escapeHtml(s.skill_name)}</span><span class="badge badge-${s.proficiency==='Expert'?'success':s.proficiency==='Intermediate'?'warning':'secondary'}">${s.proficiency}</span><button class="btn btn-ghost btn-small" onclick="app.removeSkill(${s.id},${id})">×</button></div>`).join('')}
                <div class="skill-add-row">
                  <input type="text" id="newSkillName" class="form-input form-input-sm" placeholder="Skill name">
                  <select id="newSkillProf" class="form-input form-input-sm"><option>Beginner</option><option>Intermediate</option><option>Expert</option></select>
                  <button class="btn btn-primary btn-small" onclick="app.addSkillFromForm(${id})">Add</button>
                </div>
              </div>
            </div>

            ${emp.qualifications?`<div class="profile-section"><h4>Qualifications</h4><p>${this.escapeHtml(emp.qualifications)}</p></div>`:''}
            ${emp.courses_completed?`<div class="profile-section"><h4>Courses</h4><p>${this.escapeHtml(emp.courses_completed)}</p></div>`:''}

            <div class="profile-section">
              <div class="section-header"><h4>Links</h4></div>
              ${links.map(l=>`<div class="link-item"><a href="${this.escapeAttr(l.url)}" target="_blank" rel="noopener">${this.escapeHtml(l.description||l.url)}</a><button class="btn btn-ghost btn-small" onclick="app.removeLink(${l.id},${id})">×</button></div>`).join('')}
              <div class="link-add-row">
                <input type="text" id="newLinkDesc" class="form-input form-input-sm" placeholder="Description">
                <input type="url" id="newLinkUrl" class="form-input form-input-sm" placeholder="https://...">
                <button class="btn btn-primary btn-small" onclick="app.addLinkFromForm('employee',${id})">Add</button>
              </div>
            </div>

            <div class="profile-section">
              <div class="section-header"><h4>Notes</h4></div>
              <div class="note-add-row mb-md">
                <textarea id="newNoteText" class="form-textarea" placeholder="Add a note..." rows="2"></textarea>
                <button class="btn btn-primary btn-small mt-sm" onclick="app.addNoteFromForm('employee',${id})">Add Note</button>
              </div>
              ${notes.map(n=>`<div class="note-item"><div class="note-meta">${this.escapeHtml(n.author)} · ${this.timeAgo(n.created_at)}<button class="btn btn-ghost btn-small" onclick="app.removeNote(${n.id},${id})">×</button></div><p>${this.escapeHtml(n.note_text)}</p></div>`).join('')}
            </div>

            <div class="grid grid-2">
              <div class="stat-card"><div class="stat-label">Survey Responses</div><div class="stat-value">${responses.length}</div></div>
              <div class="stat-card"><div class="stat-label">Training Plans</div><div class="stat-value">${plans.length}</div></div>
            </div>
            ${plans.length?`<div class="profile-section"><h4>Training Plans</h4>${plans.map(p=>`<div class="training-item"><div class="flex-between"><strong class="text-small">${this.escapeHtml(p.skill_gap)}</strong><span class="badge badge-${this.getStatusColor(p.status)}">${p.status}</span></div><div class="text-small text-muted">${this.escapeHtml(p.recommended_training)}</div></div>`).join('')}</div>`:''}
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="app.closeModal('viewEmpModal')">Close</button>
            <button class="btn btn-primary" onclick="app.closeModal('viewEmpModal');app.editEmployee(${id})">Edit</button>
          </div>
        </div>
      </div>`;
  }

  async addTagFromSelect(empId) {
    const sel = document.getElementById('tagSelect');
    let name = sel.value; let color = sel.selectedOptions[0]?.dataset?.color || '#6366f1';
    if (name === '__custom') { name = prompt('Enter custom tag name:'); if(!name) return; color = prompt('Enter hex color (e.g. #ff6600):') || '#6366f1'; }
    if (!name) return;
    try { await db.addTag({employee_id:empId, tag_name:name, tag_color:color}); this.viewEmployee(empId); }
    catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }
  async removeTag(tagId, empId) { await db.deleteTag(tagId); this.viewEmployee(empId); }
  async addSkillFromForm(empId) {
    const name = document.getElementById('newSkillName').value.trim();
    const prof = document.getElementById('newSkillProf').value;
    if (!name) return;
    await db.addSkill({employee_id:empId, skill_name:name, proficiency:prof}); this.viewEmployee(empId);
  }
  async removeSkill(skillId, empId) { await db.deleteSkill(skillId); this.viewEmployee(empId); }
  async addLinkFromForm(type, entityId) {
    const desc = document.getElementById('newLinkDesc').value.trim();
    const url = document.getElementById('newLinkUrl').value.trim();
    if (!url) return;
    await db.addLink({entity_type:type, entity_id:entityId, description:desc||url, url:url});
    this.viewEmployee(entityId);
  }
  async removeLink(linkId, entityId) { await db.deleteLink(linkId); this.viewEmployee(entityId); }
  async addNoteFromForm(type, entityId) {
    const text = document.getElementById('newNoteText').value.trim();
    if (!text) return;
    await db.addNote({entity_type:type, entity_id:entityId, note_text:text, author:'Admin'});
    this.viewEmployee(entityId);
  }
  async removeNote(noteId, entityId) { await db.deleteNote(noteId); this.viewEmployee(entityId); }

  // ─── SURVEYS ───────────────────────────────────────────────────
  async renderSurveys(container) {
    try {
      const surveys = await db.getSurveys();
      container.innerHTML = `
        <div class="action-bar"><button class="btn btn-primary" id="createSurveyBtn">+ Create Survey</button></div>
        <div class="grid grid-3">
          ${surveys.map(s => {
            const qCountP = db.getSurveyQuestions(s.id);
            const rCountP = db.getSurveyResponses(s.id);
            return `<div class="card survey-card" data-sid="${s.id}"><h3 class="mb-xs">${this.escapeHtml(s.title)}</h3><p class="text-small text-muted mb-md">${this.escapeHtml(s.description||'')}</p><div class="survey-meta mb-md"><span class="text-small">${this.formatDate(s.created_date)}</span></div><div class="survey-actions"><button class="btn btn-ghost btn-small" onclick="app.copySurveyLink(${s.id})">🔗 Share</button><button class="btn btn-primary btn-small" onclick="app.viewSurveyResults(${s.id})">📊 Results</button><button class="btn btn-ghost btn-small" onclick="app.editSurvey(${s.id})">✏️</button><button class="btn btn-ghost btn-small" onclick="app.deleteSurvey(${s.id})">🗑️</button></div></div>`;
          }).join('')}
          ${!surveys.length?'<div class="card" style="grid-column:1/-1"><div class="empty-state"><div class="empty-state-icon">📋</div><h3>No surveys yet</h3><p class="text-muted">Create your first survey</p></div></div>':''}
        </div>`;
      // Load dynamic counts
      for (const s of surveys) {
        const card = document.querySelector(`[data-sid="${s.id}"] .survey-meta`);
        if (card) {
          const [qs, rs] = await Promise.all([db.getSurveyQuestions(s.id), db.getSurveyResponses(s.id)]);
          const unique = new Set(rs.map(r=>r.employee_id)).size;
          card.innerHTML = `<span class="text-small"><strong>${qs.length}</strong> questions · <strong>${unique}</strong> responses</span><span class="text-small text-muted">${this.formatDate(s.created_date)}</span>`;
        }
      }
      document.getElementById('createSurveyBtn').addEventListener('click', () => this.showCreateSurveyModal());
    } catch(e) { container.innerHTML = `<div class="error-state"><p>${e.message}</p></div>`; }
  }

  showCreateSurveyModal() {
    let qCount = 1;
    document.getElementById('modalContainer').innerHTML = `
      <div class="modal-overlay active" id="createSurveyModal">
        <div class="modal modal-lg">
          <div class="modal-header"><h3>Create Survey</h3><button class="modal-close" onclick="app.closeModal('createSurveyModal')">&times;</button></div>
          <div class="modal-body">
            <form id="surveyForm">
              <div class="form-group"><label class="form-label">Title *</label><input type="text" class="form-input" name="title" required></div>
              <div class="form-group"><label class="form-label">Description</label><textarea class="form-textarea" name="description"></textarea></div>
              <h4 class="mt-lg mb-md">Questions</h4>
              <div id="questionsContainer">
                <div class="question-item" data-q="1">
                  <div class="form-group"><label class="form-label">Question 1</label><input type="text" class="form-input" name="q_1_text" required></div>
                  <div class="form-group"><label class="form-label">Type</label><select class="form-select" name="q_1_type"><option value="scale">Scale (1-10)</option><option value="yes-no">Yes/No</option><option value="text">Text</option></select></div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary mt-md" id="addQBtn">+ Add Question</button>
            </form>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" onclick="app.closeModal('createSurveyModal')">Cancel</button><button class="btn btn-primary" id="saveSurveyBtn">Create Survey</button></div>
        </div>
      </div>`;
    document.getElementById('addQBtn').addEventListener('click', () => {
      qCount++;
      document.getElementById('questionsContainer').insertAdjacentHTML('beforeend', `
        <div class="question-item" data-q="${qCount}">
          <div class="flex-between mb-xs"><strong>Question ${qCount}</strong><button type="button" class="btn btn-ghost btn-small" onclick="this.closest('.question-item').remove()">Remove</button></div>
          <div class="form-group"><input type="text" class="form-input" name="q_${qCount}_text" required></div>
          <div class="form-group"><select class="form-select" name="q_${qCount}_type"><option value="scale">Scale (1-10)</option><option value="yes-no">Yes/No</option><option value="text">Text</option></select></div>
        </div>`);
    });
    document.getElementById('saveSurveyBtn').addEventListener('click', () => this.saveSurvey());
  }

  async saveSurvey() {
    const form = document.getElementById('surveyForm');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const fd = new FormData(form);
    try {
      const surveyId = await db.addSurvey({ title: fd.get('title'), description: fd.get('description') });
      const items = document.querySelectorAll('.question-item');
      const questions = [];
      items.forEach((item, idx) => {
        const n = item.dataset.q;
        const text = fd.get(`q_${n}_text`);
        const type = fd.get(`q_${n}_type`);
        if (text && type) questions.push({ survey_id:surveyId, question_text:text, question_type:type, question_order:idx+1 });
      });
      if (questions.length) await db.addSurveyQuestions(questions);
      this.closeModal('createSurveyModal'); this.loadPage('surveys');
      this.showNotification(`Survey created with ${questions.length} questions`,'success');
    } catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }

  copySurveyLink(surveyId) {
    const base = window.location.href.includes('index.html') ? window.location.href.replace('index.html','survey.html') : window.location.href.replace(/\/?$/,'/survey.html');
    const url = `${base}?survey=${surveyId}`;
    navigator.clipboard.writeText(url).then(() => this.showNotification('Survey link copied!','success')).catch(() => alert('Share this link:\n\n'+url));
  }

  async viewSurveyResults(surveyId) {
    const [survey, questions, responses] = await Promise.all([db.getSurvey(surveyId), db.getSurveyQuestions(surveyId), db.getSurveyResponses(surveyId)]);
    if (!survey) return;
    const participants = new Set(responses.map(r=>r.employee_id)).size;

    document.getElementById('modalContainer').innerHTML = `
      <div class="modal-overlay active" id="surveyResultsModal">
        <div class="modal modal-lg">
          <div class="modal-header"><h3>${this.escapeHtml(survey.title)} — Results</h3><button class="modal-close" onclick="app.closeModal('surveyResultsModal')">&times;</button></div>
          <div class="modal-body">
            <div class="grid grid-3 mb-lg">
              <div class="stat-card"><div class="stat-label">Questions</div><div class="stat-value">${questions.length}</div></div>
              <div class="stat-card"><div class="stat-label">Responses</div><div class="stat-value">${responses.length}</div></div>
              <div class="stat-card"><div class="stat-label">Participants</div><div class="stat-value">${participants}</div></div>
            </div>
            ${questions.map((q, idx) => {
              const qr = responses.filter(r=>r.question_id===q.id);
              if (q.question_type === 'scale') {
                const vals = qr.map(r=>parseInt(r.response_value)).filter(v=>!isNaN(v));
                const avg = vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1) : 0;
                return `<div class="card mb-md"><h4 class="mb-sm">Q${idx+1}: ${this.escapeHtml(q.question_text)}</h4><div class="flex-between mb-sm"><span class="badge badge-primary">Scale</span><strong>Avg: ${avg}/10</strong></div>${qr.map(r=>`<div class="response-row"><span>${this.escapeHtml(r.employee_name)}</span><span class="font-mono"><strong>${r.response_value}</strong>/10</span></div>`).join('')}</div>`;
              } else if (q.question_type === 'yes-no') {
                const yes = qr.filter(r=>r.response_value.toLowerCase()==='yes').length;
                return `<div class="card mb-md"><h4 class="mb-sm">Q${idx+1}: ${this.escapeHtml(q.question_text)}</h4><span class="badge badge-primary mb-sm">Yes/No</span><div class="grid grid-2"><div class="stat-card"><div class="stat-label">Yes</div><div class="stat-value">${yes}</div></div><div class="stat-card"><div class="stat-label">No</div><div class="stat-value">${qr.length-yes}</div></div></div></div>`;
              } else {
                return `<div class="card mb-md"><h4 class="mb-sm">Q${idx+1}: ${this.escapeHtml(q.question_text)}</h4><span class="badge badge-primary mb-sm">Text</span>${qr.map(r=>`<div class="text-response"><strong class="text-small">${this.escapeHtml(r.employee_name)}</strong><p>${this.escapeHtml(r.response_value)}</p></div>`).join('')}</div>`;
              }
            }).join('')}
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" onclick="app.closeModal('surveyResultsModal')">Close</button></div>
        </div>
      </div>`;
  }

  async editSurvey(surveyId) {
    const [survey, questions] = await Promise.all([db.getSurvey(surveyId), db.getSurveyQuestions(surveyId)]);
    if (!survey) return;
    let newQC = 9999;
    document.getElementById('modalContainer').innerHTML = `
      <div class="modal-overlay active" id="editSurveyModal">
        <div class="modal modal-lg">
          <div class="modal-header"><h3>Edit Survey</h3><button class="modal-close" onclick="app.closeModal('editSurveyModal')">&times;</button></div>
          <div class="modal-body">
            <form id="editSurveyForm">
              <div class="form-group"><label class="form-label">Title *</label><input type="text" class="form-input" name="title" value="${this.escapeAttr(survey.title)}" required></div>
              <div class="form-group"><label class="form-label">Description</label><textarea class="form-textarea" name="description">${this.escapeHtml(survey.description||'')}</textarea></div>
              <h4 class="mt-lg mb-md">Questions</h4>
              <div id="editQC">${questions.map((q,i)=>`
                <div class="question-item" data-q="${q.id}" data-qid="${q.id}">
                  <div class="flex-between mb-xs"><strong>Q${i+1}</strong>${questions.length>1?`<button type="button" class="btn btn-ghost btn-small" onclick="this.closest('.question-item').remove()">Remove</button>`:''}</div>
                  <div class="form-group"><input type="text" class="form-input" name="q_${q.id}_text" value="${this.escapeAttr(q.question_text)}" required></div>
                  <div class="form-group"><select class="form-select" name="q_${q.id}_type"><option value="scale" ${q.question_type==='scale'?'selected':''}>Scale</option><option value="yes-no" ${q.question_type==='yes-no'?'selected':''}>Yes/No</option><option value="text" ${q.question_type==='text'?'selected':''}>Text</option></select></div>
                </div>`).join('')}</div>
              <button type="button" class="btn btn-secondary mt-md" id="addEditQBtn">+ Add Question</button>
            </form>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" onclick="app.closeModal('editSurveyModal')">Cancel</button><button class="btn btn-primary" id="updateSurveyBtn">Update</button></div>
        </div>
      </div>`;
    document.getElementById('addEditQBtn').addEventListener('click', () => {
      newQC++;
      document.getElementById('editQC').insertAdjacentHTML('beforeend', `<div class="question-item" data-q="${newQC}" data-new="true"><div class="flex-between mb-xs"><strong>New Question</strong><button type="button" class="btn btn-ghost btn-small" onclick="this.closest('.question-item').remove()">Remove</button></div><div class="form-group"><input type="text" class="form-input" name="q_${newQC}_text" required></div><div class="form-group"><select class="form-select" name="q_${newQC}_type"><option value="scale">Scale</option><option value="yes-no">Yes/No</option><option value="text">Text</option></select></div></div>`);
    });
    document.getElementById('updateSurveyBtn').addEventListener('click', () => this.updateSurvey(surveyId, questions));
  }

  async updateSurvey(surveyId, existingQs) {
    const fd = new FormData(document.getElementById('editSurveyForm'));
    try {
      await db.updateSurvey(surveyId, { title:fd.get('title'), description:fd.get('description') });
      const existingIds = new Set(existingQs.map(q=>q.id));
      const currentIds = new Set();
      const items = document.querySelectorAll('#editQC .question-item');
      for (let i=0; i<items.length; i++) {
        const item = items[i]; const n=item.dataset.q; const qid=item.dataset.qid; const isNew=item.dataset.new==='true';
        const qData = { question_text:fd.get(`q_${n}_text`), question_type:fd.get(`q_${n}_type`), question_order:i+1 };
        if (isNew || !qid) { await db.addSurveyQuestion({survey_id:surveyId,...qData}); }
        else { await db.updateSurveyQuestion(parseInt(qid), qData); currentIds.add(parseInt(qid)); }
      }
      for (const id of existingIds) { if (!currentIds.has(id)) await db.deleteSurveyQuestion(id); }
      this.closeModal('editSurveyModal'); this.loadPage('surveys');
      this.showNotification('Survey updated','success');
    } catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }

  async deleteSurvey(surveyId) {
    if (!confirm('Delete this survey and all responses?')) return;
    try { await db.deleteSurvey(surveyId); this.loadPage('surveys'); this.showNotification('Survey deleted','success'); }
    catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }

  // ─── TRAINING PLANS ────────────────────────────────────────────
  async renderTraining(container) {
    try {
      const plans = await db.getTrainingPlans();
      container.innerHTML = `
        <div class="action-bar"><button class="btn btn-primary" id="addTrainingBtn">+ Add Training Plan</button></div>
        <div class="card">
          ${plans.length ? `<div class="table-wrapper"><table class="table"><thead><tr><th>Employee</th><th class="hide-mobile">Skill Gap</th><th class="hide-tablet">Training</th><th>Status</th><th class="hide-mobile">Review</th><th>Actions</th></tr></thead><tbody>
            ${plans.map(p=>`<tr><td><strong>${this.escapeHtml(p.employee_name)}</strong></td><td class="hide-mobile">${this.escapeHtml(p.skill_gap)}</td><td class="hide-tablet text-small">${this.escapeHtml(p.recommended_training)}</td><td><span class="badge badge-${this.getStatusColor(p.status)}">${p.status}</span></td><td class="hide-mobile text-small">${p.next_review_date?this.formatDate(p.next_review_date):'-'}</td><td><div class="action-btns"><button class="btn btn-ghost btn-small" onclick="app.editTrainingPlan(${p.id})">✏️</button><button class="btn btn-ghost btn-small" onclick="app.deleteTrainingPlan(${p.id})">🗑️</button></div></td></tr>`).join('')}
          </tbody></table></div>` : `<div class="empty-state"><div class="empty-state-icon">📚</div><h3>No training plans</h3><p class="text-muted">Create training plans for employees</p></div>`}
        </div>`;
      document.getElementById('addTrainingBtn').addEventListener('click', () => this.showTrainingPlanModal());
    } catch(e) { container.innerHTML = `<div class="error-state"><p>${e.message}</p></div>`; }
  }

  async showTrainingPlanModal(planId=null) {
    const plan = planId ? (await db.getTrainingPlans()).find(p=>p.id===planId) : null;
    const employees = await db.getEmployees();
    const isEdit = !!plan;
    document.getElementById('modalContainer').innerHTML = `
      <div class="modal-overlay active" id="trainingModal">
        <div class="modal">
          <div class="modal-header"><h3>${isEdit?'Edit':'Add'} Training Plan</h3><button class="modal-close" onclick="app.closeModal('trainingModal')">&times;</button></div>
          <div class="modal-body">
            <form id="trainingForm">
              <div class="form-group"><label class="form-label">Employee *</label><select class="form-select" name="employee_id" required ${isEdit?'disabled':''}><option value="">Select...</option>${employees.map(e=>`<option value="${e.id}" ${plan?.employee_id===e.id?'selected':''}>${this.escapeHtml(e.name)} - ${this.escapeHtml(e.job_title)}</option>`).join('')}</select></div>
              <div class="form-group"><label class="form-label">Skill Gap *</label><input type="text" class="form-input" name="skill_gap" value="${plan?.skill_gap||''}" required></div>
              <div class="form-group"><label class="form-label">Recommended Training *</label><textarea class="form-textarea" name="recommended_training" required>${plan?.recommended_training||''}</textarea></div>
              <div class="form-row"><div class="form-group"><label class="form-label">Status *</label><select class="form-select" name="status" required><option value="not started" ${plan?.status==='not started'?'selected':''}>Not Started</option><option value="in progress" ${plan?.status==='in progress'?'selected':''}>In Progress</option><option value="complete" ${plan?.status==='complete'?'selected':''}>Complete</option></select></div><div class="form-group"><label class="form-label">Next Review</label><input type="date" class="form-input" name="next_review_date" value="${plan?.next_review_date||''}"></div></div>
            </form>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" onclick="app.closeModal('trainingModal')">Cancel</button><button class="btn btn-primary" id="saveTrainingBtn">${isEdit?'Update':'Add'}</button></div>
        </div>
      </div>`;
    document.getElementById('saveTrainingBtn').addEventListener('click', () => this.saveTrainingPlan(planId));
  }

  async saveTrainingPlan(planId) {
    const form = document.getElementById('trainingForm');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      if (planId) { await db.updateTrainingPlan(planId, data); }
      else { await db.addTrainingPlan(data); }
      this.closeModal('trainingModal'); this.loadPage('training');
      this.showNotification(planId?'Training plan updated':'Training plan added','success');
    } catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }

  editTrainingPlan(id) { this.showTrainingPlanModal(id); }

  async deleteTrainingPlan(id) {
    if (!confirm('Delete this training plan?')) return;
    try { await db.deleteTrainingPlan(id); this.loadPage('training'); this.showNotification('Deleted','success'); }
    catch(e) { this.showNotification('Error: '+e.message,'danger'); }
  }

  // ─── EXPORT ────────────────────────────────────────────────────
  async exportData() {
    try {
      this.showNotification('Preparing export...','info');
      const [employees, surveys, plans, tags, skills] = await Promise.all([
        db.getEmployees(), db.getSurveys(), db.getTrainingPlans(), db.getAllTags(), db.getSheetData('employee_skills')
      ]);
      let csv = 'Name,Email,Job Title,Department,Start Date,Tags,Skills,Training Plans\n';
      const tagMap = {}; tags.forEach(t => { if(!tagMap[t.employee_id]) tagMap[t.employee_id]=[]; tagMap[t.employee_id].push(t.tag_name); });
      const skillMap = {}; skills.forEach(s => { if(!skillMap[s.employee_id]) skillMap[s.employee_id]=[]; skillMap[s.employee_id].push(`${s.skill_name} (${s.proficiency})`); });
      const planMap = {}; plans.forEach(p => { if(!planMap[p.employee_id]) planMap[p.employee_id]=[]; planMap[p.employee_id].push(`${p.skill_gap} [${p.status}]`); });
      employees.forEach(e => {
        csv += `"${e.name}","${e.email}","${e.job_title}","${e.department}","${e.start_date}","${(tagMap[e.id]||[]).join('; ')}","${(skillMap[e.id]||[]).join('; ')}","${(planMap[e.id]||[]).join('; ')}"\n`;
      });
      const blob = new Blob([csv], { type:'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `insighthub-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      this.showNotification('Export downloaded','success');
    } catch(e) { this.showNotification('Export failed: '+e.message,'danger'); }
  }

  // ─── UTILITIES ─────────────────────────────────────────────────
  closeModal(id) { document.getElementById(id)?.remove(); }

  showNotification(message, type='success') {
    const n = document.createElement('div');
    n.className = `notification n-${type}`;
    n.textContent = message;
    document.body.appendChild(n);
    requestAnimationFrame(() => n.classList.add('show'));
    setTimeout(() => { n.classList.remove('show'); setTimeout(() => n.remove(), 300); }, 3000);
  }

  escapeHtml(text) {
    if (!text) return '';
    const d = document.createElement('div'); d.textContent = String(text); return d.innerHTML;
  }

  escapeAttr(text) {
    if (!text) return '';
    return String(text).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  formatDate(ds) {
    if (!ds) return '-';
    try { return new Date(ds).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); }
    catch { return ds; }
  }

  timeAgo(ds) {
    if (!ds) return '';
    const diff = Date.now() - new Date(ds).getTime();
    const mins = Math.floor(diff/60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins/60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs/24);
    if (days < 7) return `${days}d ago`;
    return this.formatDate(ds);
  }

  getStatusColor(status) {
    return {'not started':'secondary','in progress':'warning','complete':'success'}[status] || 'secondary';
  }
}

// Init
let app;
document.addEventListener('DOMContentLoaded', () => { app = new InsightHubApp(); app.init(); });
