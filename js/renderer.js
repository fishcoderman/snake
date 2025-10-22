/**
 * 渲染引擎
 * 负责Canvas绘制逻辑和视觉效果
 */

class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // 配色方案
        this.colors = {
            background: '#1a1a2e',
            grid: '#16213e',
            snakeHead: '#0f4c75',
            snakeBody: '#3282b8',
            normalFood: '#e94560',
            bonusFood: '#ffd700',
            text: '#ffffff'
        };
        
        // 动画状态
        this.foodPulsePhase = 0;
        this.scoreAnimationScale = 1;
        
        // 离屏Canvas用于优化（背景网格）
        this.offscreenCanvas = null;
        this.offscreenCtx = null;
        this.gridCached = false;
    }

    /**
     * 初始化Canvas尺寸
     */
    initializeCanvas(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
        
        // 重置网格缓存
        this.gridCached = false;
        
        // 创建离屏Canvas
        this.offscreenCanvas = document.createElement('canvas');
        this.offscreenCanvas.width = width;
        this.offscreenCanvas.height = height;
        this.offscreenCtx = this.offscreenCanvas.getContext('2d');
    }

    /**
     * 清除画布
     */
    clear() {
        this.ctx.fillStyle = this.colors.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * 绘制背景网格
     */
    drawGrid(cellSize, gridSize) {
        // 如果网格已缓存，直接使用离屏Canvas
        if (this.gridCached) {
            this.ctx.drawImage(this.offscreenCanvas, 0, 0);
            return;
        }

        // 在离屏Canvas上绘制网格
        const ctx = this.offscreenCtx;
        
        ctx.fillStyle = this.colors.background;
        ctx.fillRect(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
        
        ctx.strokeStyle = this.colors.grid;
        ctx.lineWidth = 1;

        // 绘制垂直线
        for (let x = 0; x <= gridSize.cols; x++) {
            ctx.beginPath();
            ctx.moveTo(x * cellSize, 0);
            ctx.lineTo(x * cellSize, gridSize.rows * cellSize);
            ctx.stroke();
        }

        // 绘制水平线
        for (let y = 0; y <= gridSize.rows; y++) {
            ctx.beginPath();
            ctx.moveTo(0, y * cellSize);
            ctx.lineTo(gridSize.cols * cellSize, y * cellSize);
            ctx.stroke();
        }

        // 标记网格已缓存
        this.gridCached = true;

        // 复制到主Canvas
        this.ctx.drawImage(this.offscreenCanvas, 0, 0);
    }

    /**
     * 绘制蛇
     */
    drawSnake(snake, cellSize) {
        snake.body.forEach((segment, index) => {
            const x = segment.x * cellSize;
            const y = segment.y * cellSize;

            if (index === 0) {
                // 绘制蛇头
                this.drawSnakeHead(x, y, cellSize, snake.direction);
            } else {
                // 绘制蛇身
                this.drawSnakeBody(x, y, cellSize, index, snake.body.length);
            }
        });
    }

    /**
     * 绘制蛇头（带方向指示）
     */
    drawSnakeHead(x, y, cellSize, direction) {
        const ctx = this.ctx;
        const padding = 2;

        // 绘制头部矩形
        ctx.fillStyle = this.colors.snakeHead;
        ctx.fillRect(
            x + padding,
            y + padding,
            cellSize - padding * 2,
            cellSize - padding * 2
        );

        // 绘制方向指示（眼睛）
        ctx.fillStyle = '#ffffff';
        const eyeSize = cellSize / 6;
        
        let eye1X, eye1Y, eye2X, eye2Y;
        
        switch (direction) {
            case GAME_CONFIG.DIRECTIONS.UP:
                eye1X = x + cellSize * 0.3;
                eye1Y = y + cellSize * 0.3;
                eye2X = x + cellSize * 0.7;
                eye2Y = y + cellSize * 0.3;
                break;
            case GAME_CONFIG.DIRECTIONS.DOWN:
                eye1X = x + cellSize * 0.3;
                eye1Y = y + cellSize * 0.7;
                eye2X = x + cellSize * 0.7;
                eye2Y = y + cellSize * 0.7;
                break;
            case GAME_CONFIG.DIRECTIONS.LEFT:
                eye1X = x + cellSize * 0.3;
                eye1Y = y + cellSize * 0.3;
                eye2X = x + cellSize * 0.3;
                eye2Y = y + cellSize * 0.7;
                break;
            case GAME_CONFIG.DIRECTIONS.RIGHT:
                eye1X = x + cellSize * 0.7;
                eye1Y = y + cellSize * 0.3;
                eye2X = x + cellSize * 0.7;
                eye2Y = y + cellSize * 0.7;
                break;
        }

        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 绘制蛇身（带渐变效果）
     */
    drawSnakeBody(x, y, cellSize, index, totalLength) {
        const ctx = this.ctx;
        const padding = 2;

        // 根据位置计算颜色渐变
        const brightness = 1 - (index / totalLength) * 0.3;
        const color = this.adjustBrightness(this.colors.snakeBody, brightness);

        ctx.fillStyle = color;
        ctx.fillRect(
            x + padding,
            y + padding,
            cellSize - padding * 2,
            cellSize - padding * 2
        );
    }

    /**
     * 绘制食物（带闪烁动画）
     */
    drawFood(food, cellSize) {
        const ctx = this.ctx;
        const x = food.position.x * cellSize;
        const y = food.position.y * cellSize;
        const centerX = x + cellSize / 2;
        const centerY = y + cellSize / 2;

        // 更新脉冲动画相位
        this.foodPulsePhase += 0.1;
        const pulseScale = 1 + Math.sin(this.foodPulsePhase) * 0.1;

        const radius = (cellSize / 2 - 4) * pulseScale;

        // 选择颜色
        const color = food.type === GAME_CONFIG.FOOD_TYPES.BONUS
            ? this.colors.bonusFood
            : this.colors.normalFood;

        // 绘制食物圆形
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();

        // 奖励食物添加额外效果
        if (food.type === GAME_CONFIG.FOOD_TYPES.BONUS) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius + 3, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    /**
     * 渲染完整的一帧
     */
    render(gameState, snake, food) {
        // 清除画布
        this.clear();

        // 绘制背景网格
        this.drawGrid(gameState.cellSize, gameState.gridSize);

        // 绘制食物
        if (food) {
            this.drawFood(food, gameState.cellSize);
        }

        // 绘制蛇
        this.drawSnake(snake, gameState.cellSize);
    }

    /**
     * 播放游戏结束震动效果
     */
    playGameOverShake() {
        const originalTransform = this.canvas.style.transform;
        let shakeCount = 0;
        const maxShakes = 6;

        const shake = () => {
            if (shakeCount >= maxShakes) {
                this.canvas.style.transform = originalTransform;
                return;
            }

            const offsetX = (Math.random() - 0.5) * 10;
            const offsetY = (Math.random() - 0.5) * 10;
            this.canvas.style.transform = `translate(${offsetX}px, ${offsetY}px)`;

            shakeCount++;
            setTimeout(shake, 50);
        };

        shake();
    }

    /**
     * 调整颜色亮度
     */
    adjustBrightness(color, factor) {
        // 简单的亮度调整
        const hex = color.replace('#', '');
        const r = Math.min(255, Math.floor(parseInt(hex.substr(0, 2), 16) * factor));
        const g = Math.min(255, Math.floor(parseInt(hex.substr(2, 2), 16) * factor));
        const b = Math.min(255, Math.floor(parseInt(hex.substr(4, 2), 16) * factor));

        return `rgb(${r}, ${g}, ${b})`;
    }

    /**
     * 重置网格缓存
     */
    resetGridCache() {
        this.gridCached = false;
    }

    /**
     * 获取Canvas尺寸
     */
    getCanvasSize() {
        return {
            width: this.canvas.width,
            height: this.canvas.height
        };
    }
}
