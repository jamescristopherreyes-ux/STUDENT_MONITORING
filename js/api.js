const API = {
    async fetch(url, options = {}) {
        const defaultOptions = {
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        };
        const finalOptions = { ...defaultOptions, ...options };
        if (options.body && typeof options.body !== 'string') {
            finalOptions.body = JSON.stringify(options.body);
        }

        try {
            const res = await fetch(`api/${url}`, finalOptions);
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'API Error');
            }
            return data;
        } catch (err) {
            console.error('API call failed:', err);
            throw err;
        }
    },
    
    auth: {
        login: (username, password) => API.fetch('auth.php?action=login', { method: 'POST', body: { username, password } }),
        logout: () => API.fetch('auth.php?action=logout'),
        me: () => API.fetch('auth.php?action=me')
    },
    
    dashboard: {
        getSummary: () => API.fetch('dashboard.php')
    },

    students: {
        getAll: () => API.fetch('students.php'),
        create: (data) => API.fetch('students.php', { method: 'POST', body: data })
    },

    courses: {
        getAll: () => API.fetch('courses.php')
    },

    attendance: {
        getForCourse: (courseId, date) => API.fetch(`attendance.php?course_id=${courseId}&date=${date}`),
        saveBatch: (records) => API.fetch('attendance.php', { method: 'POST', body: { records } })
    },

    grades: {
        getForCourse: (courseId) => API.fetch(`grades.php?course_id=${courseId}`),
        save: (data) => API.fetch('grades.php', { method: 'POST', body: data })
    }
};
