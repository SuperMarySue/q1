/**
 * 飞船类 - 玩家控制的主体
 */
class Spaceship extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, null);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // 创建飞船图形
        this.createSpaceshipTexture(scene);
        this.setTexture('spaceship');
        
        // 物理属性
        this.setDrag(0.95);
        this.setAngularDrag(0.95);
        this.setMaxVelocity(400);
        this.setCollideWorldBounds(false);
        
        // 状态
        this.state = SHIP_NORMAL;
        
        // 属性
        this.health = SHIP_MAX_HEALTH;
        this.maxHealth = SHIP_MAX_HEALTH;
        this.shield = SHIP_MAX_SHIELD;
        this.maxShield = SHIP_MAX_SHIELD;
        this.fuel = SHIP_MAX_FUEL;
        this.maxFuel = SHIP_MAX_FUEL;
        this.energy = SHIP_MAX_ENERGY;
        this.maxEnergy = SHIP_MAX_ENERGY;
        
        // 升级属性
        this.speedLevel = 1;
        this.weaponLevel = 1;
        this.shieldLevel = 1;
        
        // 武器系统
        this.weaponCooldown = 0;
        this.weaponCooldownMax = WEAPON_COOLDOWN;
        
        // 资源
        this.resources = 0;
        
        // 无敌时间
        this.invulnerable = 0;
        
        // 推进器粒子
        this.thrusterParticles = scene.add.particles(0, 0, 'particle', {
            speed: { min: 50, max: 150 },
            scale: { start: 0.5, end: 0 },
            blendMode: 'ADD',
            lifespan: 300,
            tint: [COLORS.ORANGE, COLORS.YELLOW, COLORS.RED],
            emitting: false
        });
        
        // 护盾图形
        this.shieldGraphics = scene.add.graphics();
    }
    
    createSpaceshipTexture(scene) {
        const graphics = scene.add.graphics();
        
        // 绘制飞船主体
        graphics.fillStyle(COLORS.CYAN, 1);
        graphics.lineStyle(2, COLORS.WHITE, 1);
        
        graphics.beginPath();
        graphics.moveTo(20, 0);
        graphics.lineTo(-15, 12);
        graphics.lineTo(-10, 0);
        graphics.lineTo(-15, -12);
        graphics.closePath();
        graphics.fillPath();
        graphics.strokePath();
        
        // 驾驶舱
        graphics.fillStyle(COLORS.BLUE, 1);
        graphics.fillCircle(5, 0, 5);
        
        graphics.generateTexture('spaceship', 50, 30);
        graphics.destroy();
    }
    
    update(time, delta) {
        const dt = delta / 1000;
        
        // 更新无敌时间
        if (this.invulnerable > 0) {
            this.invulnerable -= dt;
            this.alpha = Math.floor(time / 100) % 2 === 0 ? 1 : 0.5;
        } else {
            this.alpha = 1;
        }
        
        // 更新武器冷却
        if (this.weaponCooldown > 0) {
            this.weaponCooldown -= delta;
        }
        
        // 燃料恢复
        if (this.fuel < this.maxFuel) {
            this.fuel = Math.min(this.maxFuel, this.fuel + FUEL_REGEN * dt);
        }
        
        // 能量恢复
        if (this.energy < this.maxEnergy) {
            this.energy = Math.min(this.maxEnergy, this.energy + 10 * dt);
        }
        
        // 处理输入
        this.handleInput(dt);
        
        // 更新护盾显示
        this.updateShield();
        
        // 更新推进器位置
        this.updateThruster();
    }
    
    handleInput(dt) {
        const cursors = this.scene.cursors;
        const keys = this.scene.keys;
        
        // 旋转
        if (cursors.left.isDown || keys.A.isDown) {
            this.setAngularVelocity(-SHIP_ROTATION_SPEED);
            this.state = SHIP_TURNING;
        } else if (cursors.right.isDown || keys.D.isDown) {
            this.setAngularVelocity(SHIP_ROTATION_SPEED);
            this.state = SHIP_TURNING;
        } else {
            this.setAngularVelocity(0);
            this.state = SHIP_NORMAL;
        }
        
        // 前进/后退
        const speed = SHIP_BASE_SPEED * (1 + this.speedLevel * 0.2);
        
        if (cursors.up.isDown || keys.W.isDown) {
            this.scene.physics.velocityFromRotation(
                this.rotation, speed, this.body.acceleration
            );
            this.thrusterParticles.setPosition(
                this.x - Math.cos(this.rotation) * 20,
                this.y - Math.sin(this.rotation) * 20
            );
            this.thrusterParticles.start();
        } else if (cursors.down.isDown || keys.S.isDown) {
            this.scene.physics.velocityFromRotation(
                this.rotation, -speed * 0.5, this.body.acceleration
            );
            this.thrusterParticles.stop();
        } else {
            this.setAcceleration(0);
            this.thrusterParticles.stop();
        }
        
        // 加速
        if (keys.SHIFT.isDown) {
            if (this.fuel > FUEL_BOOST_COST * dt) {
                this.fuel -= FUEL_BOOST_COST * dt;
                this.scene.physics.velocityFromRotation(
                    this.rotation, SHIP_BOOST_SPEED, this.body.acceleration
                );
                this.state = SHIP_BOOST;
                this.thrusterParticles.setParticleSpeed(100, 250);
            }
        } else {
            this.thrusterParticles.setParticleSpeed(50, 150);
        }
        
        // 制动
        if (keys.CTRL.isDown) {
            this.setVelocity(
                this.body.velocity.x * 0.9,
                this.body.velocity.y * 0.9
            );
            this.state = SHIP_BRAKE;
        }
    }
    
    updateShield() {
        this.shieldGraphics.clear();
        
        if (this.shield > 0) {
            const alpha = (this.shield / this.maxShield) * 0.3;
            this.shieldGraphics.lineStyle(2, COLORS.CYAN, alpha + 0.2);
            this.shieldGraphics.strokeCircle(this.x, this.y, 35);
        }
    }
    
    updateThruster() {
        const angle = this.rotation + Math.PI;
        this.thrusterParticles.setParticleSpeed(
            this.thrusterParticles.emitter ? 100 : 50,
            this.thrusterParticles.emitter ? 250 : 150
        );
    }
    
    canShoot() {
        return this.weaponCooldown <= 0 && this.energy >= FUEL_WEAPON_COST;
    }
    
    shoot() {
        if (this.canShoot()) {
            this.weaponCooldown = this.weaponCooldownMax;
            this.energy -= FUEL_WEAPON_COST;
            this.state = SHIP_ATTACKING;
            
            const bulletX = this.x + Math.cos(this.rotation) * 30;
            const bulletY = this.y + Math.sin(this.rotation) * 30;
            
            return new Bullet(this.scene, bulletX, bulletY, this.rotation, this.weaponLevel);
        }
        return null;
    }
    
    takeDamage(damage) {
        if (this.invulnerable > 0) return;
        
        // 先扣护盾
        if (this.shield > 0) {
            const shieldAbsorb = Math.min(this.shield, damage);
            this.shield -= shieldAbsorb;
            damage -= shieldAbsorb;
        }
        
        // 剩余伤害扣生命值
        if (damage > 0) {
            this.health -= damage;
            this.invulnerable = 1.0;
            
            // 闪烁效果
            this.scene.tweens.add({
                targets: this,
                alpha: 0.3,
                duration: 100,
                yoyo: true,
                repeat: 5
            });
        }
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    rechargeShield(amount) {
        this.shield = Math.min(this.maxShield, this.shield + amount);
    }
    
    addFuel(amount) {
        this.fuel = Math.min(this.maxFuel, this.fuel + amount);
    }
    
    addEnergy(amount) {
        this.energy = Math.min(this.maxEnergy, this.energy + amount);
    }
    
    addResources(amount) {
        this.resources += amount;
    }
    
    upgradeSpeed() {
        if (this.resources >= 100) {
            this.resources -= 100;
            this.speedLevel++;
            return true;
        }
        return false;
    }
    
    upgradeWeapon() {
        if (this.resources >= 150) {
            this.resources -= 150;
            this.weaponLevel++;
            return true;
        }
        return false;
    }
    
    upgradeShield() {
        if (this.resources >= 100) {
            this.resources -= 100;
            this.shieldLevel++;
            this.maxShield += 25;
            this.shield = this.maxShield;
            return true;
        }
        return false;
    }
    
    isAlive() {
        return this.health > 0;
    }
    
    destroy() {
        this.thrusterParticles.destroy();
        this.shieldGraphics.destroy();
        super.destroy();
    }
}

/**
 * 子弹类
 */
class Bullet extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, angle, level = 1) {
        super(scene, x, y, null);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.level = level;
        this.damage = WEAPON_DAMAGE * level;
        this.lifetime = 2000;
        
        // 设置速度
        this.setVelocity(
            Math.cos(angle) * WEAPON_SPEED,
            Math.sin(angle) * WEAPON_SPEED
        );
        
        // 创建子弹图形
        this.createBulletTexture(scene, level);
        this.setTexture(`bullet_${level}`);
        
        this.setRotation(angle);
    }
    
    createBulletTexture(scene, level) {
        const color = level === 1 ? COLORS.YELLOW : (level === 2 ? COLORS.ORANGE : COLORS.RED);
        const graphics = scene.add.graphics();
        
        graphics.fillStyle(color, 1);
        graphics.fillRect(0, 0, 20, 4);
        
        graphics.generateTexture(`bullet_${level}`, 20, 4);
        graphics.destroy();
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
