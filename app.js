// ==========================================
// 1. INITIAL DATA STATES & STORAGE
// ==========================================
let studentSubjects = [
    { id: 'sub-1', name: 'Data Structures & Algorithms' },
    { id: 'sub-2', name: 'Web Application Architecture' }
];

let studentGoals = [
    { id: 'goal-1', text: 'Revise DSA lecture arrays logs', duration: 25, timeLeft: 25 * 60, isRunning: false, completed: false, intervalId: null }
];

let studentTasks = [
    { id: 'task-1', text: 'Submit AI assignment logs', priority: 'High', completed: false }
];

let waterGlasses = 0;
const targetWaterGlasses = 8;

let studentHabits = [
    { id: 'habit-1', text: 'Morning Meditation (10 mins)', completed: false },
    { id: 'habit-2', text: 'Read 15 pages of textbook', completed: false }
];

let studentAssignments = [
    {
        id: 'assign-1',
        title: 'Binary Tree Implementation',
        subject: 'Data Structures & Algorithms',
        dueDate: '2026-07-25',
        weightage: 15,
        status: 'Started',
        description: 'Implement AVL and Red-Black tree insertion routines.'
    }
];

// Attendance Calendar State
let attendanceLogs = {}; // Key: "YYYY-MM-DD", Value: { subjectId: "present" | "absent" }
let calendarDate = new Date(); // Current viewing date

let activityHistory = [];

// ==========================================
// 2. NAVIGATION & TAB SWITCHING ENGINE
// ==========================================
const dashboardNav = document.getElementById('nav-dashboard');
const studentsNav = document.getElementById('nav-students');
const historyNav = document.getElementById('nav-history');
const analyseNav = document.getElementById('nav-analyse'); // 👈 Added Analyse Nav

const dashboardView = document.getElementById('dashboard-view');
const studentsView = document.getElementById('students-view');
const historyView = document.getElementById('history-view');
const analyseView = document.getElementById('analyse-view'); // 👈 Added Analyse View

if (dashboardNav && dashboardView) {
    dashboardNav.addEventListener('click', (e) => { 
        e.preventDefault(); 
        switchTab(dashboardNav, dashboardView); 
    });
}

if (studentsNav && studentsView) {
    studentsNav.addEventListener('click', (e) => { 
        e.preventDefault(); 
        switchTab(studentsNav, studentsView); 
    });
}

if (historyNav && historyView) {
    historyNav.addEventListener('click', (e) => { 
        e.preventDefault(); 
        switchTab(historyNav, historyView); 
    });
}

if (analyseNav && analyseView) {
    analyseNav.addEventListener('click', (e) => { 
        e.preventDefault(); 
        switchTab(analyseNav, analyseView); 
    });
}

function switchTab(activeNavButton, activeViewElement) {
    document.querySelectorAll('.nav-links .nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.main-content .view-section').forEach(view => view.classList.add('hidden'));
    
    activeNavButton.classList.add('active');
    activeViewElement.classList.remove('hidden');
    
    if (activeViewElement === dashboardView || activeViewElement === analyseView) {
        renderAttendanceCalendar();
        renderAttendanceAnalytics();
        renderDynamicSubjectInterface();
    } else if (activeViewElement === studentsView) {
        renderDynamicSubjectInterface();
        renderDynamicGoalsInterface();
        renderDynamicTasksInterface();
        renderWaterTracker();
        renderDynamicHabitsInterface();
        renderAssignmentsInterface();
    } else if (activeViewElement === historyView) {
        renderHistoryInterface();
    }
}
// ==========================================
// 3. DYNAMIC SUBJECTS ENGINE
// ==========================================
function renderDynamicSubjectInterface() {
    const listContainer = document.getElementById('dynamic-subject-list');
    const calcContainer = document.getElementById('dynamic-cgpa-inputs-container');
    const countDisplay = document.getElementById('subject-count-display');

    if (listContainer) listContainer.innerHTML = '';
    if (calcContainer) calcContainer.innerHTML = '';
    if (countDisplay) countDisplay.innerText = `${studentSubjects.length} Active`;

    studentSubjects.forEach(subject => {
        if (listContainer) {
            const li = document.createElement('li');
            li.innerHTML = `<span>📘 ${subject.name}</span><button class="delete-btn" onclick="removeCustomSubject('${subject.id}')">Remove</button>`;
            listContainer.appendChild(li);
        }

        if (calcContainer) {
            const row = document.createElement('div');
            row.className = 'cgpa-row';
            row.innerHTML = `<label>${subject.name}:</label><input type="number" class="subject-grade" min="0" max="100" value="80">`;
            calcContainer.appendChild(row);
        }
    });

    populateAssignmentSubjectDropdown();
}


window.removeCustomSubject = function(id) {
    studentSubjects = studentSubjects.filter(sub => sub.id !== id);
    renderDynamicSubjectInterface();
    renderAttendanceCalendar();
};

