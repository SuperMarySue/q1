/**
 * 资源系统 - 可收集的资源物品
 */
class Resource extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, resourceType) {
        super(scene, x, y, null);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.resourceType = resourceType;
        this.lifetime = 30000; // 30秒
        this.bobOffset = Math.random() * Math.PI * 2;
        this.baseY = y;
        
        // 根据类型设置属性
        if (resourceType === RESOURCE_ORE) {
            this.value = RESOURCE_ORE_VALUE;
            this.color = 0x8B4513; // 棕色
            this.glowColor = 0xFF8C00;
        } else if (resourceType === RESOURCE_FUEL) {
            this.value = RESOURCE_FUEL_VALUE;
            this.color = COLORS.RED;
            this.glowColor = COLORS.ORANGE;
        } else {
            this.value = RESOURCE_ENERGY_VALUE;
            this.color = COLORS.BLUE;
            this.glowColor = COLORS.CYAN;
        }
        
        // 创建资源图形
        this.createResourceTexture(scene);
        this.setTexture(`resource_${resourceType}`);
        
        // 光晕效果
        this.glow = scene.add.graphics();
    }
    
    createResourceTexture(scene) {
        const graphics = scene.add.graphics();
        
        if (this.resourceType === RESOURCE_ORE) {
            // 矿石 - 不规则形状
            graphics.fillStyle(this.color, 1);
            graphics.lineStyle(2, this.glowColor, 1);
            graphics.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = i * Math.PI / 3;
                const dist = 10 + (Math.random() - 0.5) * 6;
                const x = Math.cos(angle) * dist + 12;
                const y = Math.sin(angle) * dist + 12;
                if (i === 0) graphics.moveTo(x, y);
                else graphics.lineTo(x, y);
            }
            graphics.closePath();
            graphics.fillPath();
            graphics.strokePath();
        } else if (this.resourceType === RESOURCE_FUEL) {
            // 燃料 - 圆形带火焰图案
            graphics.fillStyle(this.color, 1);
            graphics.fillCircle(12, 12, 10);
            graphics.lineStyle(2, this.glowColor, 1);
            graphics.strokeCircle(12, 12, 10);
            
            // 火焰
            graphics.fillStyle(COLORS.YELLOW, 1);
            graphics.beginPath();
            graphics.moveTo(12, 7);
            graphics.lineTo(8, 15);
            graphics.lineTo(12, 13);
            graphics.lineTo(16, 15);
            graphics.closePath();
            graphics.fillPath();
        } else {
            // 能量 - 菱形
            graphics.fillStyle(this.color, 1);
            graphics.lineStyle(2, this.glowColor, 1);
            graphics.beginPath();
            graphics.moveTo(12, 2);
            graphics.lineTo(20, 12);
            graphics.moveTo(12, 22);
            graphics.lineTo(4, 12);
            graphics.closePath();
            graphics.fillPath();
            graphics.strokePath();
            
            // 核心
            graphics.fillStyle(COLORS.WHITE, 1);
            graphics.fillCircle(12, 12, 4);
        }
        
        graphics.generateTexture(`resource_${this.resourceType}`, 24, 24);
        graphics.destroy();
    }
    
    update(time, delta) {
        const dt = delta / 1000;
        
        this.lifetime -= delta;
        this.bobOffset += dt * 3;
        
        // 上下浮动效果
        this.y = this.baseY + Math.sin(this.bobOffset) * 3;
        
        // 更新光晕
        this.updateGlow();
    }
    
    updateGlow() {
        this.glow.clear();
        
        const alpha = 0.3 + Math.sin(this.bobOffset) * 0.2;
        this.glow.fillStyle(this.glowColor, alpha);
        this.glow.fillCircle(this.x, this.y, 18);
        
        this.glow.fillStyle(this.glowColor, alpha * 0.5);
        this.glow.fillCircle(this.x, this.y, 25);
    }
    
    collect(player) {
        if (this.resourceType === RESOURCE_ORE) {
            player.addResources(this.value);
        } else if (this.resourceType === RESOURCE_FUEL) {
            player.addFuel(this.value);
        } else {
            player.addEnergy(this.value);
        }
        
        // 收集特效
        this.scene.createCollectEffect(this.x, this.y, this.glowColor);
        
        this.destroy();
    }
    
    isAlive() {
        return this.lifetime > 0;
    }
    
    destroy() {
        this.glow.destroy();
        super.destroy();
    }
}

/**
 * 小行星类
 */
class Asteroid extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, size = 'medium') {
        super(scene, x, y, null);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.size = size;
        this.rotationSpeed = (Math.random() - 0.5) * 2;
        
        // 根据大小设置属性
        if (size === 'small') {
            this.radius = 15;
            this.health = 20;
            this.damage = 10;
        } else if (size === 'medium') {
            this.radius = 30;
            this.health = 50;
            this.damage = 20;
        } else {
            this.radius = 50;
            this.health = 100;
            this.damage = 35;
        }
        
