# Godot MCP

通过 MCP（模型上下文协议）将 AI 助手直接连接到 Godot 4 编辑器，提供 **216 个工具**，覆盖游戏开发的方方面面。

## 架构

```
AI 助手 ←—stdio/MCP—→ Node.js 服务器 ←—WebSocket:6505—→ Godot 编辑器插件
```

- **实时连接**：WebSocket 长连接，即时响应，无文件轮询延迟
- **深度集成**：完全访问 Godot 编辑器 API、UndoRedo 系统、场景树
- **标准协议**：JSON-RPC 2.0，结构化错误码和修复建议
- **自动重连**：指数退避重连（1s → 2s → 4s → 最高 60s），编辑器重启后自动恢复
- **智能类型解析**：自动识别 `Vector2(100, 200)`、`#ff0000`、`Color(1,0,0)` 等格式

## 快速开始

### 1. 安装插件

将 `addons/godot_mcp/` 复制到你的 Godot 项目 `addons/` 目录下。

在 Godot 中启用：**项目 → 项目设置 → 插件 → Godot MCP → 启用**

### 2. 安装服务器

```bash
cd server
npm install
npm run build
```

### 3. 配置 MCP 客户端

在 `.mcp.json` 中添加：

```json
{
  "mcpServers": {
    "godot-mcp": {
      "command": "node",
      "args": ["路径/server/build/index.js"],
      "env": {
        "GODOT_MCP_PORT": "6505"
      }
    }
  }
}
```

### 4. 三种运行模式

| 模式 | 工具数 | 适用客户端 |
|------|--------|-----------|
| **完整模式**（默认） | 216 | Claude Code、Cline、VS Code Copilot、Cursor、Roo Code |
| **精简模式**（`--lite`） | ~80 | Windsurf、JetBrains Junie、Gemini CLI |
| **最小模式**（`--minimal`） | ~35 | OpenCode、本地小模型 |

### 5. CLI 模式（可选）

不支持 MCP 的客户端可通过命令行直接调用：

```bash
node 路径/server/build/cli.js --help
node 路径/server/build/cli.js project info
node 路径/server/build/cli.js scene play
node 路径/server/build/cli.js node add --type CharacterBody3D --name Player
```

## 全部 216 个工具

### 项目管理（7）

| 工具 | 说明 |
|------|------|
| `get_project_info` | 获取项目名称、版本、视口、渲染器等信息 |
| `get_filesystem_tree` | 递归列出文件树，支持 glob 过滤和深度限制 |
| `search_files` | 按文件名模糊搜索项目文件 |
| `search_in_files` | 在项目文件内容中搜索文本 |
| `get_project_settings` | 读取 project.godot 配置项 |
| `set_project_setting` | 通过编辑器 API 安全修改项目配置 |
| `uid_to_project_path` | UID 转 res:// 路径 |
| `project_path_to_uid` | res:// 路径转 UID |

### 场景管理（15）

| 工具 | 说明 |
|------|------|
| `get_scene_tree` | 获取当前编辑场景的完整节点树 |
| `get_scene_file_content` | 读取 .tscn 文件原始内容 |
| `create_scene` | 创建新场景文件 |
| `open_scene` | 在编辑器中打开场景 |
| `close_scene` | 关闭场景标签页 |
| `get_open_scenes` | 列出所有打开的场景 |
| `get_current_scene` | 获取当前活动场景信息 |
| `switch_scene` | 切换到指定场景标签页 |
| `delete_scene` | 删除场景文件 |
| `add_scene_instance` | 将场景作为子节点实例化 |
| `play_scene` | 运行场景（主场景/当前场景/指定场景） |
| `stop_scene` | 停止正在运行的游戏 |
| `save_scene` | 保存当前场景到磁盘 |
| `save_all_scenes` | 保存所有打开的场景 |
| `get_scene_exports` | 获取场景中所有节点的导出变量 |

### 节点操作（16）

| 工具 | 说明 |
|------|------|
| `add_node` | 添加节点，支持类型、名称、初始属性 |
| `delete_node` | 删除节点（支持撤销） |
| `duplicate_node` | 复制节点及其子节点 |
| `move_node` | 移动/重新设置父节点 |
| `update_property` | 设置任意属性（自动类型解析） |
| `get_node_properties` | 获取节点所有属性 |
| `add_resource` | 为节点添加资源（碰撞形状、材质等） |
| `set_anchor_preset` | 设置 Control 节点锚点预设 |
| `rename_node` | 重命名节点 |
| `connect_signal` | 连接节点信号到目标方法 |
| `disconnect_signal` | 断开信号连接 |
| `get_node_groups` | 获取节点所属的组 |
| `set_node_groups` | 设置节点所属的组 |
| `find_nodes_in_group` | 查找组内所有节点 |
| `add_skeleton_polygon_2d` | 在骨骼上添加 SkeletonPolygon2D |
| `set_skeleton_polygon_polygon` | 设置骨骼多边形顶点 |

