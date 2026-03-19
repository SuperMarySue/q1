/**
 * UI系统
 */
class UI {
    constructor(scene) {
        this.scene = scene;
        
        // 创建UI容器（固定在屏幕上）
        this.container = scene.add.container(0, 0);
        this.container.setScrollFactor(0);
        
        // 字体配置
        this.fontLarge = { fontSize: '32px', fill: '#ffffff' };
        this.fontMedium = { fontSize: '24px', fill: '#ffffff' };
        this.fontSmall = { fontSize: '16px', fill: '#ffffff' };
        
        this.createHUD();
    }
    
    createHUD() {
        const width = this.scene.cameras.main.width;
        const height = this.scene.cameras.main.height;
        
        // 顶部信息栏背景
        this.topBar = this.scene.add.rectangle(width/2, 25, width, 50, 0x404040, 0.8);
        this.container.add(this.topBar);
        
        // 分数
        this.scoreText = this.scene.add.text(20, 10, 'Score: 0', this.fontMedium);
        this.container.add(this.scoreText);
        
        // 资源数量
        this.resourceText = this.scene.add.text(250, 10, 'Resources: 0/1000', this.fontMedium);
        this.container.add(this.resourceText);
        
        // 燃料量
        this.fuelText = this.scene.add.text(550, 10, 'Fuel: 100', this.fontMedium);
        this.container.add(this.fuelText);
        
        // 当前星系
        this.galaxyText = this.scene.add.text(750, 10, 'Galaxy: 1/3', this.fontMedium);
        this.container.add(this.galaxyText);
        
        // 左侧状态栏
        this.createStatusBars();
        
        // 右侧小地图
        this.createMinimap();
        
        // 底部武器栏
        this.createWeaponBar();
    }
    
    createStatusBars() {
        const x = 20;
        let y = 80;
        
        // 生命值条
        this.healthBar = this.createBar(x, y, 180, 20, COLORS.RED, 'Health');
        y += 35;
        
        // 护盾条
        this.shieldBar = this.createBar(x, y, 180, 20, COLORS.CYAN, 'Shield');
        y += 35;
        
        // 能量条
        this.energyBar = this.createBar(x, y, 180, 20, COLORS.BLUE, 'Energy');
        y += 50;
        
        // 升级信息
        this.speedText = this.scene.add.text(x, y, 'Speed Lv.1', this.fontSmall);
        this.container.add(this.speedText);
        y += 25;
        
        this.weaponText = this.scene.add.text(x, y, 'Weapon Lv.1', this.fontSmall);
        this.container.add(this.weaponText);
        y += 25;
        
        this.shieldLevelText = this.scene.add.text(x, y, 'Shield Lv.1', this.fontSmall);
        this.container.add(this.shieldLevelText);
    }
    
    createBar(x, y, width, height, color, label) {
        const container = this.scene.add.container(x, y);
        
        // 背景
        const bg = this.scene.add.rectangle(0, 0, width, height, COLORS.GRAY);
        bg.setOrigin(0, 0);
        container.add(bg);
        
        // 填充
        const fill = this.scene.add.rectangle(0, 0, width, height, color);
        fill.setOrigin(0, 0);
        container.add(fill);
        
        // 边框
        const border = this.scene.add.rectangle(0, 0, width, height);
        border.setOrigin(0, 0);
        border.setStrokeStyle(2, COLORS.WHITE);
        container.add(border);
        
        // 标签
        const labelText = this.scene.add.text(5, 2, `${label}: 100%`, this.fontSmall);
        container.add(labelText);
        
        this.container.add(container);
        
        return { container, fill, labelText, width };
    }
    
    createMinimap() {
        const width = this.scene.cameras.main.width;
        const mapSize = 150;
        const x = width - mapSize - 20;
        const y = 70;
        
        // 背景
        this.minimapBg = this.scene.add.rectangle(
            x + mapSize/2, y + mapSize/2, mapSize, mapSize, 0x404040, 0.8
        );
        this.minimapBg.setStrokeStyle(2, COLORS.GRAY);
        this.container.add(this.minimapBg);
        
        // 玩家位置（中心）
        this.minimapPlayer = this.scene.add.circle(x + mapSize/2, y + mapSize/2, 5, COLORS.CYAN);
        this.container.add(this.minimapPlayer);
        
        // 敌人数量
        this.enemyText = this.scene.add.text(x, y + mapSize + 10, 'Enemies: 0', this.fontSmall);
        this.container.add(this.enemyText);
    }
    
