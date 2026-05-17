// State Management
let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const themeToggle = document.getElementById('theme-toggle');
const greetingText = document.getElementById('greeting-text');
const dateText = document.getElementById('date-text');

// Stats Elements
const progressCircle = document.getElementById('progress-circle');
const progressPercent = document.getElementById('progress-percent');
const statsCount = document.getElementById('stats-count');
const statsTip = document.getElementById('stats-tip');
const statsBarFill = document.getElementById('stats-bar-fill');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterTabs = document.querySelectorAll('.filter-tab');

// SVG Progress Ring calculations
const circleRadius = 26;
const circumference = 2 * Math.PI * circleRadius;

// App Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Set SVG Stroke Dasharray
    if (progressCircle) {
        progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
        progressCircle.style.strokeDashoffset = circumference;
    }
    
    initTheme();
    loadTodos();
    updateDateTime();
    render();
    
    // Auto-update greeting and date
    setInterval(updateDateTime, 60000);
});

// Theme Management (Light / Dark)
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (prefersDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
    }
}

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Sparkle theme toggle transition effect
    themeToggle.classList.add('active');
    setTimeout(() => themeToggle.classList.remove('active'), 300);
});

// Date & Custom Time-of-Day Greeting
function updateDateTime() {
    const now = new Date();
    const years = now.getFullYear();
    const months = now.getMonth() + 1;
    const dates = now.getDate();
    const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const day = days[now.getDay()];
    
    if (dateText) {
        dateText.textContent = `${years}년 ${months}월 ${dates}일 ${day}`;
    }
    
    const hour = now.getHours();
    let greeting = '안녕하세요! 👋';
    if (hour >= 5 && hour < 12) {
        greeting = '좋은 아침입니다! ☀️';
    } else if (hour >= 12 && hour < 18) {
        greeting = '즐거운 오후입니다! ☕';
    } else if (hour >= 18 && hour < 22) {
        greeting = '보람찬 저녁입니다! 🌙';
    } else {
        greeting = '오늘 하루도 수고하셨어요! ✨';
    }
    
    if (greetingText) {
        greetingText.textContent = greeting;
    }
}

// LocalStorage Persistence
function saveTodos() {
    localStorage.setItem('taskflow_todos', JSON.stringify(todos));
}

function loadTodos() {
    const saved = localStorage.getItem('taskflow_todos');
    if (saved) {
        try {
            todos = JSON.parse(saved);
        } catch (e) {
            todos = [];
        }
    } else {
        // Welcome default items
        todos = [
            { id: '1', text: 'TaskFlow 앱 둘러보기', completed: true, priority: 'low', createdAt: new Date().toISOString() },
            { id: '2', text: '새로운 할 일 등록하기 🚀', completed: false, priority: 'high', createdAt: new Date().toISOString() },
            { id: '3', text: '우측 상단 달 모양을 눌러 다크모드 켜보기 🌙', completed: false, priority: 'medium', createdAt: new Date().toISOString() }
        ];
        saveTodos();
    }
}

