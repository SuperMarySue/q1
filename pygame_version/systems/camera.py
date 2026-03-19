"""
摄像机系统 - 平滑跟随玩家
"""
from utils.constants import *
from utils.vector2d import Vector2D


class Camera:
    def __init__(self, width, height):
        self.position = Vector2D(0, 0)
        self.width = width
        self.height = height
        self.smooth_speed = 0.1
        
        # 世界边界
        self.world_bounds = {
            'left': -2000,
            'right': 2000,
            'top': -2000,
            'bottom': 2000
        }
        
    def update(self, target_pos, dt):
        """平滑跟随目标"""
        target_x = target_pos.x - self.width / 2
        target_y = target_pos.y - self.height / 2
        
        # 平滑插值
        self.position.x += (target_x - self.position.x) * self.smooth_speed
        self.position.y += (target_y - self.position.y) * self.smooth_speed
        
        # 限制在世界边界内
        self.position.x = max(self.world_bounds['left'], 
                             min(self.position.x, 
                                 self.world_bounds['right'] - self.width))
        self.position.y = max(self.world_bounds['top'], 
                             min(self.position.y, 
                                 self.world_bounds['bottom'] - self.height))
        
    def apply(self, pos):
        """将世界坐标转换为屏幕坐标"""
        return Vector2D(
            pos.x - self.position.x,
            pos.y - self.position.y
        )
        
    def get_view_rect(self):
        """获取当前视野矩形"""
        return pygame.Rect(
            self.position.x, self.position.y,
            self.width, self.height
        )
        
    def is_in_view(self, pos, margin=100):
        """检查位置是否在视野内（带边距）"""
        screen_pos = self.apply(pos)
        return (-margin <= screen_pos.x <= self.width + margin and
                -margin <= screen_pos.y <= self.height + margin)


import pygame
