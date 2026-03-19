"""
UI系统 - 游戏界面显示
"""
import pygame
import math
from utils.constants import *


class UI:
    def __init__(self, screen_width, screen_height):
        self.screen_width = screen_width
        self.screen_height = screen_height
        self.font_large = pygame.font.Font(None, 48)
        self.font_medium = pygame.font.Font(None, 36)
        self.font_small = pygame.font.Font(None, 24)
        
    def draw_hud(self, screen, player, score, galaxy, enemies_remaining):
        """绘制游戏HUD"""
        # 顶部信息栏
        self._draw_top_bar(screen, player, score, galaxy)
        
        # 左侧状态栏
        self._draw_left_panel(screen, player)
        
        # 右侧小地图
        self._draw_minimap(screen, player, enemies_remaining)
        
        # 底部武器栏
        self._draw_weapon_bar(screen, player)
        
    def _draw_top_bar(self, screen, player, score, galaxy):
        """绘制顶部信息栏"""
        bar_height = 50
        pygame.draw.rect(screen, DARK_GRAY, (0, 0, self.screen_width, bar_height))
        pygame.draw.line(screen, GRAY, (0, bar_height), (self.screen_width, bar_height), 2)
        
        # 分数
        score_text = self.font_medium.render(f"Score: {score}", True, WHITE)
        screen.blit(score_text, (20, 10))
        
        # 资源数量
        resource_text = self.font_medium.render(f"Resources: {player.resources}/{TARGET_RESOURCES}", True, YELLOW)
        screen.blit(resource_text, (250, 10))
        
        # 燃料量
        fuel_color = GREEN if player.fuel > 30 else RED
        fuel_text = self.font_medium.render(f"Fuel: {int(player.fuel)}", True, fuel_color)
        screen.blit(fuel_text, (550, 10))
        
        # 当前星系
        galaxy_text = self.font_medium.render(f"Galaxy: {galaxy}/{NUM_GALAXIES}", True, CYAN)
        screen.blit(galaxy_text, (750, 10))
        
    def _draw_left_panel(self, screen, player):
        """绘制左侧状态栏"""
        panel_width = 200
        panel_x = 10
        panel_y = 70
        
        # 生命值条
        health_pct = player.health / player.max_health
        self._draw_bar(screen, panel_x, panel_y, 180, 20, 
                      health_pct, RED, "Health")
        
        # 护盾条
        shield_pct = player.shield / player.max_shield
        self._draw_bar(screen, panel_x, panel_y + 35, 180, 20, 
                      shield_pct, CYAN, "Shield")
        
        # 能量条
        energy_pct = player.energy / player.max_energy
        self._draw_bar(screen, panel_x, panel_y + 70, 180, 20, 
                      energy_pct, BLUE, "Energy")
        
        # 升级信息
        upgrade_y = panel_y + 110
        speed_text = self.font_small.render(f"Speed Lv.{player.speed_level}", True, WHITE)
        screen.blit(speed_text, (panel_x, upgrade_y))
        
        weapon_text = self.font_small.render(f"Weapon Lv.{player.weapon_level}", True, WHITE)
        screen.blit(weapon_text, (panel_x, upgrade_y + 20))
        
        shield_text = self.font_small.render(f"Shield Lv.{player.shield_level}", True, WHITE)
        screen.blit(shield_text, (panel_x, upgrade_y + 40))
        
    def _draw_bar(self, screen, x, y, width, height, pct, color, label):
        """绘制状态条"""
        # 背景
        pygame.draw.rect(screen, GRAY, (x, y, width, height))
        # 填充
        fill_width = int(width * pct)
        pygame.draw.rect(screen, color, (x, y, fill_width, height))
        # 边框
        pygame.draw.rect(screen, WHITE, (x, y, width, height), 2)
        # 标签
        label_text = self.font_small.render(f"{label}: {int(pct * 100)}%", True, WHITE)
        screen.blit(label_text, (x + 5, y + 2))
        
    def _draw_minimap(self, screen, player, enemies_remaining):
        """绘制小地图"""
        map_size = 150
        map_x = self.screen_width - map_size - 20
        map_y = 70
        
        # 背景
        pygame.draw.rect(screen, DARK_GRAY, (map_x, map_y, map_size, map_size))
        pygame.draw.rect(screen, GRAY, (map_x, map_y, map_size, map_size), 2)
        
        # 玩家位置（中心）
        center_x = map_x + map_size // 2
        center_y = map_y + map_size // 2
        pygame.draw.circle(screen, CYAN, (center_x, center_y), 5)
        
        # 敌人数量指示
        enemies_text = self.font_small.render(f"Enemies: {enemies_remaining}", True, RED)
        screen.blit(enemies_text, (map_x, map_y + map_size + 5))
        
    def _draw_weapon_bar(self, screen, player):
        """绘制底部武器栏"""
        bar_height = 60
        bar_y = self.screen_height - bar_height - 10
        
        # 武器槽
        slot_size = 50
        slot_spacing = 60
        start_x = self.screen_width // 2 - slot_spacing
        
        for i in range(3):
            slot_x = start_x + i * slot_spacing
            
            # 槽背景
            color = YELLOW if i == 0 else GRAY
            pygame.draw.rect(screen, color, (slot_x, bar_y, slot_size, slot_size))
            pygame.draw.rect(screen, WHITE, (slot_x, bar_y, slot_size, slot_size), 2)
            
            # 武器图标
            if i == 0:
                # 激光武器
                pygame.draw.line(screen, WHITE, 
                               (slot_x + 10, bar_y + 25),
                               (slot_x + 40, bar_y + 25), 3)
                weapon_text = self.font_small.render("Laser", True, WHITE)
            elif i == 1:
                weapon_text = self.font_small.render("Lock", True, GRAY)
            else:
                weapon_text = self.font_small.render("Lock", True, GRAY)
                
            screen.blit(weapon_text, (slot_x + 5, bar_y + slot_size + 5))
            
    def draw_menu(self, screen, title, options, selected=0):
        """绘制菜单"""
        # 半透明背景
        overlay = pygame.Surface((self.screen_width, self.screen_height))
        overlay.set_alpha(200)
        overlay.fill(BLACK)
        screen.blit(overlay, (0, 0))
        
        # 标题
        title_text = self.font_large.render(title, True, CYAN)
        title_rect = title_text.get_rect(center=(self.screen_width // 2, 150))
        screen.blit(title_text, title_rect)
        
        # 选项
        for i, option in enumerate(options):
            color = YELLOW if i == selected else WHITE
            option_text = self.font_medium.render(option, True, color)
            option_rect = option_text.get_rect(
                center=(self.screen_width // 2, 250 + i * 60)
            )
            screen.blit(option_text, option_rect)
            
    def draw_pause_menu(self, screen):
        """绘制暂停菜单"""
        self.draw_menu(screen, "PAUSED", ["Resume", "Settings", "Quit to Menu"])
        
    def draw_main_menu(self, screen, selected=0):
        """绘制主菜单"""
        # 绘制星空背景效果
        for i in range(100):
            x = (i * 37) % self.screen_width
            y = (i * 23) % self.screen_height
            size = (i % 3) + 1
            brightness = 150 + (i % 100)
            color = (brightness, brightness, brightness)
            pygame.draw.circle(screen, color, (x, y), size)
            
        self.draw_menu(screen, "SPACE EXPLORER", 
                      ["Start Game", "Settings", "How to Play", "Quit"], selected)
        
    def draw_game_over(self, screen, score, won=False):
        """绘制游戏结束画面"""
        overlay = pygame.Surface((self.screen_width, self.screen_height))
        overlay.set_alpha(200)
        overlay.fill(BLACK)
        screen.blit(overlay, (0, 0))
        
        if won:
            title = "VICTORY!"
            title_color = GREEN
            message = "You have conquered the unknown frontier!"
        else:
            title = "GAME OVER"
            title_color = RED
            message = "Your journey ends here..."
            
        title_text = self.font_large.render(title, True, title_color)
        title_rect = title_text.get_rect(center=(self.screen_width // 2, 200))
        screen.blit(title_text, title_rect)
        
        message_text = self.font_medium.render(message, True, WHITE)
        message_rect = message_text.get_rect(center=(self.screen_width // 2, 280))
        screen.blit(message_text, message_rect)
        
        score_text = self.font_medium.render(f"Final Score: {score}", True, YELLOW)
        score_rect = score_text.get_rect(center=(self.screen_width // 2, 350))
        screen.blit(score_text, score_rect)
        
        restart_text = self.font_small.render("Press R to restart or ESC for menu", True, WHITE)
        restart_rect = restart_text.get_rect(center=(self.screen_width // 2, 450))
        screen.blit(restart_text, restart_rect)
        
    def draw_how_to_play(self, screen):
        """绘制操作说明"""
        overlay = pygame.Surface((self.screen_width, self.screen_height))
        overlay.set_alpha(230)
        overlay.fill(BLACK)
        screen.blit(overlay, (0, 0))
        
        title = self.font_large.render("HOW TO PLAY", True, CYAN)
        title_rect = title.get_rect(center=(self.screen_width // 2, 80))
        screen.blit(title, title_rect)
        
        instructions = [
            "",
            "CONTROLS:",
            "WASD / Arrow Keys - Move ship",
            "SPACE - Fire laser weapon",
            "SHIFT - Boost (consumes fuel)",
            "CTRL - Brake / Emergency stop",
            "E - Interact with stations/resources",
            "P - Pause game",
            "",
            "OBJECTIVES:",
            "- Explore 3 galaxies",
            "- Collect 1000 resources",
            "- Defeat each galaxy's BOSS",
            "- Reach the Unknown Frontier",
            "",
            "TIPS:",
            "- Collect fuel to boost",
            "- Upgrade your ship at stations",
            "- Destroy asteroids for resources",
            "- Watch your shield and health!",
            "",
            "Press ESC to return"
        ]
        
        y = 130
        for line in instructions:
            if line.endswith(":"):
                text = self.font_medium.render(line, True, YELLOW)
            else:
                text = self.font_small.render(line, True, WHITE)
            text_rect = text.get_rect(center=(self.screen_width // 2, y))
            screen.blit(text, text_rect)
            y += 25


class ScoreSystem:
    def __init__(self):
        self.score = 0
        self.high_score = 0
        
    def add_score(self, points):
        self.score += points
        if self.score > self.high_score:
            self.high_score = self.score
            
    def reset(self):
        self.score = 0
        
    def get_score(self):
        return self.score
        
    def get_high_score(self):
        return self.high_score
