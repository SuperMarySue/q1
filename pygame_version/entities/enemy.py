"""
敌人系统 - 包含不同类型敌人和AI
"""
import pygame
import math
import random
from utils.constants import *
from utils.vector2d import Vector2D


class Enemy:
    def __init__(self, x, y, enemy_type):
        self.position = Vector2D(x, y)
        self.velocity = Vector2D(0, 0)
        self.angle = 0
        self.type = enemy_type
        self.state = AI_PATROL
        self.state_timer = 0
        
        # 根据类型设置属性
        if enemy_type == ENEMY_SCOUT:
            self.speed = ENEMY_SCOUT_SPEED
            self.max_health = ENEMY_SCOUT_HEALTH
            self.damage = ENEMY_SCOUT_DAMAGE
            self.radius = 12
            self.color = GREEN
            self.detection_range = 300
            self.attack_range = 100
        elif enemy_type == ENEMY_FIGHTER:
            self.speed = ENEMY_FIGHTER_SPEED
            self.max_health = ENEMY_FIGHTER_HEALTH
            self.damage = ENEMY_FIGHTER_DAMAGE
            self.radius = 18
            self.color = ORANGE
            self.detection_range = 400
            self.attack_range = 250
        else:  # BOSS
            self.speed = ENEMY_BOSS_SPEED
            self.max_health = ENEMY_BOSS_HEALTH
            self.damage = ENEMY_BOSS_DAMAGE
            self.radius = 40
            self.color = RED
            self.detection_range = 600
            self.attack_range = 350
            
        self.health = self.max_health
        self.weapon_cooldown = 0
        self.patrol_center = Vector2D(x, y)
        self.patrol_radius = 150
        self.patrol_angle = random.uniform(0, 2 * math.pi)
        
    def update(self, dt, player_pos, bullets):
        self.state_timer += dt
        
        # 更新武器冷却
        if self.weapon_cooldown > 0:
            self.weapon_cooldown -= dt * 1000
            
        # AI状态机
        distance_to_player = self.position.distance_to(player_pos)
        
        # 状态转换
        if self.state == AI_PATROL:
            if distance_to_player < self.detection_range:
                self.state = AI_CHASE
                self.state_timer = 0
        elif self.state == AI_CHASE:
            if distance_to_player > self.detection_range * 1.5:
                self.state = AI_PATROL
                self.state_timer = 0
            elif distance_to_player < self.attack_range:
                self.state = AI_ATTACK
                self.state_timer = 0
            elif self.health < self.max_health * 0.3 and self.type != ENEMY_BOSS:
                self.state = AI_FLEE
                self.state_timer = 0
        elif self.state == AI_ATTACK:
            if distance_to_player > self.attack_range * 1.2:
                self.state = AI_CHASE
                self.state_timer = 0
            elif self.health < self.max_health * 0.2 and self.type != ENEMY_BOSS:
                self.state = AI_FLEE
                self.state_timer = 0
        elif self.state == AI_FLEE:
            if distance_to_player > self.detection_range * 2 or self.health >= self.max_health * 0.5:
                self.state = AI_PATROL
                self.state_timer = 0
                
        # 执行状态行为
        if self.state == AI_PATROL:
            self._patrol_behavior(dt)
        elif self.state == AI_CHASE:
            self._chase_behavior(dt, player_pos)
        elif self.state == AI_ATTACK:
            self._attack_behavior(dt, player_pos, bullets)
        elif self.state == AI_FLEE:
            self._flee_behavior(dt, player_pos)
            
        # 应用速度
        self.position = self.position + self.velocity * dt
        
        # 速度衰减
        self.velocity = self.velocity * 0.95
        
    def _patrol_behavior(self, dt):
        # 巡逻：在巡逻中心周围移动
        self.patrol_angle += self.speed * 0.5 * dt
        target_x = self.patrol_center.x + math.cos(self.patrol_angle) * self.patrol_radius
        target_y = self.patrol_center.y + math.sin(self.patrol_angle) * self.patrol_radius
        
        direction = Vector2D(target_x - self.position.x, target_y - self.position.y)
        if direction.magnitude() > 0:
            direction = direction.normalize()
            self.velocity = self.velocity + direction * self.speed * 0.3
            self.angle = math.atan2(direction.y, direction.x)
            
    def _chase_behavior(self, dt, player_pos):
        # 追击：向玩家移动
        direction = player_pos - self.position
        if direction.magnitude() > 0:
            direction = direction.normalize()
            self.velocity = self.velocity + direction * self.speed * 0.5
            self.angle = math.atan2(direction.y, direction.x)
            
    def _attack_behavior(self, dt, player_pos, bullets):
        # 攻击：保持距离并射击
        direction = player_pos - self.position
        distance = direction.magnitude()
        
        if distance > 0:
            direction = direction.normalize()
            self.angle = math.atan2(direction.y, direction.x)
            
            # 保持距离
            if distance < self.attack_range * 0.7:
                self.velocity = self.velocity - direction * self.speed * 0.3
            elif distance > self.attack_range * 0.9:
                self.velocity = self.velocity + direction * self.speed * 0.2
                
        # 射击
        if self.weapon_cooldown <= 0:
            self._shoot(bullets)
            
    def _flee_behavior(self, dt, player_pos):
        # 逃跑：远离玩家
        direction = self.position - player_pos
        if direction.magnitude() > 0:
            direction = direction.normalize()
            self.velocity = self.velocity + direction * self.speed * 0.6
            self.angle = math.atan2(direction.y, direction.x)
            
    def _shoot(self, bullets):
        if self.type == ENEMY_SCOUT:
            self.weapon_cooldown = 800
            bullet = EnemyBullet(self.position.x, self.position.y, self.angle, self.damage)
            bullets.append(bullet)
        elif self.type == ENEMY_FIGHTER:
            self.weapon_cooldown = 600
            # 发射3发子弹
            for offset in [-0.2, 0, 0.2]:
                bullet = EnemyBullet(self.position.x, self.position.y, 
                                   self.angle + offset, self.damage)
                bullets.append(bullet)
        else:  # BOSS
            self.weapon_cooldown = 400
            # 发射扇形子弹
            for i in range(8):
                angle = self.angle + i * math.pi / 4
                bullet = EnemyBullet(self.position.x, self.position.y, angle, self.damage)
                bullets.append(bullet)
                
    def take_damage(self, damage):
        self.health -= damage
        
    def is_alive(self):
        return self.health > 0
        
    def get_rect(self):
        size = self.radius * 2
        return pygame.Rect(self.position.x - self.radius, 
                          self.position.y - self.radius, size, size)
        
    def draw(self, screen, camera_x=0, camera_y=0):
        x = self.position.x - camera_x
        y = self.position.y - camera_y
        
        if self.type == ENEMY_SCOUT:
            # 绘制侦察机（小三角形）
            points = []
            for i in range(3):
                angle = self.angle + i * 2 * math.pi / 3
                px = x + math.cos(angle) * self.radius
                py = y + math.sin(angle) * self.radius
                points.append((px, py))
            pygame.draw.polygon(screen, self.color, points)
            pygame.draw.polygon(screen, WHITE, points, 1)
            
        elif self.type == ENEMY_FIGHTER:
            # 绘制战斗机（菱形）
            points = [
                (x + math.cos(self.angle) * self.radius, y + math.sin(self.angle) * self.radius),
                (x + math.cos(self.angle + math.pi/2) * self.radius * 0.6, 
                 y + math.sin(self.angle + math.pi/2) * self.radius * 0.6),
                (x + math.cos(self.angle + math.pi) * self.radius * 0.8, 
                 y + math.sin(self.angle + math.pi) * self.radius * 0.8),
                (x + math.cos(self.angle - math.pi/2) * self.radius * 0.6, 
                 y + math.sin(self.angle - math.pi/2) * self.radius * 0.6),
            ]
            pygame.draw.polygon(screen, self.color, points)
            pygame.draw.polygon(screen, WHITE, points, 2)
            
        else:  # BOSS
            # 绘制BOSS（六边形）
            points = []
            for i in range(6):
                angle = self.angle + i * math.pi / 3
                px = x + math.cos(angle) * self.radius
                py = y + math.sin(angle) * self.radius
                points.append((px, py))
            pygame.draw.polygon(screen, self.color, points)
            pygame.draw.polygon(screen, WHITE, points, 3)
            
            # BOSS核心
            pygame.draw.circle(screen, YELLOW, (int(x), int(y)), 15)
            
        # 绘制血条
        if self.health < self.max_health:
            bar_width = self.radius * 2
            bar_height = 4
            health_pct = self.health / self.max_health
            
            pygame.draw.rect(screen, RED, 
                           (x - self.radius, y - self.radius - 10, bar_width, bar_height))
            pygame.draw.rect(screen, GREEN, 
                           (x - self.radius, y - self.radius - 10, 
                            bar_width * health_pct, bar_height))


class EnemyBullet:
    def __init__(self, x, y, angle, damage):
        self.position = Vector2D(x, y)
        self.angle = angle
        self.damage = damage
        self.speed = 8
        self.lifetime = 3.0
        self.radius = 4
        
    def update(self, dt):
        self.position.x += math.cos(self.angle) * self.speed
        self.position.y += math.sin(self.angle) * self.speed
        self.lifetime -= dt
        
    def draw(self, screen, camera_x=0, camera_y=0):
        x = self.position.x - camera_x
        y = self.position.y - camera_y
        pygame.draw.circle(screen, RED, (int(x), int(y)), self.radius)
        
    def is_alive(self):
        return self.lifetime > 0
        
    def get_rect(self):
        return pygame.Rect(self.position.x - 4, self.position.y - 4, 8, 8)