// ==========================================
// 4. ATTENDANCE CALENDAR & ANALYTICS ENGINE (ANALYSE TAB)
// ==========================================
function renderAttendanceCalendar() {
    const grid = document.getElementById('calendar-grid');
    const monthYearText = document.getElementById('calendar-month-year');
    if (!grid || !monthYearText) return;

    grid.innerHTML = '';

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthYearText.innerText = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Day headers
    const daysHeader = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    daysHeader.forEach(d => {
        const h = document.createElement('div');
        h.className = 'calendar-day-header';
        h.innerText = d;
        grid.appendChild(h);
    });

    // Blank cells for alignment
    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement('div');
        blank.className = 'calendar-day empty';
        grid.appendChild(blank);
    }

    // Days rendering
    const todayStr = new Date().toISOString().split('T')[0];

    for (let day = 1; day <= totalDays; day++) {
        const cellDate = new Date(year, month, day);
        const dateStr = cellDate.toISOString().split('T')[0];

        const dayCell = document.createElement('div');
        dayCell.className = `calendar-day ${dateStr === todayStr ? 'today' : ''}`;
        
        dayCell.innerHTML = `<span class="day-number">${day}</span>`;

        // Render attendance controls per subject for this date
        const subjectWrapper = document.createElement('div');
        subjectWrapper.className = 'calendar-subject-logs';

        studentSubjects.forEach(sub => {
            const subRow = document.createElement('div');
            subRow.className = 'calendar-sub-item';

            const status = (attendanceLogs[dateStr] && attendanceLogs[dateStr][sub.id]) || 'none';

            subRow.innerHTML = `
                <span class="sub-name" title="${sub.name}">${sub.name}</span>
                <div class="attendance-btn-group">
                    <button class="att-btn p-btn ${status === 'present' ? 'active' : ''}" onclick="markAttendance('${dateStr}', '${sub.id}', 'present')">P</button>
                    <button class="att-btn a-btn ${status === 'absent' ? 'active' : ''}" onclick="markAttendance('${dateStr}', '${sub.id}', 'absent')">A</button>
                </div>
            `;
            subjectWrapper.appendChild(subRow);
        });

        dayCell.appendChild(subjectWrapper);
        grid.appendChild(dayCell);
    }
}

window.markAttendance = function(dateStr, subjectId, status) {
    if (!attendanceLogs[dateStr]) attendanceLogs[dateStr] = {};

    // Toggle off if clicked again
    if (attendanceLogs[dateStr][subjectId] === status) {
        delete attendanceLogs[dateStr][subjectId];
    } else {
        attendanceLogs[dateStr][subjectId] = status;
    }

    renderAttendanceCalendar();
    renderAttendanceAnalytics();
};

const prevMonthBtn = document.getElementById('prev-month-btn');
if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderAttendanceCalendar();
    });
}

const nextMonthBtn = document.getElementById('next-month-btn');
if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderAttendanceCalendar();
    });
}

function renderAttendanceAnalytics() {
    const summaryContainer = document.getElementById('attendance-summary-list');
    const overallScoreEl = document.getElementById('overall-attendance-score');

    if (!summaryContainer) return;
    summaryContainer.innerHTML = '';

    let totalPresentOverall = 0;
    let totalClassesOverall = 0;

    studentSubjects.forEach(sub => {
        let presentCount = 0;
        let absentCount = 0;

        Object.keys(attendanceLogs).forEach(date => {
            if (attendanceLogs[date][sub.id] === 'present') presentCount++;
            if (attendanceLogs[date][sub.id] === 'absent') absentCount++;
        });

        const totalSubjectClasses = presentCount + absentCount;
        const percentage = totalSubjectClasses > 0 ? ((presentCount / totalSubjectClasses) * 100).toFixed(1) : 0;

        totalPresentOverall += presentCount;
        totalClassesOverall += totalSubjectClasses;

        const row = document.createElement('div');
        row.className = 'analytics-row';
        row.innerHTML = `
            <div>
                <strong>${sub.name}</strong>
                <p class="stat-label">Attended ${presentCount} / ${totalSubjectClasses} Classes</p>
            </div>
            <div class="percentage-badge ${percentage < 75 ? 'low' : 'good'}">${percentage}%</div>
        `;
        summaryContainer.appendChild(row);
    });

    const overallPct = totalClassesOverall > 0 ? ((totalPresentOverall / totalClassesOverall) * 100).toFixed(1) : '0.0';
    if (overallScoreEl) overallScoreEl.innerText = `${overallPct}%`;
}