    createWeaponBar() {
        const width = this.scene.cameras.main.width;
        const height = this.scene.cameras.main.height;
        const slotSize = 50;
        const slotSpacing = 60;
        const startX = width / 2 - slotSpacing;
        const y = height - 70;
        
        this.weaponSlots = [];
        
        for (let i = 0; i < 3; i++) {
            const x = startX + i * slotSpacing;
            
            // 槽背景
            const color = i === 0 ? COLORS.YELLOW : COLORS.GRAY;
            const slot = this.scene.add.rectangle(x + slotSize/2, y + slotSize/2, slotSize, slotSize, color);
            slot.setStrokeStyle(2, COLORS.WHITE);
            this.container.add(slot);
            
            // 武器图标
            let label;
            if (i === 0) {
                // 激光武器图标
                const icon = this.scene.add.line(x + slotSize/2, y + slotSize/2, -15, 0, 15, 0, COLORS.WHITE);
                icon.setLineWidth(3);
                this.container.add(icon);
                label = this.scene.add.text(x + 5, y + slotSize + 5, 'Laser', this.fontSmall);
            } else {
                label = this.scene.add.text(x + 10, y + slotSize + 5, 'Lock', { fontSize: '16px', fill: '#808080' });
            }
            this.container.add(label);
            
            this.weaponSlots.push({ slot, label });
        }
    }
    
    update() {
        const player = this.scene.player;
        
        // 更新顶部信息
        this.scoreText.setText(`Score: ${this.scene.score}`);
        this.resourceText.setText(`Resources: ${player.resources}/${TARGET_RESOURCES}`);
        
        const fuelColor = player.fuel > 30 ? '#00ff00' : '#ff0000';
        this.fuelText.setStyle({ fontSize: '24px', fill: fuelColor });
        this.fuelText.setText(`Fuel: ${Math.floor(player.fuel)}`);
        
        this.galaxyText.setText(`Galaxy: ${this.scene.currentGalaxy}/${NUM_GALAXIES}`);
        
        // 更新状态条
        this.updateBar(this.healthBar, player.health, player.maxHealth, 'Health');
        this.updateBar(this.shieldBar, player.shield, player.maxShield, 'Shield');
        this.updateBar(this.energyBar, player.energy, player.maxEnergy, 'Energy');
        
        // 更新升级信息
        this.speedText.setText(`Speed Lv.${player.speedLevel}`);
        this.weaponText.setText(`Weapon Lv.${player.weaponLevel}`);
        this.shieldLevelText.setText(`Shield Lv.${player.shieldLevel}`);
        
        // 更新敌人数量
        const enemyCount = this.scene.enemies.countActive();
        this.enemyText.setText(`Enemies: ${enemyCount}`);
    }
    
    updateBar(bar, current, max, label) {
        const pct = current / max;
        bar.fill.setDisplaySize(bar.width * pct, bar.fill.height);
        bar.labelText.setText(`${label}: ${Math.floor(pct * 100)}%`);
    }
}

/**
 * 主菜单场景
 */
class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }
    
    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        // 星空背景
        this.createStarfield();
        
        // 标题
        const title = this.add.text(width/2, 150, 'SPACE EXPLORER', {
            fontSize: '64px',
            fill: '#00ffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // 菜单选项
        this.menuOptions = ['Start Game', 'How to Play', 'Quit'];
        this.selectedIndex = 0;
        this.menuTexts = [];
        
        this.menuOptions.forEach((option, index) => {
            const text = this.add.text(width/2, 300 + index * 60, option, {
                fontSize: '32px',
                fill: index === 0 ? '#ffff00' : '#ffffff'
            }).setOrigin(0.5);
            this.menuTexts.push(text);
        });
        
        // 输入
        this.input.keyboard.on('keydown-UP', () => this.changeSelection(-1));
        this.input.keyboard.on('keydown-DOWN', () => this.changeSelection(1));
        this.input.keyboard.on('keydown-ENTER', () => this.selectOption());
    }
    
    createStarfield() {
        for (let i = 0; i < 100; i++) {
            const x = Phaser.Math.Between(0, this.cameras.main.width);
            const y = Phaser.Math.Between(0, this.cameras.main.height);
            const size = Phaser.Math.Between(1, 3);
            const alpha = Phaser.Math.FloatBetween(0.3, 1);
            this.add.circle(x, y, size, COLORS.WHITE, alpha);
        }
    }
    
    changeSelection(delta) {
        this.menuTexts[this.selectedIndex].setStyle({ fill: '#ffffff' });
        this.selectedIndex = (this.selectedIndex + delta + this.menuOptions.length) % this.menuOptions.length;
        this.menuTexts[this.selectedIndex].setStyle({ fill: '#ffff00' });
    }
    
    selectOption() {
        switch (this.selectedIndex) {
            case 0: // Start Game
                this.scene.start('GameScene');
                break;
            case 1: // How to Play
                this.scene.start('HowToPlayScene');
                break;
            case 2: // Quit
                // 在浏览器中无法真正退出，可以关闭窗口或跳转
                window.close();
                break;
        }
    }
}

