"""
主游戏类 - 整合所有系统
"""
import pygame
import random
import math
from utils.constants import *
from utils.vector2d import Vector2D
from entities.spaceship import Spaceship, Bullet
from entities.enemy import Enemy, EnemyBullet
from entities.resource import Resource, Asteroid, SpaceStation
from entities.particle import ParticleSystem
from systems.collision import CollisionSystem
from systems.camera import Camera
from systems.background import Background
from systems.ui import UI, ScoreSystem


class Game:
    def __init__(self):
        pygame.init()
        pygame.display.set_caption("Space Explorer")
        self.screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
        self.clock = pygame.time.Clock()
        self.running = True
        
        # 初始化系统
        self.particle_system = ParticleSystem()
        self.collision_system = CollisionSystem()
        self.camera = Camera(SCREEN_WIDTH, SCREEN_HEIGHT)
        self.background = Background(SCREEN_WIDTH, SCREEN_HEIGHT)
        self.ui = UI(SCREEN_WIDTH, SCREEN_HEIGHT)
        self.score_system = ScoreSystem()
        
        # 游戏状态
        self.state = STATE_MENU
        self.menu_selected = 0
        self.paused = False
        
        # 游戏对象
        self.player = None
        self.bullets = []
        self.enemy_bullets = []
        self.enemies = []
        self.resources = []
        self.asteroids = []
        self.station = None
        
        # 游戏进度
        self.current_galaxy = 1
        self.galaxy_cleared = False
        self.warp_progress = 0
        self.warping = False
        
        # 生成计时器
        self.spawn_timer = 0
        self.resource_spawn_timer = 0
        
    def start_new_game(self):
        """开始新游戏"""
        self.player = Spaceship(0, 0)
        self.bullets = []
        self.enemy_bullets = []
        self.enemies = []
        self.resources = []
        self.asteroids = []
        self.station = None
        
        self.score_system.reset()
        self.current_galaxy = 1
        self.galaxy_cleared = False
        self.warp_progress = 0
        self.warping = False
        self.particle_system.clear()
        
        # 生成初始内容
        self._spawn_galaxy_content()
        
        self.state = STATE_PLAYING
        
    def _spawn_galaxy_content(self):
        """生成星系内容"""
        # 生成小行星
        for _ in range(10 + self.current_galaxy * 5):
            x = random.randint(-1500, 1500)
            y = random.randint(-1500, 1500)
            size = random.choice(["small", "medium", "large"])
            self.asteroids.append(Asteroid(x, y, size))
            
        # 生成初始资源
        for _ in range(15):
            self._spawn_resource()
            
        # 生成敌人
        num_scouts = 5 + self.current_galaxy * 3
        num_fighters = 3 + self.current_galaxy * 2
        
        for _ in range(num_scouts):
            x = random.randint(-1200, 1200)
            y = random.randint(-1200, 1200)
            self.enemies.append(Enemy(x, y, ENEMY_SCOUT))
            
        for _ in range(num_fighters):
            x = random.randint(-1200, 1200)
            y = random.randint(-1200, 1200)
            self.enemies.append(Enemy(x, y, ENEMY_FIGHTER))
            
        # 生成BOSS（每个星系一个）
        boss_x = random.choice([-1000, 1000])
        boss_y = random.choice([-1000, 1000])
        self.enemies.append(Enemy(boss_x, boss_y, ENEMY_BOSS))
        
        # 生成空间站
        station_x = random.randint(-800, 800)
        station_y = random.randint(-800, 800)
        self.station = SpaceStation(station_x, station_y)
        
    def _spawn_resource(self):
        """生成资源"""
        x = random.randint(-1500, 1500)
        y = random.randint(-1500, 1500)
        resource_type = random.choice([RESOURCE_ORE, RESOURCE_FUEL, RESOURCE_ENERGY])
        self.resources.append(Resource(x, y, resource_type))
        
    def handle_events(self):
        """处理输入事件"""
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False
                
            elif event.type == pygame.KEYDOWN:
                if self.state == STATE_MENU:
                    self._handle_menu_input(event.key)
                elif self.state == STATE_PLAYING:
                    self._handle_game_input(event.key)
                elif self.state == STATE_PAUSED:
                    self._handle_pause_input(event.key)
                elif self.state in [STATE_GAME_OVER, STATE_VICTORY]:
                    self._handle_gameover_input(event.key)
                    
    def _handle_menu_input(self, key):
        """处理菜单输入"""
        if key == pygame.K_UP:
            self.menu_selected = (self.menu_selected - 1) % 4
        elif key == pygame.K_DOWN:
            self.menu_selected = (self.menu_selected + 1) % 4
        elif key == pygame.K_RETURN:
            if self.menu_selected == 0:  # Start Game
                self.start_new_game()
            elif self.menu_selected == 1:  # Settings
                pass  # TODO: Settings menu
            elif self.menu_selected == 2:  # How to Play
                self.state = "how_to_play"
            elif self.menu_selected == 3:  # Quit
                self.running = False
        elif key == pygame.K_ESCAPE:
            self.running = False
            
    def _handle_game_input(self, key):
        """处理游戏输入"""
        if key == pygame.K_p:
            self.state = STATE_PAUSED
        elif key == pygame.K_e:
            self._handle_interaction()
        elif key == pygame.K_SPACE:
            bullet = self.player.shoot()
            if bullet:
                self.bullets.append(bullet)
                
    def _handle_pause_input(self, key):
        """处理暂停菜单输入"""
        if key == pygame.K_p or key == pygame.K_ESCAPE:
            self.state = STATE_PLAYING
        elif key == pygame.K_q:
            self.state = STATE_MENU
            
    def _handle_gameover_input(self, key):
        """处理游戏结束输入"""
        if key == pygame.K_r:
            self.start_new_game()
        elif key == pygame.K_ESCAPE:
            self.state = STATE_MENU
            
    def _handle_interaction(self):
        """处理交互（E键）"""
        # 检查与空间站的距离
        if self.station:
            dist = self.player.position.distance_to(self.station.position)
            if dist < self.station.radius + 50:
                # 打开升级菜单
                self._open_upgrade_menu()
                
    def _open_upgrade_menu(self):
        """打开升级菜单"""
        # 简化的升级逻辑
        upgraded = False
        if self.player.resources >= 100:
            # 自动升级最低等级的属性
            levels = [
                (self.player.speed_level, "speed"),
                (self.player.weapon_level, "weapon"),
                (self.player.shield_level, "shield")
            ]
            min_level = min(levels, key=lambda x: x[0])
            
            if min_level[1] == "speed":
                upgraded = self.player.upgrade_speed()
            elif min_level[1] == "weapon":
                upgraded = self.player.upgrade_weapon()
            else:
                upgraded = self.player.upgrade_shield()
                
        if upgraded:
            # 播放升级音效（如果有）
            pass
            
    def update(self, dt):
        """更新游戏逻辑"""
        if self.state != STATE_PLAYING or self.paused:
            return
            
        if self.warping:
            self._update_warp(dt)
            return
            
        keys = pygame.key.get_pressed()
        
        # 更新玩家
        self.player.update(dt, keys, self.particle_system)
        
        # 更新摄像机
        self.camera.update(self.player.position, dt)
        
        # 更新背景
        self.background.update(dt)
        
        # 更新粒子
        self.particle_system.update(dt)
        
        # 更新子弹
        for bullet in self.bullets[:]:
            bullet.update(dt)
            if not bullet.is_alive():
                self.bullets.remove(bullet)
                
        for bullet in self.enemy_bullets[:]:
            bullet.update(dt)
            if not bullet.is_alive():
                self.enemy_bullets.remove(bullet)
                
        # 更新敌人
        for enemy in self.enemies:
            enemy.update(dt, self.player.position, self.enemy_bullets)
            
        # 更新资源
        for resource in self.resources[:]:
            resource.update(dt)
            if not resource.is_alive():
                self.resources.remove(resource)
                
        # 更新小行星
        for asteroid in self.asteroids:
            asteroid.update(dt)
            
        # 更新空间站
        if self.station:
            self.station.update(dt)
            
        # 碰撞检测
        self._check_collisions()
        
        # 生成新内容
        self._spawn_content(dt)
        
        # 检查游戏状态
        self._check_game_state()
        
    def _check_collisions(self):
        """检查所有碰撞"""
        # 子弹与敌人
        self.collision_system.check_bullet_enemy_collisions(
            self.bullets, self.enemies, self.particle_system, self.score_system
        )
        
        # 敌人子弹与玩家
        self.collision_system.check_bullet_player_collisions(
            self.enemy_bullets, self.player, self.particle_system
        )
        
        # 玩家与敌人
        self.collision_system.check_player_enemy_collisions(
            self.player, self.enemies, self.particle_system
        )
        
        # 玩家与资源
        self.collision_system.check_player_resource_collisions(
            self.player, self.resources
        )
        
        # 玩家与小行星
        self.collision_system.check_player_asteroid_collisions(
            self.player, self.asteroids, self.particle_system
        )
        
        # 子弹与小行星
        self.collision_system.check_bullet_asteroid_collisions(
            self.bullets, self.asteroids, self.particle_system
        )
        
    def _spawn_content(self, dt):
        """生成新内容"""
        self.spawn_timer += dt
        self.resource_spawn_timer += dt
        
        # 定期生成资源
        if self.resource_spawn_timer > 5.0:
            self.resource_spawn_timer = 0
            if len(self.resources) < 30:
                self._spawn_resource()
                
    def _check_game_state(self):
        """检查游戏状态"""
        # 检查玩家死亡
        if self.player.health <= 0:
            self.state = STATE_GAME_OVER
            return
            
        # 检查星系是否清空（击败BOSS）
        boss_alive = any(e.type == ENEMY_BOSS for e in self.enemies)
        if not boss_alive and not self.galaxy_cleared:
            self.galaxy_cleared = True
            
        # 检查是否达到目标资源
        if self.player.resources >= TARGET_RESOURCES and self.current_galaxy >= NUM_GALAXIES:
            self.state = STATE_VICTORY
            return
            
        # 检查是否需要跃迁到下一个星系
        if self.galaxy_cleared and self.player.resources >= self.current_galaxy * 300:
            if self.current_galaxy < NUM_GALAXIES:
                self._start_warp()
            else:
                self.state = STATE_VICTORY
                
    def _start_warp(self):
        """开始跃迁"""
        self.warping = True
        self.warp_progress = 0
        
    def _update_warp(self, dt):
        """更新跃迁效果"""
        self.warp_progress += dt * 0.5
        
        if self.warp_progress >= 1.0:
            # 跃迁完成，进入下一个星系
            self.current_galaxy += 1
            self.galaxy_cleared = False
            self.warping = False
            self.warp_progress = 0
            
            # 清除当前内容并生成新内容
            self.enemies.clear()
            self.asteroids.clear()
            self.resources.clear()
            self.bullets.clear()
            self.enemy_bullets.clear()
            self.particle_system.clear()
            
            self._spawn_galaxy_content()
            
    def draw(self):
        """渲染游戏画面"""
        if self.state == STATE_MENU:
            self.ui.draw_main_menu(self.screen, self.menu_selected)
        elif self.state == "how_to_play":
            self.ui.draw_how_to_play(self.screen)
        elif self.state == STATE_PLAYING or self.state == STATE_PAUSED:
            self._draw_game()
            if self.state == STATE_PAUSED:
                self.ui.draw_pause_menu(self.screen)
        elif self.state == STATE_GAME_OVER:
            self._draw_game()
            self.ui.draw_game_over(self.screen, self.score_system.get_score(), False)
        elif self.state == STATE_VICTORY:
            self._draw_game()
            self.ui.draw_game_over(self.screen, self.score_system.get_score(), True)
            
        pygame.display.flip()
        
    def _draw_game(self):
        """绘制游戏画面"""
        # 绘制背景
        self.background.draw(self.screen, self.camera.position.x, self.camera.position.y)
        
        # 绘制空间站
        if self.station:
            self.station.draw(self.screen, self.camera.position.x, self.camera.position.y)
            
        # 绘制小行星
        for asteroid in self.asteroids:
            if self.camera.is_in_view(asteroid.position):
                asteroid.draw(self.screen, self.camera.position.x, self.camera.position.y)
                
        # 绘制资源
        for resource in self.resources:
            if self.camera.is_in_view(resource.position):
                resource.draw(self.screen, self.camera.position.x, self.camera.position.y)
                
        # 绘制敌人
        for enemy in self.enemies:
            if self.camera.is_in_view(enemy.position):
                enemy.draw(self.screen, self.camera.position.x, self.camera.position.y)
                
        # 绘制子弹
        for bullet in self.bullets:
            bullet.draw(self.screen, self.camera.position.x, self.camera.position.y)
        for bullet in self.enemy_bullets:
            bullet.draw(self.screen, self.camera.position.x, self.camera.position.y)
            
        # 绘制玩家
        self.player.draw(self.screen, self.camera.position.x, self.camera.position.y)
        
        # 绘制粒子效果
        self.particle_system.draw(self.screen, self.camera.position.x, self.camera.position.y)
        
        # 绘制跃迁效果
        if self.warping:
            self.background.create_warp_effect(
                self.screen, self.camera.position.x, self.camera.position.y, self.warp_progress
            )
            
        # 绘制UI
        self.ui.draw_hud(
            self.screen, self.player, 
            self.score_system.get_score(),
            self.current_galaxy,
            len(self.enemies)
        )
        
    def run(self):
        """主游戏循环"""
        while self.running:
            dt = self.clock.tick(FPS) / 1000.0
            
            self.handle_events()
            self.update(dt)
            self.draw()
            
        pygame.quit()


if __name__ == "__main__":
    game = Game()
    game.run()