### 脚本编辑（7）

| 工具 | 说明 |
|------|------|
| `list_scripts` | 列出项目中所有 GDScript 文件 |
| `read_script` | 读取脚本文件内容 |
| `create_script` | 创建新脚本，支持类名和继承 |
| `edit_script` | 编辑脚本（搜索替换或完整替换） |
| `attach_script` | 将脚本附加到节点 |
| `get_open_scripts` | 获取编辑器中打开的脚本列表 |
| `validate_script` | 验证脚本语法错误 |

### 编辑器工具（15）

| 工具 | 说明 |
|------|------|
| `get_editor_errors` | 获取编辑器错误和堆栈信息 |
| `get_output_log` | 获取输出面板内容 |
| `get_editor_screenshot` | 截取编辑器视口截图 |
| `get_game_screenshot` | 截取运行中的游戏画面 |
| `execute_editor_script` | 在编辑器上下文中执行 GDScript |
| `clear_output` | 清除输出面板 |
| `reload_plugin` | 重新加载 MCP 插件 |
| `reload_project` | 重新扫描文件系统并重载脚本 |
| `get_signals` | 获取节点所有信号及连接信息 |
| `set_auto_dismiss` | 设置编辑器弹窗自动关闭 |
| `get_editor_camera` | 获取编辑器 3D 相机信息 |
| `set_editor_camera` | 设置编辑器 3D 相机位置/旋转/FOV |
| `get_selected_nodes` | 获取编辑器中当前选中的节点列表 |
| `set_selected_nodes` | 设置编辑器中选中的节点 |

### 输入模拟（8）

| 工具 | 说明 |
|------|------|
| `simulate_key` | 模拟键盘按键（支持 Shift/Ctrl/Alt 修饰键） |
| `simulate_mouse_click` | 模拟鼠标点击（支持双击、自动释放） |
| `simulate_mouse_move` | 模拟鼠标移动（绝对/相对） |
| `simulate_action` | 模拟 Godot InputMap 动作 |
| `simulate_sequence` | 按序列执行多个输入事件 |
| `get_input_actions` | 列出所有输入动作 |
| `set_input_action` | 创建或修改输入动作 |
| `remove_input_action` | 删除输入动作 |

### 运行时调试（25）

| 工具 | 说明 |
|------|------|
| `get_game_scene_tree` | 获取运行中游戏的场景树 |
| `get_game_node_properties` | 获取运行中节点的属性值 |
| `set_game_node_property` | 设置运行中节点的属性值 |
| `execute_game_script` | 在游戏上下文中执行 GDScript |
| `capture_frames` | 连续截取多帧画面 |
| `monitor_properties` | 监控属性值随时间变化 |
| `start_recording` | 开始录制输入操作 |
| `stop_recording` | 停止录制输入操作 |
| `replay_recording` | 重放录制的输入 |
| `find_nodes_by_script` | 按脚本类型查找运行中的节点 |
| `get_autoload` | 获取自动加载单例的属性 |
| `batch_get_properties` | 批量获取多个节点的属性 |
| `find_ui_elements` | 查找游戏中的 UI 元素 |
| `click_button_by_text` | 通过文本内容点击按钮 |
| `wait_for_node` | 等待节点出现 |
| `find_nearby_nodes` | 查找附近位置的节点 |
| `navigate_to` | 通过导航网格寻路到目标位置 |
| `move_to` | 自动控制角色移动到目标 |
| `watch_signals` | 监听节点信号发射 |
| `wait_for_game_event` | 等待游戏事件（错误、停止、暂停） |
| `play_animation` | 播放 AnimationPlayer 动画 |
| `pause_animation` | 暂停 AnimationPlayer 动画 |
| `stop_animation` | 停止 AnimationPlayer 动画 |
| `seek_animation` | 跳转动画到指定时间 |
| `get_audio_player_status` | 获取运行时音频播放器状态 |

### 动画系统（6）

| 工具 | 说明 |
|------|------|
| `list_animations` | 列出 AnimationPlayer 中所有动画 |
| `create_animation` | 创建新动画 |
| `add_animation_track` | 添加轨道（值/位置/旋转/缩放/方法/贝塞尔） |
| `set_animation_keyframe` | 在轨道中插入关键帧 |
| `get_animation_info` | 获取动画详细信息（所有轨道和关键帧） |
| `remove_animation` | 删除动画 |

### 动画树与状态机（8）

