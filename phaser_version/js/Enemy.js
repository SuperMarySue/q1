/**
 * 敌人系统 - 包含不同类型敌人和AI
 */
class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, enemyType) {
        super(scene, x, y, null);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.enemyType = enemyType;
        this.state = AI_PATROL;
        this.stateTimer = 0;
        
        // 根据类型设置属性
        if (enemyType === ENEMY_SCOUT) {
            this.speed = ENEMY_SCOUT_SPEED;
            this.maxHealth = ENEMY_SCOUT_HEALTH;
            this.damage = ENEMY_SCOUT_DAMAGE;
            this.detectionRange = 300;
            this.attackRange = 100;
            this.color = COLORS.GREEN;
        } else if (enemyType === ENEMY_FIGHTER) {
            this.speed = ENEMY_FIGHTER_SPEED;
            this.maxHealth = ENEMY_FIGHTER_HEALTH;
            this.damage = ENEMY_FIGHTER_DAMAGE;
            this.detectionRange = 400;
            this.attackRange = 250;
            this.color = COLORS.ORANGE;
        } else {
            this.speed = ENEMY_BOSS_SPEED;
            this.maxHealth = ENEMY_BOSS_HEALTH;
            this.damage = ENEMY_BOSS_DAMAGE;
            this.detectionRange = 600;
            this.attackRange = 350;
            this.color = COLORS.RED;
        }
        
        this.health = this.maxHealth;
        this.weaponCooldown = 0;
        
        // 巡逻参数
        this.patrolCenter = new Vector2D(x, y);
        this.patrolRadius = 150;
        this.patrolAngle = Math.random() * Math.PI * 2;
        
        // 创建敌人图形
        this.createEnemyTexture(scene);
        this.setTexture(`enemy_${enemyType}`);
        
