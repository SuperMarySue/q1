"""
粒子效果系统
"""
import pygame
import random
from utils.constants import *


class Particle:
    def __init__(self, x, y, color, velocity, lifetime, size=3):
        self.x = x
        self.y = y
        self.color = color
        self.velocity = velocity
        self.lifetime = lifetime
        self.max_lifetime = lifetime
        self.size = size
        self.alpha = 255

    def update(self, dt):
        self.x += self.velocity[0] * dt
        self.y += self.velocity[1] * dt
        self.lifetime -= dt
        self.alpha = int(255 * (self.lifetime / self.max_lifetime))

    def draw(self, screen, camera_x=0, camera_y=0):
        if self.lifetime > 0:
            color_with_alpha = (*self.color[:3], self.alpha)
            surface = pygame.Surface((self.size * 2, self.size * 2), pygame.SRCALPHA)
            pygame.draw.circle(surface, color_with_alpha, 
                             (self.size, self.size), self.size)
            screen.blit(surface, (int(self.x - camera_x - self.size), 
                                 int(self.y - camera_y - self.size)))

    def is_alive(self):
        return self.lifetime > 0


class ParticleSystem:
    def __init__(self):
        self.particles = []

    def add_particle(self, particle):
        self.particles.append(particle)

    def update(self, dt):
        for particle in self.particles[:]:
            particle.update(dt)
            if not particle.is_alive():
                self.particles.remove(particle)

    def draw(self, screen, camera_x=0, camera_y=0):
        for particle in self.particles:
            particle.draw(screen, camera_x, camera_y)

    def create_thruster_effect(self, x, y, angle, intensity=1.0):
        num_particles = int(3 * intensity)
        for _ in range(num_particles):
            spread = random.uniform(-0.3, 0.3)
            particle_angle = angle + math.pi + spread
            speed = random.uniform(2, 5) * intensity
            velocity = (math.cos(particle_angle) * speed, 
                       math.sin(particle_angle) * speed)
            color = random.choice([ORANGE, YELLOW, RED])
            lifetime = random.uniform(0.3, 0.8)
            size = random.randint(2, 4)
            self.add_particle(Particle(x, y, color, velocity, lifetime, size))

    def create_explosion(self, x, y, color=None, size=1.0):
        if color is None:
            color = ORANGE
        num_particles = int(20 * size)
        for _ in range(num_particles):
            angle = random.uniform(0, 2 * math.pi)
            speed = random.uniform(3, 8) * size
            velocity = (math.cos(angle) * speed, math.sin(angle) * speed)
            particle_color = random.choice([ORANGE, YELLOW, RED, WHITE])
            lifetime = random.uniform(0.5, 1.5)
            particle_size = random.randint(3, 6)
            self.add_particle(Particle(x, y, particle_color, velocity, lifetime, particle_size))

    def create_spark(self, x, y, color=CYAN):
        for _ in range(5):
            angle = random.uniform(0, 2 * math.pi)
            speed = random.uniform(1, 4)
            velocity = (math.cos(angle) * speed, math.sin(angle) * speed)
            lifetime = random.uniform(0.2, 0.5)
            self.add_particle(Particle(x, y, color, velocity, lifetime, 2))

    def clear(self):
        self.particles.clear()


import math
