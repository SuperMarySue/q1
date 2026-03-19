/**
 * 主游戏场景
 */
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }
    
    preload() {
        // 创建粒子纹理
        const graphics = this.add.graphics();
        graphics.fillStyle(COLORS.WHITE, 1);
        graphics.fillCircle(4, 4, 4);
        graphics.generateTexture('particle', 8, 8);
        graphics.destroy();
    }
    
    create() {
        // 初始化游戏状态
        this.state = STATE_PLAYING;
        this.currentGalaxy = 1;
        this.galaxyCleared = false;
        this.warping = false;
        this.warpProgress = 0;
        this.score = 0;
        
        // 创建背景
        this.createBackground();
        
        // 创建玩家
        this.player = new Spaceship(this, 0, 0);
        
        // 摄像机跟随
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setBounds(-2000, -2000, 4000, 4000);
        
        // 输入控制
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys({
            W: Phaser.Input.Keyboard.KeyCodes.W,
            A: Phaser.Input.Keyboard.KeyCodes.A,
            S: Phaser.Input.Keyboard.KeyCodes.S,
            D: Phaser.Input.Keyboard.KeyCodes.D,
            SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
            SHIFT: Phaser.Input.Keyboard.KeyCodes.SHIFT,
            CTRL: Phaser.Input.Keyboard.KeyCodes.CTRL,
            E: Phaser.Input.Keyboard.KeyCodes.E,
            P: Phaser.Input.Keyboard.KeyCodes.P,
            ESC: Phaser.Input.Keyboard.KeyCodes.ESC
        });
        
        // 游戏对象组
        this.bullets = this.add.group({ classType: Bullet });
        this.enemyBullets = this.add.group({ classType: EnemyBullet });
        this.enemies = this.add.group({ classType: Enemy });
        this.resources = this.add.group({ classType: Resource });
        this.asteroids = this.add.group({ classType: Asteroid });
        
        // 生成星系内容
        this.spawnGalaxyContent();
        
        // 碰撞检测
        this.setupCollisions();
        
        // UI
        this.ui = new UI(this);
        
        // 粒子效果管理器
        this.explosionParticles = this.add.particles(0, 0, 'particle', {
            speed: { min: 50, max: 200 },
            scale: { start: 1, end: 0 },
            blendMode: 'ADD',
            lifespan: 500,
            tint: [COLORS.ORANGE, COLORS.YELLOW, COLORS.RED],
            emitting: false
        });
        
        // 生成计时器
        this.spawnTimer = 0;
        this.resourceSpawnTimer = 0;
    }
    
    createBackground() {
        // 创建星空背景
        this.stars = [];
        for (let layer = 0; layer < 3; layer++) {
            const numStars = 100 - layer * 20;
            for (let i = 0; i < numStars; i++) {
                const x = Phaser.Math.Between(-2000, 4000);
                const y = Phaser.Math.Between(-2000, 4000);
                const size = Phaser.Math.Between(1, 3);
                const alpha = Phaser.Math.FloatBetween(0.5, 1);
                
                const star = this.add.circle(x, y, size, COLORS.WHITE, alpha);
                star.setScrollFactor(0.1 * (layer + 1));
                this.stars.push({
                    sprite: star,
                    baseAlpha: alpha,
                    twinkleSpeed: Phaser.Math.FloatBetween(1, 3),
                    twinkleOffset: Math.random() * Math.PI * 2
                });
            }
        }
        
        // 星云
        this.nebulas = [];
        const nebulaColors = [0x643296, 0x326496, 0x963264];
        for (let i = 0; i < 5; i++) {
            const x = Phaser.Math.Between(-1500, 3500);
            const y = Phaser.Math.Between(-1500, 3500);
            const radius = Phaser.Math.Between(100, 300);
            const color = Phaser.Utils.Array.GetRandom(nebulaColors);
            
            const nebula = this.add.circle(x, y, radius, color, 0.2);
            nebula.setScrollFactor(0.05);
            this.nebulas.push(nebula);
        }
    }
    
    spawnGalaxyContent() {
        // 生成小行星
        for (let i = 0; i < 10 + this.currentGalaxy * 5; i++) {
            const x = Phaser.Math.Between(-1500, 1500);
            const y = Phaser.Math.Between(-1500, 1500);
            const size = Phaser.Utils.Array.GetRandom(['small', 'medium', 'large']);
            const asteroid = new Asteroid(this, x, y, size);
            this.asteroids.add(asteroid);
        }
        
        // 生成初始资源
        for (let i = 0; i < 15; i++) {
            this.spawnResource();
        }
        
        // 生成敌人
        const numScouts = 5 + this.currentGalaxy * 3;
        const numFighters = 3 + this.currentGalaxy * 2;
        
        for (let i = 0; i < numScouts; i++) {
            const x = Phaser.Math.Between(-1200, 1200);
            const y = Phaser.Math.Between(-1200, 1200);
            const enemy = new Enemy(this, x, y, ENEMY_SCOUT);
            this.enemies.add(enemy);
        }
        
        for (let i = 0; i < numFighters; i++) {
            const x = Phaser.Math.Between(-1200, 1200);
            const y = Phaser.Math.Between(-1200, 1200);
            const enemy = new Enemy(this, x, y, ENEMY_FIGHTER);
            this.enemies.add(enemy);
        }
        
        // 生成BOSS
        const bossX = Phaser.Utils.Array.GetRandom([-1000, 1000]);
        const bossY = Phaser.Utils.Array.GetRandom([-1000, 1000]);
        const boss = new Enemy(this, bossX, bossY, ENEMY_BOSS);
        this.enemies.add(boss);
        
        // 生成空间站
        const stationX = Phaser.Math.Between(-800, 800);
        const stationY = Phaser.Math.Between(-800, 800);
        this.station = new SpaceStation(this, stationX, stationY);
    }
    
    spawnResource() {
        const x = Phaser.Math.Between(-1500, 1500);
        const y = Phaser.Math.Between(-1500, 1500);
        const type = Phaser.Utils.Array.GetRandom([RESOURCE_ORE, RESOURCE_FUEL, RESOURCE_ENERGY]);
        const resource = new Resource(this, x, y, type);
        this.resources.add(resource);
    }
    
    setupCollisions() {
        // 子弹击中敌人
        this.physics.add.overlap(this.bullets, this.enemies, (bullet, enemy) => {
            enemy.takeDamage(bullet.damage);
            bullet.destroy();
            
            if (!enemy.isAlive()) {
                this.createExplosion(enemy.x, enemy.y, enemy.color);
                enemy.destroy();
                
                // 增加分数
                if (enemy.enemyType === ENEMY_SCOUT) this.score += 50;
                else if (enemy.enemyType === ENEMY_FIGHTER) this.score += 100;
                else this.score += 500;
            }
        });
        
        // 敌人子弹击中玩家
        this.physics.add.overlap(this.enemyBullets, this.player, (bullet, player) => {
            player.takeDamage(bullet.damage);
            bullet.destroy();
        });
        
        // 玩家撞击敌人
        this.physics.add.overlap(this.player, this.enemies, (player, enemy) => {
            player.takeDamage(enemy.damage);
            
            // 推开敌人
            const angle = Phaser.Math.Angle.Between(player.x, player.y, enemy.x, enemy.y);
            enemy.setVelocity(Math.cos(angle) * 200, Math.sin(angle) * 200);
        });
        
        // 收集资源
        this.physics.add.overlap(this.player, this.resources, (player, resource) => {
            resource.collect(player);
        });
        
        // 玩家撞击小行星
        this.physics.add.overlap(this.player, this.asteroids, (player, asteroid) => {
            player.takeDamage(asteroid.damage);
            
            // 推开小行星
            const angle = Phaser.Math.Angle.Between(player.x, player.y, asteroid.x, asteroid.y);
            asteroid.setVelocity(Math.cos(angle) * 100, Math.sin(angle) * 100);
        });
        
        // 子弹击中小行星
        this.physics.add.overlap(this.bullets, this.asteroids, (bullet, asteroid) => {
            asteroid.takeDamage(bullet.damage);
            bullet.destroy();
            
            if (!asteroid.isAlive()) {
                this.createExplosion(asteroid.x, asteroid.y, 0x808080);
                
                // 分裂
                if (asteroid.size === 'large') {
                    this.asteroids.add(new Asteroid(this, asteroid.x + 20, asteroid.y + 20, 'medium'));
                    this.asteroids.add(new Asteroid(this, asteroid.x - 20, asteroid.y - 20, 'medium'));
                } else if (asteroid.size === 'medium') {
                    this.asteroids.add(new Asteroid(this, asteroid.x + 10, asteroid.y + 10, 'small'));
                    this.asteroids.add(new Asteroid(this, asteroid.x - 10, asteroid.y - 10, 'small'));
                }
                
                asteroid.destroy();
            }
        });
    }
    
    createExplosion(x, y, color) {
        this.explosionParticles.emitParticleAt(x, y, 20);
    }
    
    createCollectEffect(x, y, color) {
        // 收集特效
        const particles = this.add.particles(x, y, 'particle', {
            speed: { min: 30, max: 80 },
            scale: { start: 0.8, end: 0 },
            blendMode: 'ADD',
            lifespan: 400,
            tint: color,
            quantity: 8
        });
        
        this.time.delayedCall(500, () => {
            particles.destroy();
        });
    }
    
    update(time, delta) {
        if (this.state !== STATE_PLAYING) return;
        
        if (this.warping) {
            this.updateWarp(delta);
            return;
        }
        
        // 更新星星闪烁
        this.stars.forEach(star => {
            star.twinkleOffset += star.twinkleSpeed * (delta / 1000);
            const alpha = star.baseAlpha * (0.7 + 0.3 * Math.sin(star.twinkleOffset));
            star.sprite.setAlpha(alpha);
        });
        
        // 更新玩家
        this.player.update(time, delta);
        
        // 更新子弹
        this.bullets.children.each(bullet => bullet.update(time, delta));
        this.enemyBullets.children.each(bullet => bullet.update(time, delta));
        
        // 更新敌人
        this.enemies.children.each(enemy => enemy.update(time, delta, this.player));
        
        // 更新资源
        this.resources.children.each(resource => resource.update(time, delta));
        
        // 更新小行星
        this.asteroids.children.each(asteroid => asteroid.update(time, delta));
        
        // 更新空间站
        if (this.station) {
            this.station.update(time, delta);
        }
        
        // 射击
        if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
            const bullet = this.player.shoot();
            if (bullet) {
                this.bullets.add(bullet);
            }
        }
        
        // 交互
        if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
            this.handleInteraction();
        }
        
        // 暂停
        if (Phaser.Input.Keyboard.JustDown(this.keys.P)) {
            this.state = STATE_PAUSED;
            this.scene.launch('PauseScene');
        }
        
        // 生成新内容
        this.spawnTimer += delta;
        this.resourceSpawnTimer += delta;
        
        if (this.resourceSpawnTimer > 5000) {
            this.resourceSpawnTimer = 0;
            if (this.resources.countActive() < 30) {
                this.spawnResource();
            }
        }
        
        // 检查游戏状态
        this.checkGameState();
        
        // 更新UI
        this.ui.update();
    }
    
    handleInteraction() {
        if (this.station && this.station.canInteract(this.player)) {
            // 自动升级
            const levels = [
                { level: this.player.speedLevel, type: 'speed' },
                { level: this.player.weaponLevel, type: 'weapon' },
                { level: this.player.shieldLevel, type: 'shield' }
            ];
            
            const minLevel = levels.reduce((min, current) => 
                current.level < min.level ? current : min
            );
            
            let upgraded = false;
            if (minLevel.type === 'speed') upgraded = this.player.upgradeSpeed();
            else if (minLevel.type === 'weapon') upgraded = this.player.upgradeWeapon();
            else upgraded = this.player.upgradeShield();
            
            if (upgraded) {
                this.createCollectEffect(this.player.x, this.player.y, COLORS.CYAN);
            }
        }
    }
    
    checkGameState() {
        // 检查玩家死亡
        if (!this.player.isAlive()) {
            this.state = STATE_GAME_OVER;
            this.scene.launch('GameOverScene', { score: this.score, won: false });
            return;
        }
        
        // 检查星系是否清空
        const bossAlive = this.enemies.children.entries.some(e => e.enemyType === ENEMY_BOSS);
        if (!bossAlive && !this.galaxyCleared) {
            this.galaxyCleared = true;
        }
        
        // 检查胜利条件
        if (this.player.resources >= TARGET_RESOURCES && this.currentGalaxy >= NUM_GALAXIES) {
            this.state = STATE_VICTORY;
            this.scene.launch('GameOverScene', { score: this.score, won: true });
            return;
        }
        
        // 检查跃迁
        if (this.galaxyCleared && this.player.resources >= this.currentGalaxy * 300) {
            if (this.currentGalaxy < NUM_GALAXIES) {
                this.startWarp();
            } else {
                this.state = STATE_VICTORY;
                this.scene.launch('GameOverScene', { score: this.score, won: true });
            }
        }
    }
    
    startWarp() {
        this.warping = true;
        this.warpProgress = 0;
        
        // 创建跃迁效果
        this.warpGraphics = this.add.graphics();
    }
    
    updateWarp(delta) {
        this.warpProgress += delta / 2000;
        
        // 绘制跃迁效果
        this.warpGraphics.clear();
        this.warpGraphics.lineStyle(2, COLORS.WHITE, 1 - this.warpProgress);
        
        const centerX = this.cameras.main.scrollX + this.cameras.main.width / 2;
        const centerY = this.cameras.main.scrollY + this.cameras.main.height / 2;
        
        for (let i = 0; i < 360; i += 10) {
            const angle = Phaser.Math.DegToRad(i);
            const length = 50 + this.warpProgress * 500;
            const endX = centerX + Math.cos(angle) * length;
            const endY = centerY + Math.sin(angle) * length;
            this.warpGraphics.lineBetween(centerX, centerY, endX, endY);
        }
        
        if (this.warpProgress >= 1) {
            // 跃迁完成
            this.currentGalaxy++;
            this.galaxyCleared = false;
            this.warping = false;
            this.warpProgress = 0;
            this.warpGraphics.destroy();
            
            // 清除并重新生成
            this.enemies.clear(true, true);
            this.asteroids.clear(true, true);
            this.resources.clear(true, true);
            this.bullets.clear(true, true);
            this.enemyBullets.clear(true, true);
            
            if (this.station) {
                this.station.destroy();
            }
            
            this.spawnGalaxyContent();
        }
    }
}
