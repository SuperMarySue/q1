/**
 * 游戏常量定义
 */

// 屏幕设置
const SCREEN_WIDTH = 1280;
const SCREEN_HEIGHT = 720;

// 游戏状态
const STATE_MENU = 'menu';
const STATE_PLAYING = 'playing';
const STATE_PAUSED = 'paused';
const STATE_GAME_OVER = 'game_over';
const STATE_VICTORY = 'victory';

// 飞船状态
const SHIP_NORMAL = 'normal';
const SHIP_BOOST = 'boost';
const SHIP_BRAKE = 'brake';
const SHIP_TURNING = 'turning';
const SHIP_ATTACKING = 'attacking';

// 敌人AI状态
const AI_PATROL = 'patrol';
const AI_CHASE = 'chase';
const AI_ATTACK = 'attack';
const AI_FLEE = 'flee';

// 敌人类型
const ENEMY_SCOUT = 'scout';
const ENEMY_FIGHTER = 'fighter';
const ENEMY_BOSS = 'boss';

// 资源类型
const RESOURCE_ORE = 'ore';
const RESOURCE_FUEL = 'fuel';
const RESOURCE_ENERGY = 'energy';

// 颜色定义
const COLORS = {
    WHITE: 0xFFFFFF,
    BLACK: 0x000000,
    RED: 0xFF0000,
    GREEN: 0x00FF00,
    BLUE: 0x0000FF,
    YELLOW: 0xFFFF00,
    CYAN: 0x00FFFF,
    MAGENTA: 0xFF00FF,
    ORANGE: 0xFFA500,
    GRAY: 0x808080,
    DARK_GRAY: 0x404040
};

// 飞船属性
const SHIP_BASE_SPEED = 200;
const SHIP_BOOST_SPEED = 300;
const SHIP_BRAKE_SPEED = 60;
const SHIP_ROTATION_SPEED = 200;
const SHIP_MAX_HEALTH = 100;
const SHIP_MAX_SHIELD = 50;
const SHIP_MAX_FUEL = 100;
const SHIP_MAX_ENERGY = 100;

// 燃料消耗
const FUEL_BOOST_COST = 10;
const FUEL_WEAPON_COST = 5;
const FUEL_REGEN = 5;

// 武器属性
const WEAPON_COOLDOWN = 200;
const WEAPON_DAMAGE = 10;
const WEAPON_SPEED = 400;

// 敌人属性
const ENEMY_SCOUT_SPEED = 150;
const ENEMY_SCOUT_HEALTH = 20;
const ENEMY_SCOUT_DAMAGE = 5;

const ENEMY_FIGHTER_SPEED = 120;
const ENEMY_FIGHTER_HEALTH = 50;
const ENEMY_FIGHTER_DAMAGE = 10;

const ENEMY_BOSS_SPEED = 80;
const ENEMY_BOSS_HEALTH = 500;
const ENEMY_BOSS_DAMAGE = 25;

// 资源值
const RESOURCE_ORE_VALUE = 10;
const RESOURCE_FUEL_VALUE = 20;
const RESOURCE_ENERGY_VALUE = 15;

// 星系数量
const NUM_GALAXIES = 3;
const TARGET_RESOURCES = 1000;

// 世界边界
const WORLD_BOUNDS = {
    left: -2000,
    right: 2000,
    top: -2000,
    bottom: 2000
};
