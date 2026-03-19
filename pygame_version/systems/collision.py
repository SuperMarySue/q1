"""
碰撞检测系统
"""
import math
from utils.constants import *


class CollisionSystem:
    def __init__(self):
        pass
        
    @staticmethod
    def check_circle_collision(pos1, radius1, pos2, radius2):
        """检测两个圆形是否碰撞"""
        distance = pos1.distance_to(pos2)
        return distance < (radius1 + radius2)
        
    @staticmethod
    def check_rect_collision(rect1, rect2):
        """检测两个矩形是否碰撞"""
        return rect1.colliderect(rect2)
        
    @staticmethod
    def check_point_in_circle(point, center, radius):
        """检测点是否在圆内"""
        return point.distance_to(center) <= radius
        
    def check_bullet_enemy_collisions(self, bullets, enemies, particle_system, score_system):
        """检测子弹与敌人的碰撞"""
        for bullet in bullets[:]:
            for enemy in enemies[:]:
                if self.check_circle_collision(
                    bullet.position, bullet.radius,
                    enemy.position, enemy.radius
                ):
                    enemy.take_damage(bullet.damage)
                    if bullet in bullets:
                        bullets.remove(bullet)
                    
                    # 产生火花效果
                    particle_system.create_spark(
                        bullet.position.x, bullet.position.y
                    )
                    
                    if not enemy.is_alive():
                        # 敌人死亡，产生爆炸
                        particle_system.create_explosion(
                            enemy.position.x, enemy.position.y,
                            enemy.color, 1.5 if enemy.type == ENEMY_BOSS else 1.0
                        )
                        enemies.remove(enemy)
                        
                        # 增加分数
                        if enemy.type == ENEMY_SCOUT:
                            score_system.add_score(50)
                        elif enemy.type == ENEMY_FIGHTER:
                            score_system.add_score(100)
                        else:
                            score_system.add_score(500)
                    break
                    
    def check_bullet_player_collisions(self, enemy_bullets, player, particle_system):
        """检测敌人子弹与玩家的碰撞"""
        for bullet in enemy_bullets[:]:
            if self.check_circle_collision(
                bullet.position, bullet.radius,
                player.position, player.radius
            ):
                player.take_damage(bullet.damage)
                enemy_bullets.remove(bullet)
                
                # 产生火花效果
                particle_system.create_spark(
                    bullet.position.x, bullet.position.y, RED
                )
                
    def check_player_enemy_collisions(self, player, enemies, particle_system):
        """检测玩家与敌人的碰撞"""
        for enemy in enemies:
            if self.check_circle_collision(
                player.position, player.radius,
                enemy.position, enemy.radius
            ):
                player.take_damage(enemy.damage)
                
                # 推开敌人
                push_direction = enemy.position - player.position
                if push_direction.magnitude() > 0:
                    push_direction = push_direction.normalize()
                    enemy.velocity = enemy.velocity + push_direction * 5
                    
                # 产生火花效果
                collision_x = (player.position.x + enemy.position.x) / 2
                collision_y = (player.position.y + enemy.position.y) / 2
                particle_system.create_spark(collision_x, collision_y, ORANGE)
                
    def check_player_resource_collisions(self, player, resources):
        """检测玩家与资源的碰撞"""
        for resource in resources[:]:
            if self.check_circle_collision(
                player.position, player.radius + 10,
                resource.position, resource.radius
            ):
                # 收集资源
                if resource.type == RESOURCE_ORE:
                    player.add_resources(resource.value)
                elif resource.type == RESOURCE_FUEL:
                    player.add_fuel(resource.value)
                elif resource.type == RESOURCE_ENERGY:
                    player.add_energy(resource.value)
                    
                resources.remove(resource)
                return True
        return False
        
    def check_player_asteroid_collisions(self, player, asteroids, particle_system):
        """检测玩家与小行星的碰撞"""
        for asteroid in asteroids:
            if self.check_circle_collision(
                player.position, player.radius,
                asteroid.position, asteroid.radius
            ):
                player.take_damage(asteroid.damage)
                
                # 推开小行星
                push_direction = asteroid.position - player.position
                if push_direction.magnitude() > 0:
                    push_direction = push_direction.normalize()
                    asteroid.velocity = asteroid.velocity + push_direction * 3
                    
                # 产生火花效果
                collision_x = (player.position.x + asteroid.position.x) / 2
                collision_y = (player.position.y + asteroid.position.y) / 2
                particle_system.create_spark(collision_x, collision_y, GRAY)
                
    def check_bullet_asteroid_collisions(self, bullets, asteroids, particle_system):
        """检测子弹与小行星的碰撞"""
        for bullet in bullets[:]:
            for asteroid in asteroids[:]:
                if self.check_circle_collision(
                    bullet.position, bullet.radius,
                    asteroid.position, asteroid.radius
                ):
                    asteroid.take_damage(bullet.damage)
                    if bullet in bullets:
                        bullets.remove(bullet)
                    
                    # 产生火花效果
                    particle_system.create_spark(
                        bullet.position.x, bullet.position.y, GRAY
                    )
                    
                    if not asteroid.is_alive():
                        # 小行星被摧毁，产生爆炸
                        particle_system.create_explosion(
                            asteroid.position.x, asteroid.position.y,
                            GRAY, 0.8
                        )
                        
                        # 分裂成小的小行星
                        if asteroid.size == "large":
                            asteroids.append(Asteroid(
                                asteroid.position.x + 20, 
                                asteroid.position.y + 20, "medium"))
                            asteroids.append(Asteroid(
                                asteroid.position.x - 20, 
                                asteroid.position.y - 20, "medium"))
                        elif asteroid.size == "medium":
                            asteroids.append(Asteroid(
                                asteroid.position.x + 10, 
                                asteroid.position.y + 10, "small"))
                            asteroids.append(Asteroid(
                                asteroid.position.x - 10, 
                                asteroid.position.y - 10, "small"))
                                
                        asteroids.remove(asteroid)
                    break


from entities.resource import Asteroid