// ==========================================
// 5. CGPA COMPUTATION ENGINE (IN ANALYSE TAB)
// ==========================================
const calculateCgpaBtn = document.getElementById('calculateCgpaBtn');
if (calculateCgpaBtn) {
    calculateCgpaBtn.addEventListener('click', () => {
        const gradeInputs = document.querySelectorAll('.subject-grade');
        let totalScorePoints = 0, validItemCounter = 0;
        
        gradeInputs.forEach(input => {
            const value = parseFloat(input.value);
            if (!isNaN(value) && value >= 0 && value <= 100) { 
                totalScorePoints += value; 
                validItemCounter++; 
            }
        });

        const outputEl = document.getElementById('cgpa-output');

        if (validItemCounter === 0) { 
            if (outputEl) outputEl.innerText = '0.0'; 
            return; 
        }

        let derivedCgpaIndex = ((totalScorePoints / validItemCounter) / 9.5).toFixed(1);
        derivedCgpaIndex = Math.max(0, Math.min(10.0, derivedCgpaIndex));
        
        if (outputEl) outputEl.innerText = derivedCgpaIndex;

        activityHistory.unshift({
            type: '🧮 CGPA Calculation',
            details: `Evaluated ${validItemCounter} subject metrics`,
            result: `${derivedCgpaIndex} CGPA`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
    });
}

// ==========================================
// 6. GOALS & TIMER MODULE
// ==========================================
function renderDynamicGoalsInterface() {
    const goalsContainer = document.getElementById('dynamic-goals-container');
    if (!goalsContainer) return;

    goalsContainer.innerHTML = '';

    studentGoals.forEach(goal => {
        const item = document.createElement('div');
        item.className = `goal-timer-item ${goal.completed ? 'completed' : ''}`;
        const mins = Math.floor(goal.timeLeft / 60).toString().padStart(2, '0');
        const secs = (goal.timeLeft % 60).toString().padStart(2, '0');

        item.innerHTML = `
            <div class="goal-top-row">
                <div style="display: flex; gap: 10px; align-items: flex-start;">
                    <input type="checkbox" id="check-${goal.id}" ${goal.completed ? 'checked' : ''} onclick="toggleGoalCheckStatus('${goal.id}')">
                    <label for="check-${goal.id}">${goal.text}</label>
                </div>
                <button class="delete-btn" style="padding: 2px 6px; font-size: 0.7rem;" onclick="removeTargetGoal('${goal.id}')">✕</button>
            </div>
            <div class="timer-action-group">
                <span class="timer-digits">${mins}:${secs}</span>
                <div>
                    <button class="timer-control-btn" ${goal.completed ? 'disabled' : ''} onclick="toggleTimerRunningState('${goal.id}')">
                        ${goal.isRunning ? '⏸ Pause' : '▶ Start'}
                    </button>
                </div>
            </div>
        `;
        goalsContainer.appendChild(item);
    });
}

const addGoalBtn = document.getElementById('add-goal-btn');
if (addGoalBtn) {
    addGoalBtn.addEventListener('click', () => {
        const textInput = document.getElementById('new-goal-text');
        const durationInput = document.getElementById('new-goal-duration');
        const goalText = textInput ? textInput.value.trim() : '';
        const duration = durationInput ? parseInt(durationInput.value) : 0;

        if (!goalText || isNaN(duration) || duration <= 0) return alert('Specify goal description and duration correctly.');

        studentGoals.push({ 
            id: `goal-${Date.now()}`, 
            text: goalText, 
            duration: duration, 
            timeLeft: duration * 60, 
            isRunning: false, 
            completed: false, 
            intervalId: null 
        });
        if (textInput) textInput.value = '';
        renderDynamicGoalsInterface();
    });
}

window.toggleTimerRunningState = function(id) {
    const goal = studentGoals.find(g => g.id === id);
    if (!goal || goal.completed) return;

    if (goal.isRunning) {
        clearInterval(goal.intervalId);
        goal.isRunning = false;
        renderDynamicGoalsInterface();
    } else {
        goal.isRunning = true;
        renderDynamicGoalsInterface();
        goal.intervalId = setInterval(() => {
            if (goal.timeLeft > 0) {
                goal.timeLeft--;
                renderDynamicGoalsInterface();
            } else {
                clearInterval(goal.intervalId);
                goal.isRunning = false;
                goal.completed = true;
                renderDynamicGoalsInterface();
                triggerCelebrationPopup();
            }
        }, 1000);
    }
};

window.toggleGoalCheckStatus = function(id) {
    const goal = studentGoals.find(g => g.id === id);
    if (!goal) return;
    goal.completed = !goal.completed;
    if (goal.completed && goal.isRunning) { 
        clearInterval(goal.intervalId); 
        goal.isRunning = false; 
    }
    renderDynamicGoalsInterface();
    if (goal.completed) triggerCelebrationPopup();
};

window.removeTargetGoal = function(id) {
    const goal = studentGoals.find(g => g.id === id);
    if (goal && goal.intervalId) clearInterval(goal.intervalId);
    studentGoals = studentGoals.filter(g => g.id !== id);
    renderDynamicGoalsInterface();
};

// ==========================================
// 7. TASKS & PRIORITY MODULE
// ==========================================
function renderDynamicTasksInterface() {
    const tasksContainer = document.getElementById('dynamic-tasks-container');
    if (!tasksContainer) return;

    tasksContainer.innerHTML = '';

    studentTasks.forEach(task => {
        const item = document.createElement('div');
        item.className = `task-item ${task.completed ? 'completed' : ''}`;
        item.innerHTML = `
            <div style="display: flex; gap: 12px; align-items: center;">
                <input type="checkbox" id="task-check-${task.id}" ${task.completed ? 'checked' : ''} onclick="toggleTaskStatus('${task.id}')">
                <label for="task-check-${task.id}" style="cursor:pointer; font-size:0.9rem;">${task.text}</label>
                <span class="priority-badge priority-${task.priority}">${task.priority}</span>
            </div>
            <button class="delete-btn" style="padding: 2px 6px; font-size: 0.7rem;" onclick="removeTask('${task.id}')">✕</button>
        `;
        tasksContainer.appendChild(item);
    });
}

const addTaskBtn = document.getElementById('add-task-btn');
if (addTaskBtn) {
    addTaskBtn.addEventListener('click', () => {
        const taskTextInput = document.getElementById('new-task-text');
        const prioritySelect = document.getElementById('new-task-priority');
        const taskText = taskTextInput ? taskTextInput.value.trim() : '';

        if (!taskText) return alert('Please enter a description for the task.');

        studentTasks.push({ 
            id: `task-${Date.now()}`, 
            text: taskText, 
            priority: prioritySelect ? prioritySelect.value : 'Medium', 
            completed: false 
        });
        if (taskTextInput) taskTextInput.value = '';
        renderDynamicTasksInterface();
    });
}

window.toggleTaskStatus = function(id) {
    const task = studentTasks.find(t => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    renderDynamicTasksInterface();
    if (task.completed) triggerCelebrationPopup();
};

window.removeTask = function(id) {
    studentTasks = studentTasks.filter(t => t.id !== id);
    renderDynamicTasksInterface();
};

// ==========================================
// 8. HYDRATION / WATER TRACKER MODULE
// ==========================================
function renderWaterTracker() {
    const fillBar = document.getElementById('water-fill-bar');
    const textLabel = document.getElementById('water-count-text');
    if (!fillBar || !textLabel) return;
    
    const percentage = Math.min(100, (waterGlasses / targetWaterGlasses) * 100);
    fillBar.style.width = `${percentage}%`;
    textLabel.innerText = `${waterGlasses} / ${targetWaterGlasses} Glasses (${waterGlasses * 250} ml)`;
}

const drinkWaterBtn = document.getElementById('drink-water-btn');
if (drinkWaterBtn) {
    drinkWaterBtn.addEventListener('click', () => {
        waterGlasses++;
        renderWaterTracker();
        if (waterGlasses === targetWaterGlasses) triggerCelebrationPopup();
    });
}

const resetWaterBtn = document.getElementById('reset-water-btn');
if (resetWaterBtn) {
    resetWaterBtn.addEventListener('click', () => {
        waterGlasses = 0;
        renderWaterTracker();
    });
}

// ==========================================
// 9. DAILY HABITS MODULE
// ==========================================
function renderDynamicHabitsInterface() {
    const container = document.getElementById('dynamic-habits-container');
    if (!container) return;

    container.innerHTML = '';

    studentHabits.forEach(habit => {
        const item = document.createElement('div');
        item.className = `habit-item ${habit.completed ? 'completed' : ''}`;
        item.innerHTML = `
            <div style="display: flex; gap: 12px; align-items: center;">
                <input type="checkbox" id="habit-check-${habit.id}" ${habit.completed ? 'checked' : ''} onclick="toggleHabitStatus('${habit.id}')">
                <label for="habit-check-${habit.id}" style="cursor:pointer; font-size:0.9rem;">${habit.text}</label>
            </div>
            <button class="delete-btn" style="padding: 2px 6px; font-size: 0.7rem;" onclick="removeHabit('${habit.id}')">✕</button>
        `;
        container.appendChild(item);
    });
}

const addHabitBtn = document.getElementById('add-habit-btn');
if (addHabitBtn) {
    addHabitBtn.addEventListener('click', () => {
        const input = document.getElementById('new-habit-text');
        const text = input ? input.value.trim() : '';
        if (!text) return alert('Please enter a valid habit description.');

        studentHabits.push({ id: `habit-${Date.now()}`, text: text, completed: false });
        if (input) input.value = '';
        renderDynamicHabitsInterface();
    });
}

window.toggleHabitStatus = function(id) {
    const habit = studentHabits.find(h => h.id === id);
    if (!habit) return;
    habit.completed = !habit.completed;
    renderDynamicHabitsInterface();
    if (habit.completed) triggerCelebrationPopup();
};

window.removeHabit = function(id) {
    studentHabits = studentHabits.filter(h => h.id !== id);
    renderDynamicHabitsInterface();
};

// ==========================================
// 10. ASSIGNMENTS MANAGER
// ==========================================
function populateAssignmentSubjectDropdown() {
    const subjectSelect = document.getElementById('new-assignment-subject');
    if (!subjectSelect) return;

    const currentVal = subjectSelect.value;
    subjectSelect.innerHTML = '<option value="">Select Subject</option>';

    studentSubjects.forEach(sub => {
        const opt = document.createElement('option');
        opt.value = sub.name;
        opt.textContent = sub.name;
        subjectSelect.appendChild(opt);
    });

    if (currentVal) subjectSelect.value = currentVal;
}

function renderAssignmentsInterface() {
    const listContainer = document.getElementById('assignments-list-container');
    const totalEl = document.getElementById('total-assignments-count');
    const dueEl = document.getElementById('due-assignments-count');
    const overdueEl = document.getElementById('overdue-assignments-count');
    const submittedEl = document.getElementById('submitted-assignments-count');

    const todayStr = new Date().toISOString().split('T')[0];

    let dueCount = 0;
    let overdueCount = 0;
    let submittedCount = 0;

    studentAssignments.forEach(assign => {
        if (assign.status === 'Finished') {
            submittedCount++;
        } else if (assign.dueDate && assign.dueDate < todayStr) {
            overdueCount++;
        } else {
            dueCount++;
        }
    });

    if (totalEl) totalEl.innerText = studentAssignments.length;
    if (dueEl) dueEl.innerText = dueCount;
    if (overdueEl) overdueEl.innerText = overdueCount;
    if (submittedEl) submittedEl.innerText = submittedCount;

    if (!listContainer) return;
    listContainer.innerHTML = '';

    if (studentAssignments.length === 0) {
        listContainer.innerHTML = `<p class="empty-history-text">No assignments added yet.</p>`;
        return;
    }

    studentAssignments.forEach(assign => {
        const card = document.createElement('div');
        card.className = 'assignment-card';

        const isOverdue = assign.dueDate && assign.dueDate < todayStr && assign.status !== 'Finished';
        const displayStatus = isOverdue ? 'Overdue' : assign.status;

        card.innerHTML = `
            <div class="assignment-header" style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                    <h4 style="margin:0; font-size: 1.05rem;">${assign.title}</h4>
                    <span style="font-size: 0.8rem; color: var(--text-muted);">${assign.subject}</span>
                </div>
                <span class="status-badge status-${displayStatus.replace(/\s+/g, '').toLowerCase()}">${displayStatus}</span>
            </div>
            <p style="font-size: 0.85rem; margin: 8px 0;">${assign.description || 'No description provided.'}</p>
            <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted);">
                <span>📅 Due: ${assign.dueDate || 'N/A'}</span>
                <span>⚖ Weightage: ${assign.weightage}%</span>
            </div>
            <div style="margin-top: 10px; display: flex; gap: 8px; justify-content: flex-end;">
                <button class="timer-control-btn" onclick="updateAssignmentStatus('${assign.id}', 'Finished')">Mark Submitted</button>
                <button class="delete-btn" onclick="removeAssignment('${assign.id}')">Remove</button>
            </div>
        `;
        listContainer.appendChild(card);
    });
}

const addAssignmentBtn = document.getElementById('add-assignment-btn');
if (addAssignmentBtn) {
    addAssignmentBtn.addEventListener('click', () => {
        const titleEl = document.getElementById('new-assignment-title');
        const subjectEl = document.getElementById('new-assignment-subject');
        const dueDateEl = document.getElementById('new-assignment-date');
        const weightageEl = document.getElementById('new-assignment-weightage');
        const statusEl = document.getElementById('new-assignment-status');
        const descEl = document.getElementById('new-assignment-desc');

        const title = titleEl ? titleEl.value.trim() : '';
        const subject = subjectEl ? subjectEl.value : '';
        const dueDate = dueDateEl ? dueDateEl.value : '';
        const weightage = weightageEl ? parseFloat(weightageEl.value) : 0;
        const status = statusEl ? statusEl.value : 'Not Started';
        const description = descEl ? descEl.value.trim() : '';

        if (!title || !subject || !dueDate) {
            return alert('Please fill in Title, Subject, and Due Date.');
        }

        studentAssignments.push({
            id: `assign-${Date.now()}`,
            title,
            subject,
            dueDate,
            weightage: isNaN(weightage) ? 0 : weightage,
            status,
            description
        });

        if (titleEl) titleEl.value = '';
        if (dueDateEl) dueDateEl.value = '';
        if (weightageEl) weightageEl.value = '';
        if (descEl) descEl.value = '';

        renderAssignmentsInterface();
        if (status === 'Finished') triggerCelebrationPopup();
    });
}

window.updateAssignmentStatus = function(id, newStatus) {
    const assignment = studentAssignments.find(a => a.id === id);
    if (!assignment) return;
    assignment.status = newStatus;
    renderAssignmentsInterface();
    if (newStatus === 'Finished') triggerCelebrationPopup();
};

window.removeAssignment = function(id) {
    studentAssignments = studentAssignments.filter(a => a.id !== id);
    renderAssignmentsInterface();
};

// ==========================================
// 11. HISTORY MODULE
// ==========================================
function renderHistoryInterface() {
    const container = document.getElementById('history-list-container');
    if (!container) return;

    container.innerHTML = '';

    if (activityHistory.length === 0) {
        container.innerHTML = `<div class="empty-history-text">No saved calculations or predictions yet. Try computing something!</div>`;
        return;
    }

    activityHistory.forEach(item => {
        const card = document.createElement('div');
        card.className = 'history-card';
        card.innerHTML = `
            <div class="history-info">
                <h4>${item.type}</h4>
                <p>Date: ${item.timestamp} | Details: ${item.details}</p>
            </div>
            <div class="history-badge-score">${item.result}</div>
        `;
        container.appendChild(card);
    });
}

const clearHistoryBtn = document.getElementById('clear-history-btn');
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        activityHistory = [];
        renderHistoryInterface();
    });
}