| 工具 | 说明 |
|------|------|
| `create_animation_tree` | 创建 AnimationTree 节点 |
| `get_animation_tree_structure` | 获取动画树结构 |
| `set_tree_parameter` | 设置动画树参数 |
| `add_state_machine_state` | 添加状态机状态 |
| `remove_state_machine_state` | 删除状态机状态 |
| `add_state_machine_transition` | 添加状态间转换 |
| `remove_state_machine_transition` | 删除状态转换 |
| `set_blend_tree_node` | 配置混合树节点 |

### TileMap（6）

| 工具 | 说明 |
|------|------|
| `tilemap_set_cell` | 设置单个瓦片 |
| `tilemap_fill_rect` | 填充矩形区域瓦片 |
| `tilemap_get_cell` | 获取指定格子的瓦片数据 |
| `tilemap_clear` | 清除所有瓦片 |
| `tilemap_get_info` | 获取 TileMap 和 TileSet 信息 |
| `tilemap_get_used_cells` | 获取已使用的格子列表 |

### 主题与 UI（7）

| 工具 | 说明 |
|------|------|
| `create_theme` | 创建 Theme 资源文件 |
| `setup_control` | 配置 Control 节点的锚点、尺寸标志等 |
| `set_anchor_preset` | 设置锚点预设 |
| `set_theme_color` | 设置主题颜色覆盖 |
| `set_theme_constant` | 设置主题常量覆盖 |
| `set_theme_font_size` | 设置主题字体大小覆盖 |
| `set_theme_stylebox` | 设置 StyleBoxFlat 覆盖 |
| `get_theme_info` | 获取主题覆盖信息 |

### 富文本（5）

| 工具 | 说明 |
|------|------|
| `add_rich_text_label` | 添加 RichTextLabel 节点 |
| `set_rich_text` | 设置文本内容（支持 BBCode） |
| `append_rich_text` | 追加文本 |
| `clear_rich_text` | 清除文本 |
| `get_rich_text` | 获取当前文本内容 |

### 形状绘制（7）

| 工具 | 说明 |
|------|------|
| `add_line2d` | 添加 Line2D 节点 |
| `set_line2d_points` | 设置 Line2D 点列表 |
| `add_polygon2d` | 添加 Polygon2D 节点 |
| `set_polygon2d_points` | 设置 Polygon2D 顶点列表 |
| `add_curve2d` | 创建 Curve2D 资源 |
| `add_path2d` | 添加 Path2D 节点 |
| `add_path3d` | 添加 Path3D 节点 |

### 场景模板（8）

| 工具 | 说明 |
|------|------|
| `create_player_scene_2d` | 创建 2D 玩家场景模板 |
| `create_player_scene_3d` | 创建 3D 玩家场景模板 |
| `create_enemy_scene_2d` | 创建 2D 敌人场景模板 |
| `create_enemy_scene_3d` | 创建 3D 敌人场景模板 |
| `create_level_scene_2d` | 创建 2D 关卡场景模板 |
| `create_level_scene_3d` | 创建 3D 关卡场景模板 |
| `create_menu_scene` | 创建主菜单场景模板 |
| `create_ui_scene` | 创建 UI 场景模板 |

### 定时器与补间（5）

| 工具 | 说明 |
|------|------|
| `add_timer` | 添加 Timer 节点 |
| `start_timer` | 启动定时器（运行时） |
| `stop_timer` | 停止定时器（运行时） |
| `create_tween` | 创建 Tween 动画（生成 GDScript 代码） |
| `tween_property` | 生成属性 Tween 代码片段 |

### 性能分析（2）

| 工具 | 说明 |
|------|------|
| `get_performance_monitors` | 获取所有性能监控（FPS、内存、物理等） |
| `get_editor_performance` | 快速性能摘要 |

### 批量操作（9）

| 工具 | 说明 |
|------|------|
| `find_nodes_by_type` | 按类型查找所有节点 |
| `find_signal_connections` | 查找场景中所有信号连接 |
| `batch_set_property` | 批量设置同类型节点的属性 |
| `batch_add_nodes` | 批量添加多个节点 |
| `find_node_references` | 在项目文件中搜索节点引用 |
| `get_scene_dependencies` | 获取场景资源依赖 |
| `cross_scene_set_property` | 跨场景设置属性 |
| `find_script_references` | 查找脚本/资源的引用位置 |
| `detect_circular_dependencies` | 检测场景循环依赖 |

### 着色器（6）

| 工具 | 说明 |
|------|------|
| `create_shader` | 创建着色器文件 |
| `read_shader` | 读取着色器内容 |
| `edit_shader` | 编辑着色器（搜索替换） |
| `assign_shader_material` | 为节点分配 ShaderMaterial |
| `set_shader_param` | 设置着色器参数 |
| `get_shader_params` | 获取所有着色器参数 |

