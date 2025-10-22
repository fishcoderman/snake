/**
 * 碰撞检测器
 * 负责检测蛇与墙壁、自身、食物的碰撞
 */

class CollisionDetector {
    constructor() {
        // 碰撞检测器不需要内部状态
    }

    /**
     * 检测边界碰撞
     * @param {Object} position - 要检测的位置 {x, y}
     * @param {Object} gridSize - 网格尺寸 {rows, cols}
     * @returns {boolean} - 是否发生碰撞
     */
    checkBoundaryCollision(position, gridSize) {
        return (
            position.x < 0 ||
            position.x >= gridSize.cols ||
            position.y < 0 ||
            position.y >= gridSize.rows
        );
    }

    /**
     * 检测蛇与墙壁碰撞
     * @param {Snake} snake - 蛇对象
     * @param {Object} gridSize - 网格尺寸
     * @returns {boolean} - 是否撞墙
     */
    checkWallCollision(snake, gridSize) {
        const head = snake.getHead();
        return this.checkBoundaryCollision(head, gridSize);
    }

    /**
     * 检测蛇自身碰撞
     * @param {Snake} snake - 蛇对象
     * @returns {boolean} - 是否撞到自己
     */
    checkSelfCollision(snake) {
        const head = snake.getHead();
        
        // 从索引1开始检查（跳过头部）
        for (let i = 1; i < snake.body.length; i++) {
            const segment = snake.body[i];
            if (head.x === segment.x && head.y === segment.y) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * 检测蛇与食物碰撞
     * @param {Snake} snake - 蛇对象
     * @param {Food} food - 食物对象
     * @returns {boolean} - 是否吃到食物
     */
    checkFoodCollision(snake, food) {
        const head = snake.getHead();
        return (
            head.x === food.position.x &&
            head.y === food.position.y
        );
    }

    /**
     * 检测所有碰撞类型
     * @param {Snake} snake - 蛇对象
     * @param {Object} gridSize - 网格尺寸
     * @param {Food} food - 食物对象（可选）
     * @returns {Object} - 碰撞结果 {wall, self, food}
     */
    checkAllCollisions(snake, gridSize, food = null) {
        const result = {
            wall: this.checkWallCollision(snake, gridSize),
            self: this.checkSelfCollision(snake),
            food: food ? this.checkFoodCollision(snake, food) : false
        };

        // 是否发生任何致命碰撞
        result.fatal = result.wall || result.self;

        return result;
    }

    /**
     * 检测两个位置是否重叠
     * @param {Object} pos1 - 位置1 {x, y}
     * @param {Object} pos2 - 位置2 {x, y}
     * @returns {boolean} - 是否重叠
     */
    checkPositionOverlap(pos1, pos2) {
        return pos1.x === pos2.x && pos1.y === pos2.y;
    }

    /**
     * 检测位置是否被蛇占据
     * @param {Object} position - 要检测的位置 {x, y}
     * @param {Snake} snake - 蛇对象
     * @returns {boolean} - 是否被占据
     */
    isPositionOccupied(position, snake) {
        return snake.isOnBody(position.x, position.y);
    }

    /**
     * 验证食物生成位置是否合法
     * @param {Object} position - 食物位置 {x, y}
     * @param {Snake} snake - 蛇对象
     * @param {Object} gridSize - 网格尺寸
     * @returns {boolean} - 位置是否合法
     */
    isValidFoodPosition(position, snake, gridSize) {
        // 检查是否在边界内
        if (this.checkBoundaryCollision(position, gridSize)) {
            return false;
        }

        // 检查是否在蛇身上
        if (this.isPositionOccupied(position, snake)) {
            return false;
        }

        return true;
    }

    /**
     * 预测下一步移动是否安全
     * @param {Snake} snake - 蛇对象
     * @param {string} direction - 移动方向
     * @param {Object} gridSize - 网格尺寸
     * @returns {boolean} - 是否安全
     */
    predictCollision(snake, direction, gridSize) {
        const head = snake.getHead();
        const nextPos = { x: head.x, y: head.y };

        // 计算下一个位置
        switch (direction) {
            case GAME_CONFIG.DIRECTIONS.UP:
                nextPos.y -= 1;
                break;
            case GAME_CONFIG.DIRECTIONS.DOWN:
                nextPos.y += 1;
                break;
            case GAME_CONFIG.DIRECTIONS.LEFT:
                nextPos.x -= 1;
                break;
            case GAME_CONFIG.DIRECTIONS.RIGHT:
                nextPos.x += 1;
                break;
        }

        // 检查边界碰撞
        if (this.checkBoundaryCollision(nextPos, gridSize)) {
            return true;
        }

        // 检查是否会撞到蛇身（不包括尾部，因为尾部会移动）
        for (let i = 1; i < snake.body.length - 1; i++) {
            const segment = snake.body[i];
            if (nextPos.x === segment.x && nextPos.y === segment.y) {
                return true;
            }
        }

        return false;
    }

    /**
     * 获取碰撞详细信息（用于调试）
     * @param {Snake} snake - 蛇对象
     * @param {Object} gridSize - 网格尺寸
     * @param {Food} food - 食物对象
     * @returns {Object} - 详细碰撞信息
     */
    getCollisionDetails(snake, gridSize, food) {
        const head = snake.getHead();
        const collisions = this.checkAllCollisions(snake, gridSize, food);

        return {
            head: { ...head },
            gridSize: { ...gridSize },
            collisions,
            snakeLength: snake.getLength(),
            direction: snake.direction
        };
    }
}
