# 待办清单应用 - 项目指南

## 项目概述
这是一个功能完整的待办清单Web应用，使用Flask后端和现代前端技术构建。应用提供了完整的CRUD操作、任务筛选、统计信息等功能。

## 技术栈
- **后端**: Flask 2.3.3 + Flask-SQLAlchemy + SQLite
- **前端**: HTML5 + CSS3 + JavaScript (ES6)
- **样式**: Font Awesome图标 + Google Fonts字体
- **API**: RESTful API设计

## 项目结构
```
/workspace/project/
├── app.py                 # Flask主应用
├── requirements.txt       # Python依赖
├── start.sh              # 启动脚本
├── README.md             # 项目文档
├── templates/
│   └── index.html        # 主页面模板
├── static/
│   ├── css/
│   │   └── style.css     # 样式文件
│   └── js/
│       └── app.js        # JavaScript逻辑
└── todos.db              # SQLite数据库（自动生成）
```

## 启动命令
```bash
# 安装依赖
pip install -r requirements.txt

# 启动应用
./start.sh
# 或
python app.py

# 访问地址
http://localhost:8012
```

## API端点
- `GET /api/todos` - 获取所有待办事项
- `GET /api/todos/{id}` - 获取单个待办事项
- `POST /api/todos` - 创建待办事项
- `PUT /api/todos/{id}` - 更新待办事项
- `DELETE /api/todos/{id}` - 删除待办事项
- `DELETE /api/todos/clear-completed` - 清除已完成事项
- `GET /api/stats` - 获取统计信息

## 数据库模型
```python
class Todo(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    completed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
```

## 前端功能
1. **添加任务**: 输入标题和描述，点击添加按钮
2. **编辑任务**: 点击任务标题或编辑按钮
3. **标记完成**: 点击复选框切换完成状态
4. **删除任务**: 点击删除按钮
5. **筛选任务**: 使用筛选按钮（全部/进行中/已完成）
6. **统计信息**: 实时显示任务统计
7. **清除已完成**: 一键清除所有已完成任务

## 开发说明
- 应用运行在端口8012
- 数据库文件为`todos.db`（SQLite）
- 前端使用现代CSS特性（Flexbox、Grid、动画）
- JavaScript使用ES6类和异步函数
- 应用具有响应式设计，适配移动设备

## 故障排除
1. **端口被占用**: 修改`app.py`中的端口号或使用`fuser -k 8012/tcp`
2. **依赖安装失败**: 确保使用Python 3.8+
3. **应用无法启动**: 检查`server.log`日志文件

## 扩展建议
1. 添加用户认证系统
2. 实现任务分类/标签功能
3. 添加任务优先级设置
4. 实现任务截止日期提醒
5. 添加数据导出功能（CSV/JSON）
6. 实现多语言支持
7. 添加暗色主题切换

## 代码质量
- 代码遵循PEP 8规范
- 使用语义化HTML标签
- CSS使用BEM命名约定
- JavaScript使用模块化设计
- 错误处理完善，用户体验友好