/**
 * 游戏控制层
 * 负责游戏循环和生命周期管理
 */

class GameController {
    constructor(canvasId) {
        // 获取Canvas元素
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            throw new Error(`Canvas element with id "${canvasId}" not found`);
        }

        // 初始化各个模块
        this.renderer = new Renderer(this.canvas);
        this.gameLogic = new GameLogic();
        this.inputManager = new InputManager();
        this.stateManager = new StateManager();
        this.storageService = new StorageService();

        // 游戏循环相关
        this.gameLoopId = null;
        this.lastUpdateTime = 0;
        this.animationFrameId = null;

        // 配置
        this.currentDifficulty = this.storageService.loadDifficulty();

        // 初始化事件监听
        this.setupEventListeners();
    }

    /**
     * 设置事件监听
     */
    setupEventListeners() {
        // 输入事件
        this.inputManager.addDirectionListener((direction) => {
            this.handleDirectionInput(direction);
        });

        this.inputManager.addPauseListener(() => {
            this.handlePauseInput();
        });

        // 游戏逻辑事件
        this.gameLogic.onFoodEaten((food, points, totalScore) => {
            this.handleFoodEaten(food, points, totalScore);
        });

        this.gameLogic.onGameOver((finalScore, collisions) => {
            this.handleGameOver(finalScore, collisions);
        });

        // 状态变化事件
        this.stateManager.addListener((newState, oldState) => {
            this.handleStateChange(newState, oldState);
        });

        // 窗口大小调整
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    /**
     * 初始化游戏
     */
    initializeGame(difficulty) {
        // 设置难度
        this.currentDifficulty = difficulty || this.currentDifficulty;
        this.storageService.saveDifficulty(this.currentDifficulty);

        // 初始化游戏逻辑
        const { snake, food, gameState } = this.gameLogic.initialize(this.currentDifficulty);

        // 设置Canvas尺寸
        this.setupCanvas(gameState);

        // 加载最高分
        gameState.highScore = this.storageService.loadHighScore();

        return { snake, food, gameState };
    }

    /**
     * 设置Canvas尺寸
     */
    setupCanvas(gameState) {
        // 根据屏幕大小和设备类型确定Canvas尺寸
        const maxCanvasSize = this.getMaxCanvasSize();
        const size = Math.min(maxCanvasSize.width, maxCanvasSize.height);

        // 初始化Canvas
        this.renderer.initializeCanvas(size, size);

        // 计算单元格大小
        this.gameLogic.calculateCellSize(size, size);
    }

    /**
     * 获取最大Canvas尺寸
     */
    getMaxCanvasSize() {
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;

        // 桌面端和移动端的不同处理
        if (windowWidth >= 1024) {
            return { width: 600, height: 600 };
        } else if (windowWidth >= 768) {
            return { width: 500, height: 500 };
        } else {
            const size = Math.min(windowWidth * 0.9, windowHeight * 0.6);
            return { width: size, height: size };
        }
    }

    /**
     * 开始游戏
     */
    startGame(difficulty) {
        // 初始化游戏
        this.initializeGame(difficulty);

        // 改变状态为游戏中
        this.stateManager.changeState(GAME_CONFIG.GAME_STATES.PLAYING);

        // 启动游戏循环
        this.startGameLoop();
    }

    /**
     * 启动游戏循环
     */
    startGameLoop() {
        this.lastUpdateTime = Date.now();
        this.gameLoop();
    }

    /**
     * 游戏循环
     */
    gameLoop() {
        // 检查是否应该继续循环
        if (!this.stateManager.isState(GAME_CONFIG.GAME_STATES.PLAYING)) {
            return;
        }

        const currentTime = Date.now();
        const deltaTime = currentTime - this.lastUpdateTime;
        const updateInterval = this.gameLogic.getGameSpeed();

        // 只在达到更新间隔时更新游戏状态
        if (deltaTime >= updateInterval) {
            // 更新游戏逻辑
            const result = this.gameLogic.update();

            // 检查是否应该继续
            if (!result.continue) {
                return;
            }

            this.lastUpdateTime = currentTime;
        }

        // 渲染当前帧
        this.render();

        // 请求下一帧
        this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * 停止游戏循环
     */
    stopGameLoop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    /**
     * 渲染游戏画面
     */
    render() {
        if (!this.gameLogic.isValid()) {
            return;
        }

        this.renderer.render(
            this.gameLogic.gameState,
            this.gameLogic.snake,
            this.gameLogic.food
        );
    }

    /**
     * 暂停游戏
     */
    pauseGame() {
        if (this.stateManager.isState(GAME_CONFIG.GAME_STATES.PLAYING)) {
            this.stateManager.changeState(GAME_CONFIG.GAME_STATES.PAUSED);
            this.stopGameLoop();
        }
    }

    /**
     * 继续游戏
     */
    resumeGame() {
        if (this.stateManager.isState(GAME_CONFIG.GAME_STATES.PAUSED)) {
            this.stateManager.changeState(GAME_CONFIG.GAME_STATES.PLAYING);
            this.startGameLoop();
        }
    }

    /**
     * 重新开始游戏
     */
    restartGame() {
        this.stopGameLoop();
        this.startGame(this.currentDifficulty);
    }

    /**
     * 返回菜单
     */
    returnToMenu() {
        this.stopGameLoop();
        this.stateManager.changeState(GAME_CONFIG.GAME_STATES.IDLE);
    }

    /**
     * 处理方向输入
     */
    handleDirectionInput(direction) {
        if (this.stateManager.isState(GAME_CONFIG.GAME_STATES.PLAYING)) {
            this.gameLogic.changeDirection(direction);
        }
    }

    /**
     * 处理暂停输入
     */
    handlePauseInput() {
        if (this.stateManager.isState(GAME_CONFIG.GAME_STATES.PLAYING)) {
            this.pauseGame();
        } else if (this.stateManager.isState(GAME_CONFIG.GAME_STATES.PAUSED)) {
            this.resumeGame();
        }
    }

    /**
     * 处理食物被吃事件
     */
    handleFoodEaten(food, points, totalScore) {
        // 可以在这里添加音效等
        console.log(`Food eaten! Points: ${points}, Total: ${totalScore}`);
    }

    /**
     * 处理游戏结束事件
     */
    handleGameOver(finalScore, collisions) {
        // 停止游戏循环
        this.stopGameLoop();

        // 播放震动效果
        this.renderer.playGameOverShake();

        // 更新最高分
        const gameState = this.gameLogic.gameState;
        const isNewHighScore = gameState.updateHighScore(finalScore);
        
        if (isNewHighScore) {
            this.storageService.saveHighScore(finalScore);
        }

        // 改变状态为游戏结束
        this.stateManager.changeState(GAME_CONFIG.GAME_STATES.GAME_OVER);

        console.log('Game Over!', { finalScore, collisions, isNewHighScore });
    }

    /**
     * 处理状态变化
     */
    handleStateChange(newState, oldState) {
        console.log(`State changed: ${oldState} -> ${newState}`);
    }

    /**
     * 处理窗口大小调整
     */
    handleResize() {
        if (this.gameLogic.gameState) {
            this.setupCanvas(this.gameLogic.gameState);
            this.renderer.resetGridCache();
            this.render();
        }
    }

    /**
     * 获取当前游戏状态
     */
    getCurrentState() {
        return this.stateManager.getCurrentState();
    }

    /**
     * 获取游戏统计信息
     */
    getGameStats() {
        return this.gameLogic.getGameStats();
    }

    /**
     * 获取最高分
     */
    getHighScore() {
        return this.storageService.loadHighScore();
    }

    /**
     * 销毁游戏控制器
     */
    destroy() {
        this.stopGameLoop();
        this.inputManager.clearListeners();
        this.gameLogic.clearListeners();
    }
}
