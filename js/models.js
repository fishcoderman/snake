/**
 * 核心数据模型
 * 定义游戏中的核心数据结构：蛇、食物、游戏状态
 */

// 游戏常量配置
const GAME_CONFIG = {
    DIFFICULTIES: {
        EASY: {
            speed: 5,           // 格/秒
            gridSize: { rows: 20, cols: 20 },
            initialLength: 3,
            scoreMultiplier: 1.0
        },
        MEDIUM: {
            speed: 8,
            gridSize: { rows: 25, cols: 25 },
            initialLength: 4,
            scoreMultiplier: 1.5
        },
        HARD: {
            speed: 12,
            gridSize: { rows: 30, cols: 30 },
            initialLength: 5,
            scoreMultiplier: 2.0
        }
    },
    DIRECTIONS: {
        UP: 'UP',
        DOWN: 'DOWN',
        LEFT: 'LEFT',
        RIGHT: 'RIGHT'
    },
    GAME_STATES: {
        IDLE: 'IDLE',
        PLAYING: 'PLAYING',
        PAUSED: 'PAUSED',
        GAME_OVER: 'GAME_OVER'
    },
    FOOD_TYPES: {
        NORMAL: 'NORMAL',
        BONUS: 'BONUS'
    },
    FOOD_VALUES: {
        NORMAL: 10,
        BONUS: 50
    },
    BONUS_FOOD_PROBABILITY: 0.1  // 10% 概率生成奖励食物
};

/**
 * 蛇数据模型
 */
class Snake {
    constructor(initialLength = 3, startX = 10, startY = 10) {
        this.body = [];  // 蛇身体坐标数组，[0]为头部
        this.direction = GAME_CONFIG.DIRECTIONS.RIGHT;
        this.nextDirection = GAME_CONFIG.DIRECTIONS.RIGHT;
        this.speed = 5;  // 格/秒
        this.growing = false;
        
        // 初始化蛇身
        this.initialize(initialLength, startX, startY);
    }

    /**
     * 初始化蛇的位置
     */
    initialize(length, startX, startY) {
        this.body = [];
        for (let i = 0; i < length; i++) {
            this.body.push({
                x: startX - i,
                y: startY
            });
        }
    }

    /**
     * 获取蛇头位置
     */
    getHead() {
        return this.body[0];
    }

    /**
     * 获取蛇尾位置
     */
    getTail() {
        return this.body[this.body.length - 1];
    }

    /**
     * 移动蛇
     */
    move() {
        // 应用缓冲的方向
        this.direction = this.nextDirection;
        
        const head = this.getHead();
        let newHead = { x: head.x, y: head.y };

        // 根据方向计算新头部位置
        switch (this.direction) {
            case GAME_CONFIG.DIRECTIONS.UP:
                newHead.y -= 1;
                break;
            case GAME_CONFIG.DIRECTIONS.DOWN:
                newHead.y += 1;
                break;
            case GAME_CONFIG.DIRECTIONS.LEFT:
                newHead.x -= 1;
                break;
            case GAME_CONFIG.DIRECTIONS.RIGHT:
                newHead.x += 1;
                break;
        }

        // 添加新头部
        this.body.unshift(newHead);

        // 如果不在生长状态，移除尾部
        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }
    }

    /**
     * 设置下一个移动方向（带有反向检测）
     */
    setDirection(newDirection) {
        // 防止180度反向移动
        const oppositeDirections = {
            [GAME_CONFIG.DIRECTIONS.UP]: GAME_CONFIG.DIRECTIONS.DOWN,
            [GAME_CONFIG.DIRECTIONS.DOWN]: GAME_CONFIG.DIRECTIONS.UP,
            [GAME_CONFIG.DIRECTIONS.LEFT]: GAME_CONFIG.DIRECTIONS.RIGHT,
            [GAME_CONFIG.DIRECTIONS.RIGHT]: GAME_CONFIG.DIRECTIONS.LEFT
        };

        if (oppositeDirections[this.direction] !== newDirection) {
            this.nextDirection = newDirection;
            return true;
        }
        return false;
    }

    /**
     * 触发蛇身增长
     */
    grow() {
        this.growing = true;
    }

    /**
     * 检查坐标是否在蛇身上
     */
    isOnBody(x, y, skipHead = false) {
        const start = skipHead ? 1 : 0;
        for (let i = start; i < this.body.length; i++) {
            if (this.body[i].x === x && this.body[i].y === y) {
                return true;
            }
        }
        return false;
    }

    /**
     * 获取蛇身长度
     */
    getLength() {
        return this.body.length;
    }
}

