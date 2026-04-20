const App = {
    user: null,
    
    async init() {
        this.bindLoginEvents();
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());
        window.addEventListener('hashchange', () => this.route());
        
        try {
            const res = await API.auth.me();
            if (res.authenticated) {
                this.user = res.user;
                this.showApp();
            } else {
                this.showLogin();
            }
        } catch (err) {
            this.showLogin();
        }
    },

    bindLoginEvents() {
        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const u = document.getElementById('username').value;
            const p = document.getElementById('password').value;
            const errDiv = document.getElementById('login-error');
            
            try {
                const res = await API.auth.login(u, p);
                if (res.success) {
                    errDiv.classList.add('hidden');
                    const meRes = await API.auth.me();
                    this.user = meRes.user;
                    this.showApp();
                }
            } catch (err) {
                errDiv.textContent = err.message || 'Login failed';
                errDiv.classList.remove('hidden');
            }
        });
    },

    async logout() {
        await API.auth.logout();
        this.user = null;
        this.showLogin();
    },

    showLogin() {
        document.getElementById('app').classList.add('hidden');
        document.getElementById('login-view').classList.remove('hidden');
    },

    showApp() {
        document.getElementById('login-view').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
        
        document.getElementById('user-fullname').textContent = this.user.full_name;
        document.getElementById('user-role').textContent = this.user.role.toUpperCase();
        
        this.renderNav();
        
        if (!window.location.hash) {
            window.location.hash = '#dashboard';
        } else {
            this.route();
        }
    },

    renderNav() {
        const nav = document.getElementById('nav-menu');
        const links = [
            { hash: '#dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
            { hash: '#courses', icon: 'fa-book', label: 'Courses' }
        ];
        
        if (this.user.role === 'admin') {
            links.push({ hash: '#students', icon: 'fa-users', label: 'Students' });
        }
        
        nav.innerHTML = links.map(l => `
            <a href="${l.hash}" class="nav-link">
                <i class="fa-solid ${l.icon}" style="width:20px;text-align:center;"></i> 
                ${l.label}
            </a>
        `).join('');
    },

    async route() {
        if (!this.user) return;
        const hash = window.location.hash || '#dashboard';
        const container = document.getElementById('view-container');
        document.getElementById('page-title').textContent = hash.replace('#', '').charAt(0).toUpperCase() + hash.slice(2);
        
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === hash);
        });

        if (hash === '#dashboard') {
            await this.renderDashboard(container);
        } else if (hash === '#courses') {
            await this.renderCourses(container);
        } else if (hash === '#students' && this.user.role === 'admin') {
            await this.renderStudents(container);
        } else if (hash.startsWith('#course-')) {
            const courseId = hash.split('-')[1];
            await this.renderCourseDetail(container, courseId);
        } else {
            container.innerHTML = '<p>Page not found or unauthorized.</p>';
        }
    },

    async renderDashboard(container) {
        container.innerHTML = `<p>Loading dashboard...</p>`;
        try {
            const stats = await API.dashboard.getSummary();
            let html = '<div class="dashboard-grid">';
            
            if (this.user.role === 'admin') {
                html += `
                    <div class="glass-panel stat-card">
                        <p>Total Students</p>
                        <h3>${stats.totalStudents}</h3>
                    </div>
                    <div class="glass-panel stat-card">
                        <p>Active Courses</p>
                        <h3>${stats.totalCourses}</h3>
                    </div>
                `;
            } else {
                html += `
                    <div class="glass-panel stat-card">
                        <p>My Courses</p>
                        <h3>${stats.myCourses}</h3>
                    </div>
                    <div class="glass-panel stat-card">
                        <p>My Students</p>
                        <h3>${stats.myStudents}</h3>
                    </div>
                `;
            }
            html += '</div>';
            container.innerHTML = html;
        } catch (err) {
            container.innerHTML = `<p style="color:red">Failed to load dashboard.</p>`;
        }
    },

    async renderStudents(container) {
        container.innerHTML = `<p>Loading students...</p>`;
        try {
            const students = await API.students.getAll();
            let html = `
                <div class="glass-panel">
                    <div style="display:flex; justify-content:space-between; margin-bottom: 1rem;">
                        <h3>Student Directory</h3>
                        <button class="btn btn-primary" onclick="alert('Feature to add student')">+ Add Student</button>
                    </div>
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>DOB</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${students.map(s => `
                                    <tr>
                                        <td>${s.student_id_number}</td>
                                        <td>${s.last_name}, ${s.first_name}</td>
                                        <td>${s.dob || 'N/A'}</td>
                                        <td><span class="badge ${s.status === 'active' ? 'present' : 'absent'}">${s.status}</span></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
            container.innerHTML = html;
        } catch (err) {
            container.innerHTML = `<p style="color:red">Failed to load students.</p>`;
        }
    },

    async renderCourses(container) {
         container.innerHTML = `<p>Loading courses...</p>`;
         try {
             const courses = await API.courses.getAll();
             let html = `
                <div class="dashboard-grid">
                    ${courses.map(c => `
                        <div class="glass-panel" style="display:flex;flex-direction:column;gap:1rem;">
                            <h4>${c.course_name}</h4>
                            <p style="font-size:0.9rem">Year: ${c.academic_year}</p>
                            ${this.user.role === 'admin' ? `<p style="font-size:0.9rem">Teacher: ${c.teacher_name}</p>` : ''}
                            <div style="margin-top:auto;">
                                <button class="btn btn-primary" style="width:100%" onclick="App.viewCourse(${c.id}, '${c.course_name}')">Manage</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
             `;
             container.innerHTML = html;
         } catch (err) {
             container.innerHTML = `<p style="color:red">Failed to load courses.</p>`;
         }
    },

    viewCourse(courseId, courseName) {
        window.location.hash = '#course-' + courseId;
    },

    async renderCourseDetail(container, courseId) {
        document.getElementById('page-title').textContent = `Course Roster`;
        container.innerHTML = `<p>Loading course data...</p>`;
        
        try {
            const students = await API.fetch(`students.php?course_id=${courseId}`);
            this.currentCourseId = courseId;
            this.currentCourseStudents = students;
            
            let html = `
                <div class="glass-panel mb-2" style="display:flex; justify-content:space-between; align-items:center;">
                    <h3>Class Roster</h3>
                    <div style="display:flex; gap: 1rem;">
                        <input type="date" id="attendance-date" class="input-glass" value="${new Date().toISOString().split('T')[0]}" style="width:auto; padding: 0.5rem;">
                        <button class="btn btn-primary" onclick="App.openAttendanceModal()">Take Attendance</button>
                    </div>
                </div>
                <div class="glass-panel table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${students.map(s => `
                                <tr>
                                    <td>${s.last_name}, ${s.first_name}</td>
                                    <td>
                                        <button class="btn" style="padding:0.25rem 0.5rem; font-size:0.8rem; background: rgba(255,255,255,0.1); color: var(--text-primary);" onclick="App.openGradeModal(${s.enrollment_id})"><i class="fa-solid fa-plus" style="margin-right: 5px;"></i> Grade</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
        } catch (err) {
            container.innerHTML = `<p style="color:red">Failed to load course details.</p>`;
        }
    },

    openAttendanceModal() {
        if (!this.currentCourseStudents || this.currentCourseStudents.length === 0) {
            alert('No students enrolled in this course.');
            return;
        }
        const date = document.getElementById('attendance-date').value;
        const container = document.getElementById('attendance-form-container');
        let html = `
            <p class="mb-2" style="color: var(--text-secondary);">Date: <strong>${date}</strong></p>
            <table style="width:100%; border-collapse:collapse;">
                <tbody>
                    ${this.currentCourseStudents.map(s => `
                        <tr style="border-bottom:1px solid var(--glass-border);">
                            <td style="padding: 0.5rem 0;">${s.last_name}, ${s.first_name}</td>
                            <td style="padding: 0.5rem 0;">
                                <select class="input-glass att-status" data-eid="${s.enrollment_id}" style="padding:0.25rem 0.5rem; width:120px; font-size: 0.9rem;">
                                    <option value="Present">Present</option>
                                    <option value="Absent">Absent</option>
                                    <option value="Late">Late</option>
                                </select>
                            </td>
                            <td style="padding: 0.5rem 0;">
                                <input type="text" class="input-glass att-remarks" data-eid="${s.enrollment_id}" placeholder="Remarks..." style="padding:0.25rem 0.5rem; font-size: 0.9rem;">
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = html;
        document.getElementById('attendance-modal').classList.remove('hidden');
    },

    async saveAttendance() {
        const date = document.getElementById('attendance-date').value;
        const records = [];
        document.querySelectorAll('.att-status').forEach(select => {
            const eid = select.getAttribute('data-eid');
            const status = select.value;
            const remarks = document.querySelector(`.att-remarks[data-eid="${eid}"]`).value;
            records.push({ enrollment_id: eid, date, status, remarks });
        });

        try {
            await API.attendance.saveBatch(records);
            document.getElementById('attendance-modal').classList.add('hidden');
            alert('Attendance saved successfully!');
        } catch(err) {
            alert('Error saving attendance');
        }
    },

    openGradeModal(enrollmentId) {
        document.getElementById('grade-enrollment-id').value = enrollmentId;
        document.getElementById('grade-assessment').value = '';
        document.getElementById('grade-score').value = '';
        document.getElementById('grade-modal').classList.remove('hidden');
    },

    async saveGrade() {
        const eid = document.getElementById('grade-enrollment-id').value;
        const assessmentName = document.getElementById('grade-assessment').value;
        const score = document.getElementById('grade-score').value;
        const maxScore = document.getElementById('grade-max').value;
        const date = new Date().toISOString().split('T')[0];

        try {
            await API.grades.save({
                enrollment_id: eid,
                assessment_name: assessmentName,
                score: score,
                max_score: maxScore,
                recorded_date: date
            });
            document.getElementById('grade-modal').classList.add('hidden');
            alert('Grade saved successfully!');
        } catch(err) {
            alert('Error saving grade');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