// ==========================================
// 12. CELEBRATION POP-UP HELPER
// ==========================================
function triggerCelebrationPopup() {
    const modal = document.getElementById('celebration-popup');
    if (!modal) return;
    modal.classList.remove('hidden');
    setTimeout(() => { 
        modal.classList.add('hidden'); 
    }, 2000);
}

// Initial Load Trigger
document.addEventListener('DOMContentLoaded', () => {
    renderAttendanceCalendar();
    renderAttendanceAnalytics();
});
// ==========================================
// PERFORMANCE PREDICTOR ENGINE
// ==========================================
function updatePerformancePrediction() {
    const scoreDisplay = document.getElementById('predicted-score-display');
    const riskBadge = document.getElementById('predicted-risk-badge');

    if (!scoreDisplay || !riskBadge) return;

    // 1. Calculate Attendance Percentage
    let totalClasses = 0;
    let presentClasses = 0;

    Object.keys(attendanceLogs).forEach(date => {
        Object.values(attendanceLogs[date]).forEach(status => {
            totalClasses++;
            if (status === 'present') presentClasses++;
        });
    });

    const attendancePct = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 75; // Default 75% baseline

    // 2. Calculate Assignment Average Weightage Score
    let totalAssignments = studentAssignments.length;
    let finishedScore = 0;

    if (totalAssignments > 0) {
        let completed = studentAssignments.filter(a => a.status === 'Finished').length;
        finishedScore = (completed / totalAssignments) * 100;
    } else {
        finishedScore = 80; // Default baseline if no assignment created
    }

    // 3. Weighted Prediction: 60% Attendance + 40% Assignments
    const predictedGrade = Math.round((attendancePct * 0.6) + (finishedScore * 0.4));

    // 4. Update UI Display
    scoreDisplay.innerText = `${predictedGrade}%`;

    if (predictedGrade >= 75) {
        riskBadge.innerText = "Low Risk (On Track)";
        riskBadge.className = "pct-badge good";
        scoreDisplay.style.color = "#10b981"; // Green
    } else if (predictedGrade >= 50) {
        riskBadge.innerText = "Medium Risk (Needs Improvement)";
        riskBadge.className = "pct-badge";
        riskBadge.style.background = "#fef08a";
        riskBadge.style.color = "#854d0e";
        scoreDisplay.style.color = "#d97706"; // Amber
    } else {
        riskBadge.innerText = "High Risk (Critical)";
        riskBadge.className = "pct-badge low";
        scoreDisplay.style.color = "#ef4444"; // Red
    }
}

