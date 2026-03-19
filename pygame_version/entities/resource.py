"""
资源系统 - 可收集的资源物品
"""
import pygame
import math
import random
from utils.constants import *
from utils.vector2d import Vector2D


class Resource:
    def __init__(self, x, y, resource_type):
        self.position = Vector2D(x, y)
        self.type = resource_type
        self.radius = 10
        self.lifetime = 30.0  # 30秒后消失
        self.bob_offset = random.uniform(0, 2 * math.pi)
        
        # 根据类型设置属性
        if resource_type == RESOURCE_ORE:
            self.value = RESOURCE_ORE_VALUE
            self.color = (139, 69, 19)  # 棕色
            self.glow_color = (255, 140, 0)
        elif resource_type == RESOURCE_FUEL:
            self.value = RESOURCE_FUEL_VALUE
            self.color = RED
            self.glow_color = ORANGE
        else:  # ENERGY
            self.value = RESOURCE_ENERGY_VALUE
            self.color = BLUE
            self.glow_color = CYAN
            
    def update(self, dt):
        self.lifetime -= dt
        self.bob_offset += dt * 3
        
    def draw(self, screen, camera_x=0, camera_y=0):
        x = self.position.x - camera_x
        y = self.position.y - camera_y + math.sin(self.bob_offset) * 3
        
        # 绘制光晕效果
        glow_surface = pygame.Surface((40, 40), pygame.SRCALPHA)
        for i in range(3, 0, -1):
            alpha = 50 - i * 10
            pygame.draw.circle(glow_surface, (*self.glow_color, alpha), 
                             (20, 20), 8 + i * 3)
        screen.blit(glow_surface, (int(x - 20), int(y - 20)))
        
        # 绘制资源主体
        if self.type == RESOURCE_ORE:
            # 矿石 - 不规则形状
            points = []
            for i in range(6):
                angle = i * math.pi / 3
                dist = self.radius + random.uniform(-3, 3)
                px = x + math.cos(angle) * dist
                py = y + math.sin(angle) * dist
                points.append((px, py))
            pygame.draw.polygon(screen, self.color, points)
            pygame.draw.polygon(screen, self.glow_color, points, 2)
            
        elif self.type == RESOURCE_FUEL:
            # 燃料 - 圆形带内部图案
            pygame.draw.circle(screen, self.color, (int(x), int(y)), self.radius)
            pygame.draw.circle(screen, self.glow_color, (int(x), int(y)), self.radius, 2)
            # 内部火焰图案
            pygame.draw.polygon(screen, YELLOW, [
                (x, y - 5),
                (x - 4, y + 3),
                (x, y + 1),
                (x + 4, y + 3)
            ])
            
        else:  # ENERGY
            # 能量 - 菱形
            points = [
                (x, y - self.radius),
                (x + self.radius * 0.7, y),
                (x, y + self.radius),
                (x - self.radius * 0.7, y)
            ]
            pygame.draw.polygon(screen, self.color, points)
            pygame.draw.polygon(screen, self.glow_color, points, 2)
            # 内部核心
            pygame.draw.circle(screen, WHITE, (int(x), int(y)), 4)
            
    def is_alive(self):
        return self.lifetime > 0
        
    def get_rect(self):
        return pygame.Rect(self.position.x - self.radius, 
                          self.position.y - self.radius, 
                          self.radius * 2, self.radius * 2)


