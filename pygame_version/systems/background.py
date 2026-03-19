"""
视差滚动背景系统
"""
import pygame
import math
import random
from utils.constants import *


class Star:
    def __init__(self, x, y, layer):
        self.x = x
        self.y = y
        self.layer = layer
        self.size = random.randint(1, 3)
        self.brightness = random.randint(150, 255)
        self.twinkle_speed = random.uniform(1, 3)
        self.twinkle_offset = random.uniform(0, 2 * math.pi)
        
    def update(self, dt):
        self.twinkle_offset += self.twinkle_speed * dt
        
    def draw(self, screen, camera_x, camera_y):
        # 视差效果
        parallax_factor = 0.1 * (self.layer + 1)
        screen_x = self.x - camera_x * parallax_factor
        screen_y = self.y - camera_y * parallax_factor
        
        # 闪烁效果
        alpha = int(self.brightness * (0.7 + 0.3 * math.sin(self.twinkle_offset)))
        color = (alpha, alpha, alpha)
        
        pygame.draw.circle(screen, color, (int(screen_x), int(screen_y)), self.size)


class Nebula:
    def __init__(self, x, y, color):
        self.x = x
        self.y = y
        self.color = color
        self.radius = random.randint(100, 300)
        self.alpha = random.randint(20, 50)
        
    def draw(self, screen, camera_x, camera_y):
        # 视差效果（比星星更慢）
        screen_x = self.x - camera_x * 0.05
        screen_y = self.y - camera_y * 0.05
        
        # 创建渐变效果
        surface = pygame.Surface((self.radius * 2, self.radius * 2), pygame.SRCALPHA)
        for i in range(10, 0, -1):
            alpha = int(self.alpha * (i / 10))
            pygame.draw.circle(surface, (*self.color, alpha), 
                             (self.radius, self.radius), 
                             int(self.radius * (i / 10)))
        screen.blit(surface, (int(screen_x - self.radius), int(screen_y - self.radius)))


class Background:
    def __init__(self, screen_width, screen_height):
        self.screen_width = screen_width
        self.screen_height = screen_height
        
        # 生成星星
        self.stars = []
        for layer in range(PARALLAX_LAYERS):
            num_stars = 100 - layer * 20
            for _ in range(num_stars):
                x = random.randint(-2000, 4000)
                y = random.randint(-2000, 4000)
                self.stars.append(Star(x, y, layer))
                
        # 生成星云
        self.nebulas = []
        nebula_colors = [
            (100, 50, 150),  # 紫色
            (50, 100, 150),  # 蓝色
            (150, 50, 100),  # 粉色
        ]
        for _ in range(5):
            x = random.randint(-1500, 3500)
            y = random.randint(-1500, 3500)
            color = random.choice(nebula_colors)
            self.nebulas.append(Nebula(x, y, color))
            
    def update(self, dt):
        for star in self.stars:
            star.update(dt)
            
    def draw(self, screen, camera_x, camera_y):
        # 绘制深空背景
        screen.fill(BLACK)
        
        # 绘制星云
        for nebula in self.nebulas:
            nebula.draw(screen, camera_x, camera_y)
            
        # 绘制星星
        for star in self.stars:
            star.draw(screen, camera_x, camera_y)
            
    def create_warp_effect(self, screen, camera_x, camera_y, progress):
        """创建跃迁效果"""
        # 绘制放射状线条
        center_x = self.screen_width / 2
        center_y = self.screen_height / 2
        
        for i in range(0, 360, 10):
            angle = math.radians(i)
            length = 50 + progress * 500
            end_x = center_x + math.cos(angle) * length
            end_y = center_y + math.sin(angle) * length
            
            alpha = int(255 * (1 - progress))
            color = (255, 255, 255, alpha)
            
            pygame.draw.line(screen, color[:3], 
                           (center_x, center_y), (end_x, end_y), 2)
