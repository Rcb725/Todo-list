// 待办清单应用 - JavaScript主文件
class TodoApp {
    constructor() {
        this.currentFilter = 'all';
        this.editingTodoId = null;
        this.init();
    }

    // 初始化应用
    init() {
        this.bindEvents();
        this.loadTodos();
        this.updateStats();
    }

    // 绑定事件监听器
    bindEvents() {
        // 添加待办事项
        document.getElementById('add-todo-btn').addEventListener('click', () => this.addTodo());
        document.getElementById('todo-title').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 筛选按钮
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        // 清除已完成
        document.getElementById('clear-completed-btn').addEventListener('click', () => this.clearCompleted());

        // 模态框事件
        document.querySelector('.close-modal').addEventListener('click', () => this.closeEditModal());
        document.getElementById('cancel-edit-btn').addEventListener('click', () => this.closeEditModal());
        document.getElementById('save-edit-btn').addEventListener('click', () => this.saveTodoEdit());

        // 点击模态框背景关闭
        document.getElementById('edit-modal').addEventListener('click', (e) => {
            if (e.target.id === 'edit-modal') this.closeEditModal();
        });
    }

    // 显示加载动画
    showLoading() {
        document.getElementById('loading').style.display = 'flex';
    }

    // 隐藏加载动画
    hideLoading() {
        document.getElementById('loading').style.display = 'none';
    }

    // 显示通知
    showNotification(message, type = 'success') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;

        // 添加到页面
        document.body.appendChild(notification);

        // 显示动画
        setTimeout(() => notification.classList.add('show'), 10);