// Ensure Prediction Runs on Switch Tab to Dashboard
const origSwitchTab = switchTab;
switchTab = function(activeNav, activeView) {
    origSwitchTab(activeNav, activeView);
    if (activeView === viewDashboard) {
        updatePerformancePrediction();
    }
};

// Initial Call
document.addEventListener('DOMContentLoaded', () => {
    updatePerformancePrediction();
});
// ==========================================
// SAFE PERFORMANCE PREDICTOR ENGINE
// ==========================================
function runPerformancePrediction() {
    console.log("Predict Performance Button Clicked!");

    const scoreDisplay = document.getElementById('predicted-score-display');
    const riskBadge = document.getElementById('predicted-risk-badge');
    const statusMsg = document.getElementById('predict-status-msg');

    if (!scoreDisplay || !riskBadge) {
        alert("Prediction UI elements missing in HTML! Check element IDs.");
        return;
    }

    try {
        if (statusMsg) statusMsg.innerText = "Analyzing attendance and assignment records...";

        // 1. Calculate Attendance Percentage (Safe Access)
        let totalClasses = 0;
        let presentClasses = 0;

        if (typeof attendanceLogs !== 'undefined' && attendanceLogs) {
            Object.keys(attendanceLogs).forEach(date => {
                const logs = attendanceLogs[date] || {};
                Object.values(logs).forEach(status => {
                    totalClasses++;
                    if (status === 'present' || status === 'Present') presentClasses++;
                });
            });
        }

        const attendancePct = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 75; // Baseline 75%

        // 2. Calculate Assignment Score (Safe Access)
        let assignmentScore = 80; // Baseline 80%

        if (typeof studentAssignments !== 'undefined' && Array.isArray(studentAssignments) && studentAssignments.length > 0) {
            const completed = studentAssignments.filter(a => a.status === 'Finished' || a.status === 'Completed').length;
            assignmentScore = (completed / studentAssignments.length) * 100;
        }

        // 3. Final Score Calculation (60% Attendance + 40% Assignments)
        const finalPrediction = Math.round((attendancePct * 0.6) + (assignmentScore * 0.4));

        // 4. Update UI Displays
        scoreDisplay.innerText = `${finalPrediction}%`;

        if (finalPrediction >= 75) {
            riskBadge.innerText = "Low Risk (On Track)";
            riskBadge.className = "pct-badge good";
            scoreDisplay.style.color = "#10b981"; // Green
        } else if (finalPrediction >= 50) {
            riskBadge.innerText = "Medium Risk (Needs Focus)";
            riskBadge.style.background = "#fef08a";
            riskBadge.style.color = "#854d0e";
            scoreDisplay.style.color = "#d97706"; // Amber
        } else {
            riskBadge.innerText = "High Risk (Critical)";
            riskBadge.className = "pct-badge low";
            scoreDisplay.style.color = "#ef4444"; // Red
        }

        if (statusMsg) {
            statusMsg.innerText = "✅ Prediction updated successfully!";
            statusMsg.style.color = "#10b981";
        }

    } catch (error) {
        console.error("Error inside runPerformancePrediction:", error);
        if (statusMsg) {
            statusMsg.innerText = "❌ Error calculating prediction. Check browser console (F12).";
            statusMsg.style.color = "#ef4444";
        }
    }
}
document.addEventListener('DOMContentLoaded', () => {

    // 1. Navigation Tab Switching
    const navDashboard = document.getElementById('nav-dashboard');
    const navStudents = document.getElementById('nav-students');
    const navHistory = document.getElementById('nav-history');

    const dashboardView = document.getElementById('dashboard-view');
    const studentsView = document.getElementById('students-view');
    const historyView = document.getElementById('history-view');

    function switchView(activeNav, activeView) {
        [navDashboard, navStudents, navHistory].forEach(nav => nav?.classList.remove('active'));
        [dashboardView, studentsView, historyView].forEach(view => view?.classList.add('hidden'));

        activeNav?.classList.add('active');
        activeView?.classList.remove('hidden');
    }

    if (navDashboard) navDashboard.addEventListener('click', (e) => { e.preventDefault(); switchView(navDashboard, dashboardView); });
    if (navStudents) navStudents.addEventListener('click', (e) => { e.preventDefault(); switchView(navStudents, studentsView); });
    if (navHistory) navHistory.addEventListener('click', (e) => { e.preventDefault(); switchView(navHistory, historyView); });

    // 2. Predict Performance Feature
    const predictBtn = document.getElementById('predictBtn');
    if (predictBtn) {
        predictBtn.addEventListener('click', predictStudentPerformance);
    }

    // 3. Water Tracker Feature
    let waterCount = 0;
    const drinkWaterBtn = document.getElementById('drink-water-btn');
    const resetWaterBtn = document.getElementById('reset-water-btn');
    const waterFillBar = document.getElementById('water-fill-bar');
    const waterCountText = document.getElementById('water-count-text');

    if (drinkWaterBtn) {
        drinkWaterBtn.addEventListener('click', () => {
            if (waterCount < 8) waterCount++;
            updateWaterUI();
        });
    }

    if (resetWaterBtn) {
        resetWaterBtn.addEventListener('click', () => {
            waterCount = 0;
            updateWaterUI();
        });
    }

    function updateWaterUI() {
        const percentage = (waterCount / 8) * 100;
        if (waterFillBar) waterFillBar.style.width = `${percentage}%`;
        if (waterCountText) waterCountText.innerText = `${waterCount} / 8 Glasses (${waterCount * 250} ml)`;
    }

});