/**
 * 食物数据模型
 */
class Food {
    constructor(x = 0, y = 0, type = GAME_CONFIG.FOOD_TYPES.NORMAL) {
        this.position = { x, y };
        this.type = type;
        this.value = type === GAME_CONFIG.FOOD_TYPES.BONUS 
            ? GAME_CONFIG.FOOD_VALUES.BONUS 
            : GAME_CONFIG.FOOD_VALUES.NORMAL;
    }

    /**
     * 生成随机食物
     */
    static generateRandom(gridSize, snake) {
        let x, y;
        let attempts = 0;
        const maxAttempts = 1000;

        // 循环直到找到一个不在蛇身上的位置
        do {
            x = Math.floor(Math.random() * gridSize.cols);
            y = Math.floor(Math.random() * gridSize.rows);
            attempts++;
            
            if (attempts > maxAttempts) {
                // 防止死循环，如果尝试太多次就使用第一个找到的空位
                console.warn('Food generation: too many attempts, using fallback');
                break;
            }
        } while (snake.isOnBody(x, y));

        // 10% 概率生成奖励食物
        const type = Math.random() < GAME_CONFIG.BONUS_FOOD_PROBABILITY
            ? GAME_CONFIG.FOOD_TYPES.BONUS
            : GAME_CONFIG.FOOD_TYPES.NORMAL;

        return new Food(x, y, type);
    }

    /**
     * 检查是否被吃掉
     */
    isEatenBy(snake) {
        const head = snake.getHead();
        return head.x === this.position.x && head.y === this.position.y;
    }
}

/**
 * 游戏状态数据模型
 */
class GameState {
    constructor(difficulty = 'MEDIUM') {
        this.status = GAME_CONFIG.GAME_STATES.IDLE;
        this.score = 0;
        this.highScore = 0;
        this.difficulty = difficulty;
        
        const config = GAME_CONFIG.DIFFICULTIES[difficulty];
        this.gridSize = { ...config.gridSize };
        this.cellSize = 20;  // 默认值，会根据屏幕尺寸调整
        this.speed = config.speed;
        this.scoreMultiplier = config.scoreMultiplier;
        this.initialSnakeLength = config.initialLength;
    }

    /**
     * 重置游戏状态
     */
    reset() {
        this.status = GAME_CONFIG.GAME_STATES.IDLE;
        this.score = 0;
    }

    /**
     * 更新分数
     */
    addScore(baseValue) {
        const points = Math.floor(baseValue * this.scoreMultiplier);
        this.score += points;
        return points;
    }

    /**
     * 更新最高分
     */
    updateHighScore(newScore) {
        if (newScore > this.highScore) {
            this.highScore = newScore;
            return true;
        }
        return false;
    }

    /**
     * 设置难度
     */
    setDifficulty(difficulty) {
        if (GAME_CONFIG.DIFFICULTIES[difficulty]) {
            this.difficulty = difficulty;
            const config = GAME_CONFIG.DIFFICULTIES[difficulty];
            this.gridSize = { ...config.gridSize };
            this.speed = config.speed;
            this.scoreMultiplier = config.scoreMultiplier;
            this.initialSnakeLength = config.initialLength;
            return true;
        }
        return false;
    }

    /**
     * 计算单元格大小（用于响应式布局）
     */
    calculateCellSize(canvasWidth, canvasHeight) {
        const cellWidth = Math.floor(canvasWidth / this.gridSize.cols);
        const cellHeight = Math.floor(canvasHeight / this.gridSize.rows);
        this.cellSize = Math.min(cellWidth, cellHeight);
        return this.cellSize;
    }
}
