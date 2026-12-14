import { AppStorage } from '../utils/storage.js';

export const TodoWidget = {
    id: 'todo',
    name: 'Todo List',
    description: 'Track your daily tasks.',
    icon: '📝',
    render: () => {
        const div = document.createElement('div');
        div.className = 'widget glass todo-widget';
        div.innerHTML = `
            <div class="widget-header">
                <h3>Today's Focus</h3>
                <div class="widget-controls">
                    <button class="resize-btn" title="Toggle Size">⤢</button>
                    <button class="remove-widget-btn" title="Remove">×</button>
                </div>
            </div>
            <div class="todo-input-container">
                <input type="text" id="todo-input" placeholder="Add a new task...">
                <button id="add-todo">+</button>
            </div>
            <ul id="todo-list" class="styled-list"></ul>
        `;
        return div;
    },
    init: async () => {
        let todos = await AppStorage.get('todos') || [];
        const input = document.getElementById('todo-input');
        const list = document.getElementById('todo-list');
        const btn = document.getElementById('add-todo');
        if (!list) return;

        const renderList = () => {
            list.innerHTML = '';
            todos.forEach((t, i) => {
                const li = document.createElement('li');
                li.className = `todo-item ${t.completed ? 'completed' : ''}`;
                li.innerHTML = `<input type="checkbox" ${t.completed ? 'checked' : ''}><span></span><button class="del-task">×</button>`;
                li.querySelector('span').textContent = t.text;
                li.querySelector('input').onclick = async () => {
                    todos[i].completed = !todos[i].completed;
                    await AppStorage.set('todos', todos);
                    renderList();
                };
                li.querySelector('.del-task').onclick = async () => {
                    todos.splice(i, 1);
                    await AppStorage.set('todos', todos);
                    renderList();
                };
                list.appendChild(li);
            });
        };

        btn.onclick = async () => {
            if (input.value.trim()) {
                todos.push({ text: input.value.trim(), completed: false });
                input.value = '';
                await AppStorage.set('todos', todos);
                renderList();
            }
        };
        input.addEventListener('keypress', (e) => { if (e.key === 'Enter') btn.click(); });
        renderList();
    }
};