### 导出（3）

| 工具 | 说明 |
|------|------|
| `list_export_presets` | 列出导出预设 |
| `export_project` | 获取导出命令 |
| `get_export_info` | 获取导出相关信息 |

### 资源管理（6）

| 工具 | 说明 |
|------|------|
| `read_resource` | 读取 .tres 资源属性 |
| `edit_resource` | 编辑资源文件属性 |
| `create_resource` | 创建新资源文件 |
| `get_resource_preview` | 获取资源预览缩略图 |
| `add_autoload` | 注册自动加载单例 |
| `remove_autoload` | 删除自动加载单例 |

### 物理系统（6）

| 工具 | 说明 |
|------|------|
| `setup_physics_body` | 配置物理体属性（质量、摩擦、弹性等） |
| `setup_collision` | 添加碰撞形状（矩形/圆形/胶囊/球/盒子等） |
| `set_physics_layers` | 设置碰撞层和掩码 |
| `get_physics_layers` | 获取碰撞层和掩码信息 |
| `get_collision_info` | 获取碰撞形状详情 |
| `add_raycast` | 添加 RayCast2D/3D 节点 |

### 3D 场景（6）

| 工具 | 说明 |
|------|------|
| `add_mesh_instance` | 添加 MeshInstance3D（盒子/球/圆柱/胶囊等基本体） |
| `setup_camera_3d` | 配置 Camera3D 属性 |
| `setup_lighting` | 添加/配置灯光（方向光/点光/聚光） |
| `setup_environment` | 配置 WorldEnvironment（天空/雾/辉光/SSAO） |
| `add_gridmap` | 设置 GridMap 节点 |
| `set_material_3d` | 设置 StandardMaterial3D 属性（颜色/金属度/粗糙度等） |

### 粒子系统（8）

| 工具 | 说明 |
|------|------|
| `create_particles` | 创建 GPU 粒子（2D/3D） |
| `create_cpu_particles` | 创建 CPU 粒子（不依赖 GPU） |
| `set_particle_material` | 配置 GPU 粒子材质 |
| `set_cpu_particle_material` | 配置 CPU 粒子属性 |
| `set_particle_color_gradient` | 设置粒子颜色渐变 |
| `apply_particle_preset` | 应用 GPU 粒子预设（火焰/烟雾/火花/雨/雪等） |
| `apply_cpu_particle_preset` | 应用 CPU 粒子预设 |
| `get_particle_info` | 获取粒子系统详情 |

### 导航系统（5）

| 工具 | 说明 |
|------|------|
| `setup_navigation_region` | 配置 NavigationRegion（2D/3D） |
| `setup_navigation_agent` | 配置导航代理（速度/半径/避障） |
| `bake_navigation_mesh` | 烘焙导航网格 |
| `set_navigation_layers` | 设置导航层 |
| `get_navigation_info` | 获取导航设置信息 |

### 音频系统（6）

| 工具 | 说明 |
|------|------|
| `add_audio_player` | 添加音频播放器（AudioStreamPlayer/2D/3D） |
| `add_audio_bus` | 添加音频总线 |
| `add_audio_bus_effect` | 添加音频总线效果（混响/延迟/压缩器等） |
| `set_audio_bus` | 配置音频总线属性（音量/静音/独奏） |
| `get_audio_bus_layout` | 获取音频总线布局 |
| `get_audio_info` | 获取音频节点信息 |

### 分析与搜索（5）

| 工具 | 说明 |
|------|------|
| `analyze_scene_complexity` | 分析场景性能复杂度 |
| `analyze_signal_flow` | 映射信号连接流程 |
| `find_unused_resources` | 查找未引用的资源 |
| `detect_circular_dependencies` | 检测场景循环依赖 |
| `get_project_statistics` | 获取项目统计信息 |

### 测试与 QA（6）

| 工具 | 说明 |
|------|------|
| `run_test_scenario` | 运行自动化测试场景 |
| `assert_node_state` | 断言节点属性值 |
| `assert_screen_text` | 断言屏幕显示文本 |
| `compare_screenshots` | 对比两张截图 |
| `run_stress_test` | 运行性能压力测试 |
| `get_test_report` | 获取测试结果报告 |

### 调试（4）

| 工具 | 说明 |
|------|------|
| `set_breakpoint` | 设置断点 |
| `clear_breakpoint` | 清除断点 |
| `list_breakpoints` | 列出所有断点 |
| `clear_all_breakpoints` | 清除所有断点 |

## 环境要求

- Godot 4.4+（已测试 4.6）
- Node.js 18+
- 任意支持 MCP 的 AI 客户端

## 许可

MIT License - 详见 [LICENSE](LICENSE) 文件。