class Asteroid:
    def __init__(self, x, y, size="medium"):
        self.position = Vector2D(x, y)
        self.size = size
        self.angle = random.uniform(0, 2 * math.pi)
        self.rotation_speed = random.uniform(-1, 1)
        
        # 根据大小设置属性
        if size == "small":
            self.radius = 15
            self.health = 20
            self.damage = 10
        elif size == "medium":
            self.radius = 30
            self.health = 50
            self.damage = 20
        else:  # large
            self.radius = 50
            self.health = 100
            self.damage = 35
            
        self.max_health = self.health
        self.color = (100, 100, 100)
        
        # 生成不规则形状
        self.points = []
        num_points = random.randint(6, 10)
        for i in range(num_points):
            angle = i * 2 * math.pi / num_points
            dist = self.radius * random.uniform(0.7, 1.0)
            px = math.cos(angle) * dist
            py = math.sin(angle) * dist
            self.points.append((px, py))
            
        self.velocity = Vector2D(
            random.uniform(-20, 20),
            random.uniform(-20, 20)
        )
        
    def update(self, dt):
        self.angle += self.rotation_speed * dt
        self.position = self.position + self.velocity * dt
        
    def take_damage(self, damage):
        self.health -= damage
        
    def is_alive(self):
        return self.health > 0
        
    def draw(self, screen, camera_x=0, camera_y=0):
        x = self.position.x - camera_x
        y = self.position.y - camera_y
        
        # 旋转并绘制小行星
        rotated_points = []
        for px, py in self.points:
            rx = px * math.cos(self.angle) - py * math.sin(self.angle)
            ry = px * math.sin(self.angle) + py * math.cos(self.angle)
            rotated_points.append((x + rx, y + ry))
            
        pygame.draw.polygon(screen, self.color, rotated_points)
        pygame.draw.polygon(screen, (70, 70, 70), rotated_points, 2)
        
        # 绘制陨石坑
        for i, (px, py) in enumerate(self.points[::2]):
            crater_x = x + px * 0.5 * math.cos(self.angle + i)
            crater_y = y + py * 0.5 * math.sin(self.angle + i)
            pygame.draw.circle(screen, (80, 80, 80), 
                             (int(crater_x), int(crater_y)), 
                             int(self.radius * 0.15))
        
        # 血条（受伤时显示）
        if self.health < self.max_health:
            bar_width = self.radius * 2
            bar_height = 4
            health_pct = self.health / self.max_health
            
            pygame.draw.rect(screen, RED, 
                           (x - self.radius, y - self.radius - 10, bar_width, bar_height))
            pygame.draw.rect(screen, GREEN, 
                           (x - self.radius, y - self.radius - 10, 
                            bar_width * health_pct, bar_height))
                            
    def get_rect(self):
        return pygame.Rect(self.position.x - self.radius, 
                          self.position.y - self.radius, 
                          self.radius * 2, self.radius * 2)


class SpaceStation:
    def __init__(self, x, y):
        self.position = Vector2D(x, y)
        self.radius = 60
        self.angle = 0
        self.rotation_speed = 0.2
        
    def update(self, dt):
        self.angle += self.rotation_speed * dt
        
    def draw(self, screen, camera_x=0, camera_y=0):
        x = self.position.x - camera_x
        y = self.position.y - camera_y
        
        # 绘制空间站主体（圆形）
        pygame.draw.circle(screen, (150, 150, 150), (int(x), int(y)), self.radius)
        pygame.draw.circle(screen, WHITE, (int(x), int(y)), self.radius, 3)
        
        # 绘制旋转的对接臂
        for i in range(4):
            arm_angle = self.angle + i * math.pi / 2
            inner_x = x + math.cos(arm_angle) * self.radius * 0.5
            inner_y = y + math.sin(arm_angle) * self.radius * 0.5
            outer_x = x + math.cos(arm_angle) * self.radius * 1.3
            outer_y = y + math.sin(arm_angle) * self.radius * 1.3
            
            pygame.draw.line(screen, (100, 100, 100), 
                           (inner_x, inner_y), (outer_x, outer_y), 8)
            pygame.draw.circle(screen, (80, 80, 80), 
                             (int(outer_x), int(outer_y)), 12)
                             
        # 中心核心
        pygame.draw.circle(screen, CYAN, (int(x), int(y)), 20)
        pygame.draw.circle(screen, WHITE, (int(x), int(y)), 20, 2)
        
        # 标识文字
        font = pygame.font.Font(None, 24)
        text = font.render("STATION", True, WHITE)
        text_rect = text.get_rect(center=(x, y + self.radius + 20))
        screen.blit(text, text_rect)
        
    def get_rect(self):
        return pygame.Rect(self.position.x - self.radius, 
                          self.position.y - self.radius, 
                          self.radius * 2, self.radius * 2)
