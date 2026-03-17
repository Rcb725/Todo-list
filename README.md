# 待办清单应用 (Todo App)

一个功能完整的待办清单Web应用，使用Flask后端和现代前端技术构建。

## 功能特性

- ✅ **添加任务** - 创建新的待办事项，包含标题和描述
- ✅ **查看任务** - 以美观的卡片形式显示所有待办事项
- ✅ **标记完成** - 点击复选框标记任务为完成/未完成
- ✅ **编辑任务** - 点击任务标题或编辑按钮修改任务内容
- ✅ **删除任务** - 删除不需要的待办事项
- ✅ **筛选任务** - 按状态筛选（全部/进行中/已完成）
- ✅ **统计信息** - 实时显示任务统计（总计/进行中/已完成）
- ✅ **清除已完成** - 一键清除所有已完成的任务
- ✅ **响应式设计** - 适配各种屏幕尺寸
- ✅ **美观UI** - 现代化的界面设计和动画效果

## 技术栈

### 后端
- **Flask** - Python Web框架
- **Flask-SQLAlchemy** - 数据库ORM
- **SQLite** - 轻量级数据库
- **Flask-CORS** - 跨域资源共享支持

### 前端
- **HTML5** - 语义化标记
- **CSS3** - 现代化样式（Flexbox、Grid、动画）
- **JavaScript (ES6)** - 交互逻辑
- **Font Awesome** - 图标库
- **Google Fonts** - 字体

## 安装和运行

### 前提条件
- Python 3.8+
- pip (Python包管理器)

### 安装步骤

1. 克隆或下载项目
2. 安装依赖：
   ```bash
   pip install -r requirements.txt
   ```

3. 运行应用：
   ```bash
   # 方法1: 使用启动脚本
   chmod +x start.sh
   ./start.sh

   # 方法2: 直接运行
   python app.py
   ```

4. 在浏览器中访问：
   ```
   http://localhost:8012
   ```

## API接口

应用提供以下RESTful API接口：

### 获取所有待办事项
```
GET /api/todos
```

### 获取单个待办事项
```
GET /api/todos/{id}
```

### 创建待办事项
```
POST /api/todos
Content-Type: application/json

{
  "title": "任务标题",
  "description": "任务描述",
  "completed": false
}
```

### 更新待办事项
```
PUT /api/todos/{id}
Content-Type: application/json

{
  "title": "更新后的标题",
  "description": "更新后的描述",
  "completed": true
}
```

### 删除待办事项
```
DELETE /api/todos/{id}
```

### 清除所有已完成事项
```
DELETE /api/todos/clear-completed
```

### 获取统计信息
```
GET /api/stats
```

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
├── todos.db              # SQLite数据库（自动生成）
└── server.log            # 服务器日志（自动生成）
```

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

## 使用示例

1. **添加任务**：
   - 在"添加新任务"区域输入标题和描述
   - 点击"添加任务"按钮或按Enter键

2. **管理任务**：
   - 点击复选框标记任务为完成/未完成
   - 点击任务标题或编辑按钮修改任务
   - 点击删除按钮删除任务

3. **筛选任务**：
   - 使用顶部的筛选按钮查看不同状态的任务
   - "全部"：显示所有任务
   - "进行中"：只显示未完成的任务
   - "已完成"：只显示已完成的任务

4. **批量操作**：
   - 点击"清除已完成"按钮删除所有已完成任务
   - 查看统计信息了解任务分布

## 开发说明

### 自定义端口
要更改应用运行的端口，修改`app.py`文件末尾的端口号：
```python
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=8012)  # 修改这里的端口号
```

### 数据库重置
删除`todos.db`文件并重启应用即可重置数据库。

### 添加新功能
1. 在`app.py`中添加新的API端点
2. 在`app.js`中添加对应的前端逻辑
3. 在`index.html`中添加必要的UI元素
4. 在`style.css`中添加样式

## 故障排除

### 端口被占用
如果端口8012已被占用：
1. 修改`app.py`中的端口号
2. 或使用`fuser -k 8012/tcp`释放端口

### 依赖安装失败
确保使用正确的Python版本：
```bash
python --version
pip --version
```

### 应用无法启动
检查错误日志：
```bash
tail -f server.log
```

## 许可证

本项目仅供学习和演示使用。

## 贡献

欢迎提交Issue和Pull Request来改进这个项目。

---

**提示**：应用启动后，您可以在浏览器中访问 http://localhost:8012 开始使用待办清单。