/**
 * 操作说明场景
 */
class HowToPlayScene extends Phaser.Scene {
    constructor() {
        super({ key: 'HowToPlayScene' });
    }
    
    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        // 背景
        this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.9);
        
        // 标题
        this.add.text(width/2, 80, 'HOW TO PLAY', {
            fontSize: '48px',
            fill: '#00ffff'
        }).setOrigin(0.5);
        
        // 说明内容
        const instructions = [
            '',
            'CONTROLS:',
            'WASD / Arrow Keys - Move ship',
            'SPACE - Fire laser weapon',
            'SHIFT - Boost (consumes fuel)',
            'CTRL - Brake / Emergency stop',
            'E - Interact with stations/resources',
            'P - Pause game',
            '',
            'OBJECTIVES:',
            '- Explore 3 galaxies',
            '- Collect 1000 resources',
            '- Defeat each galaxy\'s BOSS',
            '- Reach the Unknown Frontier',
            '',
            'TIPS:',
            '- Collect fuel to boost',
            '- Upgrade your ship at stations',
            '- Destroy asteroids for resources',
            '- Watch your shield and health!',
            '',
            'Press ESC to return'
        ];
        
        let y = 130;
        instructions.forEach(line => {
            const isHeader = line.endsWith(':');
            const text = this.add.text(width/2, y, line, {
                fontSize: isHeader ? '24px' : '18px',
                fill: isHeader ? '#ffff00' : '#ffffff'
            }).setOrigin(0.5);
            y += isHeader ? 30 : 25;
        });
        
        // 返回
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.start('MenuScene');
        });
    }
}

/**
 * 暂停场景
 */
class PauseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PauseScene' });
    }
    
    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        // 半透明背景
        this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.7);
        
        // 标题
        this.add.text(width/2, 200, 'PAUSED', {
            fontSize: '64px',
            fill: '#00ffff'
        }).setOrigin(0.5);
        
        // 选项
        this.add.text(width/2, 350, 'Press P to Resume', {
            fontSize: '32px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.add.text(width/2, 400, 'Press ESC for Menu', {
            fontSize: '32px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        // 输入
        this.input.keyboard.on('keydown-P', () => {
            this.scene.get('GameScene').state = STATE_PLAYING;
            this.scene.stop();
        });
        
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.stop('GameScene');
            this.scene.start('MenuScene');
        });
    }
}

/**
 * 游戏结束场景
 */
class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }
    
    create(data) {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        const won = data.won || false;
        const score = data.score || 0;
        
        // 半透明背景
        this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.8);
        
        // 标题
        const title = won ? 'VICTORY!' : 'GAME OVER';
        const titleColor = won ? '#00ff00' : '#ff0000';
        this.add.text(width/2, 200, title, {
            fontSize: '64px',
            fill: titleColor,
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // 消息
        const message = won 
            ? 'You have conquered the unknown frontier!' 
            : 'Your journey ends here...';
        this.add.text(width/2, 280, message, {
            fontSize: '28px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        // 分数
        this.add.text(width/2, 350, `Final Score: ${score}`, {
            fontSize: '36px',
            fill: '#ffff00'
        }).setOrigin(0.5);
        
        // 提示
        this.add.text(width/2, 450, 'Press R to restart or ESC for menu', {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        // 输入
        this.input.keyboard.on('keydown-R', () => {
            this.scene.stop('GameScene');
            this.scene.start('GameScene');
            this.scene.stop();
        });
        
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.stop('GameScene');
            this.scene.start('MenuScene');
            this.scene.stop();
        });
    }
}