        // 3秒后移除
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // 加载所有待办事项
    async loadTodos() {
        this.showLoading();
        try {
            const response = await fetch('/api/todos');
            if (!response.ok) throw new Error('加载失败');
            
            const todos = await response.json();
            this.renderTodos(todos);
            this.updateStats();
        } catch (error) {
            console.error('加载待办事项失败:', error);
            this.showNotification('加载待办事项失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 渲染待办事项列表
    renderTodos(todos) {
        const container = document.getElementById('todos-container');
        const emptyState = document.getElementById('empty-state');
        
        // 根据当前筛选条件过滤待办事项
        let filteredTodos = todos;
        if (this.currentFilter === 'active') {
            filteredTodos = todos.filter(todo => !todo.completed);
        } else if (this.currentFilter === 'completed') {
            filteredTodos = todos.filter(todo => todo.completed);
        }

        // 显示/隐藏空状态
        if (filteredTodos.length === 0) {
            emptyState.style.display = 'block';
            container.innerHTML = '';
            container.appendChild(emptyState);
            return;
        } else {
            emptyState.style.display = 'none';
        }

        // 生成待办事项HTML
        container.innerHTML = filteredTodos.map(todo => this.createTodoHTML(todo)).join('');
        
        // 为每个待办事项绑定事件
        filteredTodos.forEach(todo => {
            const todoElement = document.getElementById(`todo-${todo.id}`);
            if (todoElement) {
                // 复选框点击事件
                const checkbox = todoElement.querySelector('.todo-checkbox input');
                checkbox.addEventListener('change', () => this.toggleTodoComplete(todo.id));
                
                // 编辑按钮点击事件
                const editBtn = todoElement.querySelector('.action-btn.edit');
                editBtn.addEventListener('click', () => this.openEditModal(todo));
                
                // 删除按钮点击事件
                const deleteBtn = todoElement.querySelector('.action-btn.delete');
                deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));
                
                // 标题点击事件（编辑）
                const title = todoElement.querySelector('.todo-title');
                title.addEventListener('click', () => this.openEditModal(todo));
            }
        });
    }

    // 创建单个待办事项的HTML
    createTodoHTML(todo) {
        const completedClass = todo.completed ? 'completed' : '';
        const formattedDate = new Date(todo.created_at).toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        return `
            <div class="todo-item ${completedClass}" id="todo-${todo.id}">
                <div class="todo-checkbox">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                </div>
                <div class="todo-content">
                    <h3 class="todo-title">${this.escapeHtml(todo.title)}</h3>
                    ${todo.description ? `<p class="todo-description">${this.escapeHtml(todo.description)}</p>` : ''}
                    <div class="todo-meta">
                        <span><i class="far fa-calendar"></i> ${formattedDate}</span>
                        <span><i class="far ${todo.completed ? 'fa-check-circle' : 'fa-clock'}"></i> ${todo.completed ? '已完成' : '进行中'}</span>
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="action-btn edit" title="编辑">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" title="删除">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
    }

    // 添加新待办事项
    async addTodo() {
        const titleInput = document.getElementById('todo-title');
        const descriptionInput = document.getElementById('todo-description');
        
        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();
        
        if (!title) {
            this.showNotification('请输入任务标题', 'error');
            titleInput.focus();
            return;
        }
        
        this.showLoading();
        try {
            const response = await fetch('/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: title,
                    description: description,
                    completed: false
                })
            });
            
            if (!response.ok) throw new Error('添加失败');
            
            // 清空输入框
            titleInput.value = '';
            descriptionInput.value = '';
            
            // 重新加载列表
            await this.loadTodos();
            this.showNotification('任务添加成功');
            titleInput.focus();
        } catch (error) {
            console.error('添加待办事项失败:', error);
            this.showNotification('添加任务失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 切换待办事项完成状态
    async toggleTodoComplete(todoId) {
        this.showLoading();
        try {
            // 先获取当前状态
            const response = await fetch(`/api/todos/${todoId}`);
            if (!response.ok) throw new Error('获取任务状态失败');
            
            const todo = await response.json();
            
            // 更新状态
            const updateResponse = await fetch(`/api/todos/${todoId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    completed: !todo.completed
                })
            });
            
            if (!updateResponse.ok) throw new Error('更新失败');
            
            // 重新加载列表
            await this.loadTodos();
            this.showNotification(`任务已标记为${!todo.completed ? '完成' : '未完成'}`);
        } catch (error) {
            console.error('切换完成状态失败:', error);
            this.showNotification('更新任务状态失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 打开编辑模态框
    openEditModal(todo) {
        this.editingTodoId = todo.id;
        
        document.getElementById('edit-title').value = todo.title;
        document.getElementById('edit-description').value = todo.description || '';
        document.getElementById('edit-completed').checked = todo.completed;
        
        document.getElementById('edit-modal').style.display = 'flex';
        document.getElementById('edit-title').focus();
    }

    // 关闭编辑模态框
    closeEditModal() {
        document.getElementById('edit-modal').style.display = 'none';
        this.editingTodoId = null;
        
        // 清空表单
        document.getElementById('edit-title').value = '';
        document.getElementById('edit-description').value = '';
        document.getElementById('edit-completed').checked = false;
    }

    // 保存待办事项编辑
    async saveTodoEdit() {
        const title = document.getElementById('edit-title').value.trim();
        const description = document.getElementById('edit-description').value.trim();
        const completed = document.getElementById('edit-completed').checked;
        
        if (!title) {
            this.showNotification('请输入任务标题', 'error');
            document.getElementById('edit-title').focus();
            return;
        }
        
        this.showLoading();
        try {
            const response = await fetch(`/api/todos/${this.editingTodoId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: title,
                    description: description,
                    completed: completed
                })
            });
            
            if (!response.ok) throw new Error('更新失败');
            
            // 关闭模态框并重新加载
            this.closeEditModal();
            await this.loadTodos();
            this.showNotification('任务更新成功');
        } catch (error) {
            console.error('更新待办事项失败:', error);
            this.showNotification('更新任务失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 删除待办事项
    async deleteTodo(todoId) {
        if (!confirm('确定要删除这个任务吗？')) {
            return;
        }
        
        this.showLoading();
        try {
            const response = await fetch(`/api/todos/${todoId}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) throw new Error('删除失败');
            
            // 重新加载列表
            await this.loadTodos();
            this.showNotification('任务删除成功');
        } catch (error) {
            console.error('删除待办事项失败:', error);
            this.showNotification('删除任务失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 清除所有已完成事项
    async clearCompleted() {
        if (!confirm('确定要清除所有已完成的任务吗？')) {
            return;
        }
        
        this.showLoading();
        try {
            const response = await fetch('/api/todos/clear-completed', {
                method: 'DELETE'
            });
            
            if (!response.ok) throw new Error('清除失败');
            
            // 重新加载列表
            await this.loadTodos();
            this.showNotification('已完成任务已清除');
        } catch (error) {
            console.error('清除已完成事项失败:', error);
            this.showNotification('清除任务失败', 'error');
        } finally {
            this.hideLoading();
        }
    }

    // 设置筛选条件
    setFilter(filter) {
        this.currentFilter = filter;
        
        // 更新按钮状态
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        // 重新加载列表
        this.loadTodos();
    }

    // 更新统计信息
    async updateStats() {
        try {
            const response = await fetch('/api/stats');
            if (!response.ok) throw new Error('获取统计信息失败');
            
            const stats = await response.json();
            
            document.getElementById('total-count').textContent = stats.total;
            document.getElementById('active-count').textContent = stats.active;
            document.getElementById('completed-count').textContent = stats.completed;
        } catch (error) {
            console.error('更新统计信息失败:', error);
        }
    }

    // HTML转义函数
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 添加通知样式
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 3000;
        transform: translateX(100%);
        opacity: 0;
        transition: transform 0.3s ease, opacity 0.3s ease;
    }
    
    .notification.show {
        transform: translateX(0);
        opacity: 1;
    }
    
    .notification.success {
        border-left: 4px solid #48bb78;
    }
    
    .notification.error {
        border-left: 4px solid #f56565;
    }
    
    .notification i {
        font-size: 1.2rem;
    }
    
    .notification.success i {
        color: #48bb78;
    }
    
    .notification.error i {
        color: #f56565;
    }
`;
document.head.appendChild(notificationStyles);

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});