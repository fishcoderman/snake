/**
 * 游戏逻辑层
 * 负责蛇移动、食物生成、分数计算等核心游戏逻辑
 */

class GameLogic {
    constructor() {
        this.snake = null;
        this.food = null;
        this.gameState = null;
        this.collisionDetector = new CollisionDetector();
        
        // 事件监听器
        this.foodEatenListeners = [];
        this.gameOverListeners = [];
        this.scoreUpdateListeners = [];
    }

    /**
     * 初始化游戏
     */
    initialize(difficulty = 'MEDIUM') {
        // 创建游戏状态
        this.gameState = new GameState(difficulty);
        
        // 计算蛇的起始位置（网格中心）
        const startX = Math.floor(this.gameState.gridSize.cols / 2);
        const startY = Math.floor(this.gameState.gridSize.rows / 2);
        
        // 创建蛇
        this.snake = new Snake(
            this.gameState.initialSnakeLength,
            startX,
            startY
        );
        this.snake.speed = this.gameState.speed;
        
        // 生成初始食物
        this.generateFood();
        
        return {
            snake: this.snake,
            food: this.food,
            gameState: this.gameState
        };
    }

    /**
     * 重置游戏
     */
    reset(difficulty) {
        if (difficulty) {
            this.gameState.setDifficulty(difficulty);
        }
        
        return this.initialize(this.gameState.difficulty);
    }

    /**
     * 生成食物
     */
    generateFood() {
        this.food = Food.generateRandom(this.gameState.gridSize, this.snake);
        return this.food;
    }

    /**
     * 更新游戏状态（每帧调用）
     */
    update() {
        if (!this.snake || !this.gameState) {
            return { continue: false, reason: 'not_initialized' };
        }

        // 移动蛇
        this.snake.move();

        // 检测碰撞
        const collisions = this.collisionDetector.checkAllCollisions(
            this.snake,
            this.gameState.gridSize,
            this.food
        );

        // 处理食物碰撞
        if (collisions.food) {
            this.handleFoodEaten();
        }

        // 处理致命碰撞（墙壁或自身）
        if (collisions.fatal) {
            this.handleGameOver(collisions);
            return {
                continue: false,
                reason: collisions.wall ? 'wall_collision' : 'self_collision',
                collisions
            };
        }

        return {
            continue: true,
            collisions
        };
    }

    /**
     * 处理食物被吃
     */
    handleFoodEaten() {
        // 蛇身增长
        this.snake.grow();

        // 增加分数
        const points = this.gameState.addScore(this.food.value);

        // 通知监听器
        this.notifyFoodEatenListeners(this.food, points);

        // 生成新食物
        this.generateFood();
    }

    /**
     * 处理游戏结束
     */
    handleGameOver(collisions) {
        // 通知监听器
        this.notifyGameOverListeners(this.gameState.score, collisions);
    }

    /**
     * 改变蛇的方向
     */
    changeDirection(direction) {
        if (this.snake) {
            return this.snake.setDirection(direction);
        }
        return false;
    }

    /**
     * 获取当前分数
     */
    getScore() {
        return this.gameState ? this.gameState.score : 0;
    }

    /**
     * 获取蛇的长度
     */
    getSnakeLength() {
        return this.snake ? this.snake.getLength() : 0;
    }

    /**
     * 获取游戏速度（毫秒/帧）
     */
    getGameSpeed() {
        if (!this.gameState) return 200;
        return 1000 / this.gameState.speed;
    }

    /**
     * 设置游戏难度
     */
    setDifficulty(difficulty) {
        if (this.gameState) {
            return this.gameState.setDifficulty(difficulty);
        }
        return false;
    }

    /**
     * 计算Canvas单元格大小
     */
    calculateCellSize(canvasWidth, canvasHeight) {
        if (this.gameState) {
            return this.gameState.calculateCellSize(canvasWidth, canvasHeight);
        }
        return 20;
    }

    /**
     * 添加食物被吃监听器
     */
    onFoodEaten(callback) {
        if (typeof callback === 'function') {
            this.foodEatenListeners.push(callback);
        }
    }

    /**
     * 添加游戏结束监听器
     */
    onGameOver(callback) {
        if (typeof callback === 'function') {
            this.gameOverListeners.push(callback);
        }
    }

    /**
     * 通知食物被吃监听器
     */
    notifyFoodEatenListeners(food, points) {
        this.foodEatenListeners.forEach(callback => {
            try {
                callback(food, points, this.gameState.score);
            } catch (e) {
                console.error('Error in food eaten listener:', e);
            }
        });
    }

    /**
     * 通知游戏结束监听器
     */
    notifyGameOverListeners(finalScore, collisions) {
        this.gameOverListeners.forEach(callback => {
            try {
                callback(finalScore, collisions);
            } catch (e) {
                console.error('Error in game over listener:', e);
            }
        });
    }

    /**
     * 清理监听器
     */
    clearListeners() {
        this.foodEatenListeners = [];
        this.gameOverListeners = [];
        this.scoreUpdateListeners = [];
    }

    /**
     * 获取游戏统计信息
     */
    getGameStats() {
        return {
            score: this.getScore(),
            snakeLength: this.getSnakeLength(),
            difficulty: this.gameState ? this.gameState.difficulty : 'MEDIUM',
            speed: this.gameState ? this.gameState.speed : 5,
            gridSize: this.gameState ? this.gameState.gridSize : { rows: 25, cols: 25 }
        };
    }

    /**
     * 验证游戏状态
     */
    isValid() {
        return !!(this.snake && this.food && this.gameState);
    }

    /**
     * 预测下一步移动结果
     */
    predictNextMove(direction) {
        if (!this.snake || !this.gameState) {
            return { safe: false, reason: 'not_initialized' };
        }

        const willCollide = this.collisionDetector.predictCollision(
            this.snake,
            direction,
            this.gameState.gridSize
        );

        return {
            safe: !willCollide,
            reason: willCollide ? 'collision_predicted' : 'safe'
        };
    }

    /**
     * 获取可用移动方向
     */
    getAvailableDirections() {
        if (!this.snake || !this.gameState) {
            return [];
        }

        const directions = Object.values(GAME_CONFIG.DIRECTIONS);
        const available = [];

        directions.forEach(direction => {
            const prediction = this.predictNextMove(direction);
            if (prediction.safe) {
                available.push(direction);
            }
        });

        return available;
    }
}
