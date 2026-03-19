"""
飞船类 - 玩家控制的主体
"""
import pygame
import math
from utils.constants import *
from utils.vector2d import Vector2D
from entities.particle import Particle


class Spaceship:
    def __init__(self, x, y):
        self.position = Vector2D(x, y)
        self.velocity = Vector2D(0, 0)
        self.angle = -math.pi / 2
        self.state = SHIP_NORMAL
        
        # 属性
        self.health = SHIP_MAX_HEALTH
        self.max_health = SHIP_MAX_HEALTH
        self.shield = SHIP_MAX_SHIELD
        self.max_shield = SHIP_MAX_SHIELD
        self.fuel = SHIP_MAX_FUEL
        self.max_fuel = SHIP_MAX_FUEL
        self.energy = SHIP_MAX_ENERGY
        self.max_energy = SHIP_MAX_ENERGY
        
        # 升级属性
        self.speed_level = 1
        self.weapon_level = 1
        self.shield_level = 1
        
        # 武器系统
        self.weapon_cooldown = 0
        self.weapon_cooldown_max = WEAPON_COOLDOWN
        
        # 碰撞
        self.radius = 20
        self.invulnerable = 0
        
        # 资源
        self.resources = 0
        
        # 闪烁效果
        self.blink_timer = 0
        self.visible = True

    def update(self, dt, keys, particle_system):
        # 更新无敌时间
        if self.invulnerable > 0:
            self.invulnerable -= dt
            self.blink_timer += dt
            if self.blink_timer >= 0.1:
                self.visible = not self.visible
                self.blink_timer = 0
        else:
            self.visible = True
            
        # 更新武器冷却
        if self.weapon_cooldown > 0:
            self.weapon_cooldown -= dt * 1000
            
        # 燃料恢复
        if self.fuel < self.max_fuel:
            self.fuel = min(self.max_fuel, self.fuel + FUEL_REGEN * dt)
            
        # 能量恢复
        if self.energy < self.max_energy:
            self.energy = min(self.max_energy, self.energy + 5 * dt)
        
        # 处理输入
        self._handle_input(keys, dt, particle_system)
        
        # 应用速度
        self.position = self.position + self.velocity * dt
        
        # 速度衰减
        self.velocity = self.velocity * 0.98

    def _handle_input(self, keys, dt, particle_system):
        # 旋转
        if keys[pygame.K_LEFT] or keys[pygame.K_a]:
            self.angle -= SHIP_ROTATION_SPEED * dt
            self.state = SHIP_TURNING
        elif keys[pygame.K_RIGHT] or keys[pygame.K_d]:
            self.angle += SHIP_ROTATION_SPEED * dt
            self.state = SHIP_TURNING
        else:
            self.state = SHIP_NORMAL
            
        # 前进/后退
        speed = SHIP_BASE_SPEED * (1 + self.speed_level * 0.2)
        
        if keys[pygame.K_UP] or keys[pygame.K_w]:
            thrust = Vector2D.from_angle(self.angle, speed * 0.5)
            self.velocity = self.velocity + thrust
            
            # 推进器粒子效果
            thruster_x = self.position.x - math.cos(self.angle) * 20
            thruster_y = self.position.y - math.sin(self.angle) * 20
            particle_system.create_thruster_effect(thruster_x, thruster_y, self.angle)
            
        if keys[pygame.K_DOWN] or keys[pygame.K_s]:
            thrust = Vector2D.from_angle(self.angle, -speed * 0.3)
            self.velocity = self.velocity + thrust
            
        # 加速
        if keys[pygame.K_LSHIFT] or keys[pygame.K_RSHIFT]:
            if self.fuel > FUEL_BOOST_COST:
                self.fuel -= FUEL_BOOST_COST
                self.velocity = self.velocity + Vector2D.from_angle(self.angle, SHIP_BOOST_SPEED * 0.3)
                self.state = SHIP_BOOST
                
                # 更强的推进器效果
                thruster_x = self.position.x - math.cos(self.angle) * 20
                thruster_y = self.position.y - math.sin(self.angle) * 20
                particle_system.create_thruster_effect(thruster_x, thruster_y, self.angle, 2.0)
                
        # 制动
        if keys[pygame.K_LCTRL] or keys[pygame.K_RCTRL]:
            self.velocity = self.velocity * 0.9
            self.state = SHIP_BRAKE

    def can_shoot(self):
        return self.weapon_cooldown <= 0 and self.energy >= FUEL_WEAPON_COST

    def shoot(self):
        if self.can_shoot():
            self.weapon_cooldown = self.weapon_cooldown_max
            self.energy -= FUEL_WEAPON_COST
            self.state = SHIP_ATTACKING
            
            # 计算子弹发射位置
            bullet_x = self.position.x + math.cos(self.angle) * 25
            bullet_y = self.position.y + math.sin(self.angle) * 25
            
            return Bullet(bullet_x, bullet_y, self.angle, self.weapon_level)
        return None

    def take_damage(self, damage):
        if self.invulnerable > 0:
            return
            
        # 先扣护盾
        if self.shield > 0:
            shield_absorb = min(self.shield, damage)
            self.shield -= shield_absorb
            damage -= shield_absorb
            
        # 剩余伤害扣生命值
        if damage > 0:
            self.health -= damage
            self.invulnerable = 1.0
            
    def heal(self, amount):
        self.health = min(self.max_health, self.health + amount)
        
    def recharge_shield(self, amount):
        self.shield = min(self.max_shield, self.shield + amount)
        
    def add_fuel(self, amount):
        self.fuel = min(self.max_fuel, self.fuel + amount)
        
    def add_energy(self, amount):
        self.energy = min(self.max_energy, self.energy + amount)
        
    def add_resources(self, amount):
        self.resources += amount
        
    def upgrade_speed(self):
        if self.resources >= 100:
            self.resources -= 100
            self.speed_level += 1
            return True
        return False
        
    def upgrade_weapon(self):
        if self.resources >= 150:
            self.resources -= 150
            self.weapon_level += 1
            return True
        return False
        
    def upgrade_shield(self):
        if self.resources >= 100:
            self.resources -= 100
            self.shield_level += 1
            self.max_shield += 25
            self.shield = self.max_shield
            return True
        return False

    def draw(self, screen, camera_x=0, camera_y=0):
        if not self.visible:
            return
            
        x = self.position.x - camera_x
        y = self.position.y - camera_y
        
        # 绘制飞船主体（三角形）
        points = []
        for i in range(3):
            angle = self.angle + i * 2 * math.pi / 3
            if i == 0:
                px = x + math.cos(angle) * 25
                py = y + math.sin(angle) * 25
            else:
                px = x + math.cos(angle) * 15
                py = y + math.sin(angle) * 15
            points.append((px, py))
            
        pygame.draw.polygon(screen, CYAN, points)
        pygame.draw.polygon(screen, WHITE, points, 2)
        
        # 绘制驾驶舱
        cockpit_x = x + math.cos(self.angle) * 10
        cockpit_y = y + math.sin(self.angle) * 10
        pygame.draw.circle(screen, BLUE, (int(cockpit_x), int(cockpit_y)), 5)
        
        # 绘制护盾（如果有）
        if self.shield > 0:
            shield_alpha = int(128 * (self.shield / self.max_shield))
            shield_surface = pygame.Surface((60, 60), pygame.SRCALPHA)
            pygame.draw.circle(shield_surface, (0, 255, 255, shield_alpha), 
                             (30, 30), 30, 2)
            screen.blit(shield_surface, (int(x - 30), int(y - 30)))

    def get_rect(self):
        return pygame.Rect(self.position.x - 20, self.position.y - 20, 40, 40)


class Bullet:
    def __init__(self, x, y, angle, level=1):
        self.position = Vector2D(x, y)
        self.angle = angle
        self.level = level
        self.speed = WEAPON_SPEED
        self.damage = WEAPON_DAMAGE * level
        self.lifetime = 2.0
        self.radius = 5
        
    def update(self, dt):
        self.position.x += math.cos(self.angle) * self.speed
        self.position.y += math.sin(self.angle) * self.speed
        self.lifetime -= dt
        
    def draw(self, screen, camera_x=0, camera_y=0):
        x = self.position.x - camera_x
        y = self.position.y - camera_y
        
        # 绘制激光
        end_x = x - math.cos(self.angle) * 20
        end_y = y - math.sin(self.angle) * 20
        
        color = YELLOW if self.level == 1 else (ORANGE if self.level == 2 else RED)
        pygame.draw.line(screen, color, (x, y), (end_x, end_y), 3)
        pygame.draw.circle(screen, color, (int(x), int(y)), 3)
        
    def is_alive(self):
        return self.lifetime > 0
        
    def get_rect(self):
        return pygame.Rect(self.position.x - 5, self.position.y - 5, 10, 10)