        // 血条
        this.healthBar = scene.add.graphics();
    }
    
    createEnemyTexture(scene) {
        const graphics = scene.add.graphics();
        
        if (this.enemyType === ENEMY_SCOUT) {
            // 侦察机 - 小三角形
            graphics.fillStyle(this.color, 1);
            graphics.lineStyle(1, COLORS.WHITE, 1);
            graphics.beginPath();
            graphics.moveTo(12, 0);
            graphics.lineTo(-8, 8);
            graphics.lineTo(-8, -8);
            graphics.closePath();
            graphics.fillPath();
            graphics.strokePath();
            graphics.generateTexture(`enemy_${this.enemyType}`, 30, 20);
        } else if (this.enemyType === ENEMY_FIGHTER) {
            // 战斗机 - 菱形
            graphics.fillStyle(this.color, 1);
            graphics.lineStyle(2, COLORS.WHITE, 1);
            graphics.beginPath();
            graphics.moveTo(18, 0);
            graphics.lineTo(0, 10);
            graphics.lineTo(-12, 0);
            graphics.lineTo(0, -10);
            graphics.closePath();
            graphics.fillPath();
            graphics.strokePath();
            graphics.generateTexture(`enemy_${this.enemyType}`, 40, 25);
        } else {
            // BOSS - 六边形
            graphics.fillStyle(this.color, 1);
            graphics.lineStyle(3, COLORS.WHITE, 1);
            graphics.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = i * Math.PI / 3;
                const x = Math.cos(angle) * 40;
                const y = Math.sin(angle) * 40;
                if (i === 0) graphics.moveTo(x, y);
                else graphics.lineTo(x, y);
            }
            graphics.closePath();
            graphics.fillPath();
            graphics.strokePath();
            
            // 核心
            graphics.fillStyle(COLORS.YELLOW, 1);
            graphics.fillCircle(0, 0, 15);
            graphics.generateTexture(`enemy_${this.enemyType}`, 90, 90);
        }
        
        graphics.destroy();
    }
    
    update(time, delta, player) {
        const dt = delta / 1000;
        this.stateTimer += dt;
        
        // 更新武器冷却
        if (this.weaponCooldown > 0) {
            this.weaponCooldown -= delta;
        }
        
        // AI状态机
        const distanceToPlayer = Phaser.Math.Distance.Between(
            this.x, this.y, player.x, player.y
        );
        
        // 状态转换
        this.updateAIState(distanceToPlayer);
        
        // 执行状态行为
        this.executeAIBehavior(dt, player, distanceToPlayer);
        
        // 更新血条
        this.updateHealthBar();
        
        // 旋转朝向移动方向
        if (this.body.velocity.length() > 0) {
            const angle = Math.atan2(this.body.velocity.y, this.body.velocity.x);
            this.setRotation(angle);
        }
    }
    
    updateAIState(distanceToPlayer) {
        switch (this.state) {
            case AI_PATROL:
                if (distanceToPlayer < this.detectionRange) {
                    this.state = AI_CHASE;
                    this.stateTimer = 0;
                }
                break;
            case AI_CHASE:
                if (distanceToPlayer > this.detectionRange * 1.5) {
                    this.state = AI_PATROL;
                    this.stateTimer = 0;
                } else if (distanceToPlayer < this.attackRange) {
                    this.state = AI_ATTACK;
                    this.stateTimer = 0;
                } else if (this.health < this.maxHealth * 0.3 && this.enemyType !== ENEMY_BOSS) {
                    this.state = AI_FLEE;
                    this.stateTimer = 0;
                }
                break;
            case AI_ATTACK:
                if (distanceToPlayer > this.attackRange * 1.2) {
                    this.state = AI_CHASE;
                    this.stateTimer = 0;
                } else if (this.health < this.maxHealth * 0.2 && this.enemyType !== ENEMY_BOSS) {
                    this.state = AI_FLEE;
                    this.stateTimer = 0;
                }
                break;
            case AI_FLEE:
                if (distanceToPlayer > this.detectionRange * 2 || this.health >= this.maxHealth * 0.5) {
                    this.state = AI_PATROL;
                    this.stateTimer = 0;
                }
                break;
        }
    }
    
    executeAIBehavior(dt, player, distanceToPlayer) {
        switch (this.state) {
            case AI_PATROL:
                this.patrolBehavior(dt);
                break;
            case AI_CHASE:
                this.chaseBehavior(player);
                break;
            case AI_ATTACK:
                this.attackBehavior(player, distanceToPlayer);
                break;
            case AI_FLEE:
                this.fleeBehavior(player);
                break;
        }
    }
    
    patrolBehavior(dt) {
        this.patrolAngle += this.speed * 0.5 * dt * 0.01;
        const targetX = this.patrolCenter.x + Math.cos(this.patrolAngle) * this.patrolRadius;
        const targetY = this.patrolCenter.y + Math.sin(this.patrolAngle) * this.patrolRadius;
        
        const angle = Math.atan2(targetY - this.y, targetX - this.x);
        this.scene.physics.velocityFromRotation(angle, this.speed * 0.3, this.body.velocity);
    }
    
    chaseBehavior(player) {
        const angle = Math.atan2(player.y - this.y, player.x - this.x);
        this.scene.physics.velocityFromRotation(angle, this.speed * 0.5, this.body.velocity);
    }
    
    attackBehavior(player, distanceToPlayer) {
        const angle = Math.atan2(player.y - this.y, player.x - this.x);
        
        // 保持距离
        if (distanceToPlayer < this.attackRange * 0.7) {
            this.scene.physics.velocityFromRotation(angle, -this.speed * 0.3, this.body.velocity);
        } else if (distanceToPlayer > this.attackRange * 0.9) {
            this.scene.physics.velocityFromRotation(angle, this.speed * 0.2, this.body.velocity);
        } else {
            this.setVelocity(0);
        }
        
        // 射击
        if (this.weaponCooldown <= 0) {
            this.shoot(angle);
        }
    }
    
    fleeBehavior(player) {
        const angle = Math.atan2(this.y - player.y, this.x - player.x);
        this.scene.physics.velocityFromRotation(angle, this.speed * 0.6, this.body.velocity);
    }
    
    shoot(angle) {
        if (this.enemyType === ENEMY_SCOUT) {
            this.weaponCooldown = 800;
            return new EnemyBullet(this.scene, this.x, this.y, angle, this.damage);
        } else if (this.enemyType === ENEMY_FIGHTER) {
            this.weaponCooldown = 600;
            const bullets = [];
            for (let offset of [-0.2, 0, 0.2]) {
                bullets.push(new EnemyBullet(this.scene, this.x, this.y, angle + offset, this.damage));
            }
            return bullets;
        } else {
            this.weaponCooldown = 400;
            const bullets = [];
            for (let i = 0; i < 8; i++) {
                const bulletAngle = angle + i * Math.PI / 4;
                bullets.push(new EnemyBullet(this.scene, this.x, this.y, bulletAngle, this.damage));
            }
            return bullets;
        }
    }
    
    updateHealthBar() {
        this.healthBar.clear();
        
        if (this.health < this.maxHealth) {
            const barWidth = this.enemyType === ENEMY_BOSS ? 80 : 40;
            const barHeight = 4;
            const healthPct = this.health / this.maxHealth;
            
            // 背景
            this.healthBar.fillStyle(COLORS.RED, 1);
            this.healthBar.fillRect(this.x - barWidth/2, this.y - 30, barWidth, barHeight);
            
            // 血量
            this.healthBar.fillStyle(COLORS.GREEN, 1);
            this.healthBar.fillRect(this.x - barWidth/2, this.y - 30, barWidth * healthPct, barHeight);
        }
    }
    
    takeDamage(damage) {
        this.health -= damage;
        
        // 受伤闪烁
        this.setTint(0xFF0000);
        this.scene.time.delayedCall(100, () => {
            this.clearTint();
        });
    }
    
    isAlive() {
        return this.health > 0;
    }
    
    destroy() {
        this.healthBar.destroy();
        super.destroy();
    }
}

/**
 * 敌人子弹类
 */
class EnemyBullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, angle, damage) {
        super(scene, x, y, null);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.damage = damage;
        this.lifetime = 3000;
        
        // 设置速度
        this.setVelocity(
            Math.cos(angle) * 300,
            Math.sin(angle) * 300
        );
        
        // 创建子弹图形
        const graphics = scene.add.graphics();
        graphics.fillStyle(COLORS.RED, 1);
        graphics.fillCircle(4, 4, 4);
        graphics.generateTexture('enemy_bullet', 8, 8);
        graphics.destroy();
        
        this.setTexture('enemy_bullet');
    }
    
    update(time, delta) {
        this.lifetime -= delta;
        
        if (this.lifetime <= 0) {
            this.destroy();
        }
    }
    
    isAlive() {
        return this.lifetime > 0;
    }
}
