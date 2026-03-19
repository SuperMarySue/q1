# Space Explorer - 太空探索游戏

一款跨平台的2D太空探索游戏，玩家驾驶宇宙飞船在未知星系中探索，遭遇各种太空障碍和敌人，收集资源并升级飞船。

## 游戏特性

### 核心玩法
- **飞船控制**：使用 WASD/方向键控制移动，空格射击，Shift加速，Ctrl制动，E键交互
- **探索目标**：探索3个不同星系，收集1000单位资源，击败每个星系的BOSS
- **升级系统**：在空间站升级飞船的速度、武器威力和护盾强度

### 游戏机制
- **资源系统**：收集矿石、燃料、能量等资源
- **敌人AI**：敌人具有巡逻、追击、攻击、逃跑等智能行为
- **碰撞系统**：完整的飞船、敌人、子弹、小行星碰撞检测
- **粒子效果**：推进器尾焰、爆炸、护盾闪烁等视觉效果

### 技术实现
- **Pygame版本**：Python实现，适合桌面平台
- **Phaser.js版本**：HTML5 Canvas渲染，适合Web平台

## 项目结构

```
space_explorer/
├── pygame_version/          # Pygame (Python) 版本
│   ├── entities/            # 游戏实体
│   │   ├── spaceship.py     # 飞船类
│   │   ├── enemy.py         # 敌人类
│   │   ├── resource.py      # 资源类
│   │   └── particle.py      # 粒子效果
│   ├── systems/             # 游戏系统
│   │   ├── collision.py     # 碰撞检测
│   │   ├── camera.py        # 摄像机系统
│   │   ├── background.py    # 背景渲染
│   │   └── ui.py            # UI界面
│   ├── utils/               # 工具类
│   │   ├── constants.py     # 游戏常量
│   │   └── vector2d.py      # 2D向量
│   ├── game.py              # 主游戏类
│   └── requirements.txt     # Python依赖
├── phaser_version/          # Phaser.js (JavaScript) 版本
│   ├── js/                  # JavaScript文件
│   │   ├── constants.js     # 游戏常量
│   │   ├── Vector2D.js      # 2D向量
│   │   ├── Spaceship.js     # 飞船类
│   │   ├── Enemy.js         # 敌人类
│   │   ├── Resource.js      # 资源类
│   │   ├── UI.js            # UI界面
│   │   └── GameScene.js     # 游戏场景
│   └── index.html           # 游戏入口
├── run_pygame.bat           # 启动Pygame版本
├── run_phaser.bat           # 启动Phaser版本
└── README.md                # 项目说明
```

## 运行游戏

### Pygame版本 (Python)

1. 确保已安装Python 3.7+
2. 安装依赖：
   ```bash
   pip install pygame
   ```
3. 运行游戏：
   ```bash
   cd pygame_version
   python game.py
   ```
   或直接双击 `run_pygame.bat`

### Phaser.js版本 (Web)

1. 使用本地服务器运行（推荐）：
   ```bash
   cd phaser_version
   python -m http.server 8000
   ```
   然后访问 http://localhost:8000/

2. 或直接双击 `run_phaser.bat`

3. 也可以直接用浏览器打开 `phaser_version/index.html`

## 操作说明

| 按键 | 功能 |
|------|------|
| W / ↑ | 前进 |
| S / ↓ | 后退 |
| A / ← | 左转 |
| D / → | 右转 |
| 空格 | 发射激光 |
| Shift | 加速（消耗燃料） |
| Ctrl | 制动 |
| E | 与空间站交互/升级 |
| P | 暂停游戏 |
| ESC | 返回菜单 |

## 游戏目标

1. **探索星系**：穿越3个不同的星系
2. **收集资源**：收集1000单位资源
3. **击败BOSS**：每个星系都有强大的BOSS等待挑战
4. **升级飞船**：在空间站升级速度、武器和护盾
5. **最终胜利**：到达"未知边境"完成探索

## 技术亮点

### 状态机设计
- 飞船状态：正常、加速、减速、转向、攻击
- 敌人AI状态：巡逻、追击、攻击、逃跑
- 游戏状态：菜单、游戏中、暂停、游戏结束、胜利

### 渲染系统
- 视差滚动背景（恒星、星云）
- 粒子效果系统（推进器、爆炸、火花）
- 动态UI界面（血条、护盾、小地图）
- 星系跃迁特效

### 物理系统
- 基于向量的移动系统
- 圆形/矩形碰撞检测
- 速度衰减和惯性模拟

## 开发信息

- **版本**：1.0.0
- **开发语言**：Python (Pygame) / JavaScript (Phaser.js)
- **许可证**：MIT

## 致谢

感谢Pygame和Phaser.js开发团队提供的优秀游戏开发框架！