// Core Prediction Logic Function
function predictStudentPerformance(e) {
    if (e) e.preventDefault();

    const studyHours = parseFloat(document.getElementById('study-hours')?.value);
    const attendance = parseFloat(document.getElementById('attendance')?.value);
    const previousScore = parseFloat(document.getElementById('previous-score')?.value);
    const sleepHours = parseFloat(document.getElementById('sleep-hours')?.value);
    const extracurricular = document.getElementById('extracurricular')?.value;
    const parentalEdu = document.getElementById('parental-edu')?.value;
    const resultContainer = document.getElementById('resultContainer');

    // Validation check
    if (isNaN(studyHours) || isNaN(attendance) || isNaN(previousScore) || isNaN(sleepHours)) {
        alert("Please select values for Study Hours, Attendance, Previous Score, and Sleep Hours!");
        return;
    }

    // Bonuses
    let extraBonus = (extracurricular === 'High') ? 5 : (extracurricular === 'Medium' ? 3 : 0);
    let eduBonus = (parentalEdu === 'Master') ? 5 : (parentalEdu === 'Bachelor' ? 3 : (parentalEdu === 'Associate' ? 2 : 0));

    // Weightage Formula
    const studyScore = Math.min((studyHours / 25) * 100, 100);
    const sleepScore = (sleepHours >= 7 && sleepHours <= 8.5) ? 100 : (sleepHours < 6 ? 60 : 80);

    let calculatedScore = Math.round(
        (previousScore * 0.35) +
        (attendance * 0.30) +
        (studyScore * 0.15) +
        (sleepScore * 0.10) +
        extraBonus +
        eduBonus
    );

    calculatedScore = Math.max(10, Math.min(99, calculatedScore));

    // Status Determination
    let gradeLabel = "";
    let riskBadgeText = "";
    let badgeColor = "";
    let descriptionText = "";

    if (calculatedScore >= 85) {
        gradeLabel = "A+ (Excellent)";
        riskBadgeText = "Low Risk / High Distinction 🌟";
        badgeColor = "#10b981";
        descriptionText = "Outstanding routine! Your study metrics put you on track for top marks.";
    } else if (calculatedScore >= 70) {
        gradeLabel = "B (Good Progress)";
        riskBadgeText = "Moderate Risk 👍";
        badgeColor = "#3b82f6";
        descriptionText = "Solid preparation. A slight increase in study hours will push you to top grade.";
    } else if (calculatedScore >= 50) {
        gradeLabel = "C (Average)";
        riskBadgeText = "Needs Focus ⚠️";
        badgeColor = "#f59e0b";
        descriptionText = "Pay special attention to attendance and previous score gaps to improve.";
    } else {
        gradeLabel = "D/F (At Risk)";
        riskBadgeText = "High Risk / Action Required 🚨";
        badgeColor = "#ef4444";
        descriptionText = "Critical zone. Focus on attendance and study hours immediately.";
    }

    // Render Results
    if (resultContainer) {
        resultContainer.innerHTML = `
            <div class="predictor-container" style="border-left: 6px solid ${badgeColor}; animation: fadeIn 0.3s ease-in-out;">
                <h3 style="margin-bottom: 0.8rem; font-size: 1.25rem;">Prediction Output</h3>
                
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 15px; background: rgba(168, 85, 247, 0.08); padding: 20px; border-radius: 12px; margin-bottom: 12px;">
                    <div>
                        <span style="font-size: 0.8rem; color: #6b7280; font-weight: 600; text-transform: uppercase;">Predicted Final Score</span>
                        <div style="font-size: 2.8rem; font-weight: 800; color: #a855f7; line-height: 1.1; margin-top: 4px;">
                            ${calculatedScore}%
                        </div>
                    </div>

                    <div>
                        <span style="font-size: 0.8rem; color: #6b7280; font-weight: 600; text-transform: uppercase;">Forecasted Status</span>
                        <div style="margin-top: 6px; display: flex; flex-direction: column; gap: 6px;">
                            <span style="font-weight: 700; font-size: 1.1rem; color: #1f2937;">Grade: ${gradeLabel}</span>
                            <span style="background: ${badgeColor}; color: #ffffff; padding: 5px 12px; border-radius: 20px; font-weight: 600; font-size: 0.85rem; display: inline-block; width: fit-content;">
                                ${riskBadgeText}
                            </span>
                        </div>
                    </div>
                </div>

                <p style="font-size: 0.95rem; color: #4b5563; line-height: 1.5; margin: 0;">
                    ${descriptionText}
                </p>
            </div>
        `;
    }

    // Popup
    if (calculatedScore >= 75) {
        const popup = document.getElementById('celebration-popup');
        if (popup) {
            popup.classList.remove('hidden');
            setTimeout(() => popup.classList.add('hidden'), 3000);
        }
    }
}