// Render Todo items & Stats Dashboard
function render() {
    // Clear list
    todoList.innerHTML = '';
    
    // Filter logic
    const filteredTodos = todos.filter(todo => {
        if (currentFilter === 'active') return !todo.completed;
        if (currentFilter === 'completed') return todo.completed;
        return true; // 'all'
    });
    
    // Toggle Empty State
    if (filteredTodos.length === 0) {
        emptyState.style.display = 'flex';
        todoList.style.display = 'none';
        
        // Custom empty state subtext based on selected filter
        const emptyTitle = emptyState.querySelector('h3');
        const emptyDesc = emptyState.querySelector('p');
        if (currentFilter === 'active') {
            emptyTitle.textContent = '진행 중인 할 일이 없습니다';
            emptyDesc.textContent = '모든 계획들을 완수하셨군요! 새로운 도전을 시작해보세요.';
        } else if (currentFilter === 'completed') {
            emptyTitle.textContent = '완료된 할 일이 없습니다';
            emptyDesc.textContent = '차근차근 목표를 완료해 리스트를 채워나가 보세요.';
        } else {
            emptyTitle.textContent = '할 일 목록이 비어있습니다';
            emptyDesc.textContent = '새로운 할 일을 추가하고 오늘 하루를 알차게 계획해 보세요!';
        }
    } else {
        emptyState.style.display = 'none';
        todoList.style.display = 'flex';
        
        // Loop and Render Elements
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            
            // Format dynamic time diff or priority badge
            const priorityTextMap = { high: '높음', medium: '보통', low: '낮음' };
            const priorityText = priorityTextMap[todo.priority] || '보통';
            
            li.innerHTML = `
                <div class="todo-item-left">
                    <label class="todo-checkbox-wrapper">
                        <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo('${todo.id}')">
                        <span class="custom-checkbox">
                            <i data-lucide="check"></i>
                        </span>
                    </label>
                    <div class="todo-content-box">
                        <span class="todo-text" title="${escapeHTML(todo.text)}">${escapeHTML(todo.text)}</span>
                        <span class="todo-time">${formatTime(todo.createdAt)}</span>
                    </div>
                </div>
                <div class="todo-item-right">
                    <span class="priority-badge ${todo.priority}">${priorityText}</span>
                    <button class="delete-btn" onclick="deleteTodoWithAnimation(this, '${todo.id}')" title="삭제">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
            todoList.appendChild(li);
        });
    }
    
    // Refresh Icons
    lucide.createIcons();
    
    // Update Stats panel
    updateStats();
}

// Helper to escape HTML tags and secure inputs
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Format relative date display
function formatTime(isoString) {
    const date = new Date(isoString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

// Add Todo Action
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const text = todoInput.value.trim();
    if (!text) return;
    
    // Read selected priority
    const priorityElement = document.querySelector('input[name="priority"]:checked');
    const priority = priorityElement ? priorityElement.value : 'medium';
    
    const newTodo = {
        id: Date.now().toString(),
        text: text,
        completed: false,
        priority: priority,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(newTodo); // Add to the top
    saveTodos();
    
    // Reset inputs
    todoInput.value = '';
    todoInput.focus();
    
    // Render
    render();
});

// Toggle Completed Action
window.toggleTodo = function(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    
    saveTodos();
    render();
};

// Delete Todo with Animation Action
window.deleteTodoWithAnimation = function(button, id) {
    const todoItem = button.closest('.todo-item');
    if (!todoItem) return;
    
    todoItem.classList.add('deleting');
    
    // Wait for slide-out CSS transition before removing from state
    todoItem.addEventListener('animationend', () => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        render();
    }, { once: true });
};

// Clear All Completed items
clearCompletedBtn.addEventListener('click', () => {
    const hasCompleted = todos.some(todo => todo.completed);
    if (!hasCompleted) return;
    
    // Elegant fade out for completed items on screen first
    const completedItems = todoList.querySelectorAll('.todo-item.completed');
    
    if (completedItems.length > 0) {
        let finishedAnimations = 0;
        completedItems.forEach(item => {
            item.classList.add('deleting');
            item.addEventListener('animationend', () => {
                finishedAnimations++;
                if (finishedAnimations === completedItems.length) {
                    todos = todos.filter(todo => !todo.completed);
                    saveTodos();
                    render();
                }
            }, { once: true });
        });
    } else {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        render();
    }
});

// Filter items Tab Actions
filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        currentFilter = tab.dataset.filter;
        render();
    });
});

// Update dashboard statistics
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    // Update numeric count
    if (statsCount) {
        statsCount.textContent = `완료된 할 일: ${completed} / ${total}`;
    }
    
    // Linear bar progress
    if (statsBarFill) {
        statsBarFill.style.width = `${percent}%`;
    }
    
    // Circular SVG indicator
    if (progressCircle && progressPercent) {
        progressPercent.textContent = `${percent}%`;
        
        const offset = circumference - (percent / 100) * circumference;
        progressCircle.style.strokeDashoffset = offset;
    }
    
    // Motivation Quote / Hint Update based on completion
    if (statsTip) {
        if (total === 0) {
            statsTip.textContent = '새로운 할 일을 추가해보세요!';
        } else if (percent === 0) {
            statsTip.textContent = '시작이 반이에요! 화이팅 🔥';
        } else if (percent < 50) {
            statsTip.textContent = '천천히 나아가고 있어요! 좋아요 👍';
        } else if (percent < 100) {
            statsTip.textContent = '절반 넘게 완료했어요! 거의 다 왔습니다 🚀';
        } else {
            statsTip.textContent = '와우! 오늘의 목표 완료! 고생하셨어요 🏆';
        }
    }
}