        this.maxHealth = this.health;
        
        // 随机速度
        this.setVelocity(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40
        );
        
        // 创建小行星图形
        this.createAsteroidTexture(scene);
        this.setTexture(`asteroid_${size}`);
        
        // 血条
        this.healthBar = scene.add.graphics();
    }
    
    createAsteroidTexture(scene) {
        const graphics = scene.add.graphics();
        const size = this.radius * 2 + 4;
        
        graphics.fillStyle(0x646464, 1);
        graphics.lineStyle(2, 0x464646, 1);
        
        // 不规则形状
        graphics.beginPath();
        const numPoints = 6 + Math.floor(Math.random() * 4);
        for (let i = 0; i < numPoints; i++) {
            const angle = i * 2 * Math.PI / numPoints;
            const dist = this.radius * (0.7 + Math.random() * 0.3);
            const x = Math.cos(angle) * dist + this.radius + 2;
            const y = Math.sin(angle) * dist + this.radius + 2;
            if (i === 0) graphics.moveTo(x, y);
            else graphics.lineTo(x, y);
        }
        graphics.closePath();
        graphics.fillPath();
        graphics.strokePath();
        
        // 陨石坑
        for (let i = 0; i < numPoints; i += 2) {
            const angle = i * 2 * Math.PI / numPoints;
            const craterX = Math.cos(angle) * this.radius * 0.5 + this.radius + 2;
            const craterY = Math.sin(angle) * this.radius * 0.5 + this.radius + 2;
            graphics.fillStyle(0x505050, 1);
            graphics.fillCircle(craterX, craterY, this.radius * 0.15);
        }
        
        graphics.generateTexture(`asteroid_${this.size}`, size, size);
        graphics.destroy();
    }
    
    update(time, delta) {
        this.rotation += this.rotationSpeed * (delta / 1000);
        this.updateHealthBar();
    }
    
    updateHealthBar() {
        this.healthBar.clear();
        
        if (this.health < this.maxHealth) {
            const barWidth = this.radius * 2;
            const barHeight = 4;
            const healthPct = this.health / this.maxHealth;
            
            // 背景
            this.healthBar.fillStyle(COLORS.RED, 1);
            this.healthBar.fillRect(this.x - barWidth/2, this.y - this.radius - 10, barWidth, barHeight);
            
            // 血量
            this.healthBar.fillStyle(COLORS.GREEN, 1);
            this.healthBar.fillRect(this.x - barWidth/2, this.y - this.radius - 10, barWidth * healthPct, barHeight);
        }
    }
    
    takeDamage(damage) {
        this.health -= damage;
        
        // 受伤闪烁
        this.setTint(0x888888);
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
 * 空间站类
 */
class SpaceStation extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y);
        
        this.radius = 60;
        this.rotationSpeed = 0.2;
        
        // 主体
        this.bodySprite = scene.add.graphics();
        this.drawBody();
        
        // 对接臂
        this.arms = scene.add.graphics();
        
        // 标签
        this.label = scene.add.text(0, this.radius + 20, 'STATION', {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.add([this.bodySprite, this.arms, this.label]);
        scene.add.existing(this);
    }
    
    drawBody() {
        this.bodySprite.clear();
        
        // 主体圆形
        this.bodySprite.fillStyle(0x969696, 1);
        this.bodySprite.fillCircle(0, 0, this.radius);
        this.bodySprite.lineStyle(3, COLORS.WHITE, 1);
        this.bodySprite.strokeCircle(0, 0, this.radius);
        
        // 核心
        this.bodySprite.fillStyle(COLORS.CYAN, 1);
        this.bodySprite.fillCircle(0, 0, 20);
        this.bodySprite.lineStyle(2, COLORS.WHITE, 1);
        this.bodySprite.strokeCircle(0, 0, 20);
    }
    
    update(time, delta) {
        const dt = delta / 1000;
        this.rotation += this.rotationSpeed * dt;
        
        // 绘制旋转的对接臂
        this.arms.clear();
        this.arms.lineStyle(8, 0x646464, 1);
        
        for (let i = 0; i < 4; i++) {
            const angle = this.rotation + i * Math.PI / 2;
            const innerX = Math.cos(angle) * this.radius * 0.5;
            const innerY = Math.sin(angle) * this.radius * 0.5;
            const outerX = Math.cos(angle) * this.radius * 1.3;
            const outerY = Math.sin(angle) * this.radius * 1.3;
            
            this.arms.lineBetween(innerX, innerY, outerX, outerY);
            this.arms.fillStyle(0x505050, 1);
            this.arms.fillCircle(outerX, outerY, 12);
        }
    }
    
    canInteract(player) {
        const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        return distance < this.radius + 50;
    }
    
    destroy() {
        this.bodySprite.destroy();
        this.arms.destroy();
        this.label.destroy();
        super.destroy();
    }
}
