/**
 * UI 组件管理器
 * 负责菜单、计分板、控制面板等UI组件的交互
 */

class UIManager {
    constructor(gameController) {
        this.gameController = gameController;
        
        // 获取DOM元素
        this.elements = {
            // 菜单相关
            gameMenu: document.getElementById('gameMenu'),
            startButton: document.getElementById('startButton'),
            difficultyButtons: document.querySelectorAll('.difficulty-btn'),
            
            // 游戏容器
            gameContainer: document.getElementById('gameContainer'),
            
            // 计分板
            currentScore: document.getElementById('currentScore'),
            highScore: document.getElementById('highScore'),
            
            // 控制按钮
            pauseButton: document.getElementById('pauseButton'),
            restartButton: document.getElementById('restartButton'),
            menuButton: document.getElementById('menuButton'),
            
            // 移动端控制
            mobileControls: document.getElementById('mobileControls'),
            
            // 覆盖层
            pauseOverlay: document.getElementById('pauseOverlay'),
            gameOverOverlay: document.getElementById('gameOverOverlay'),
            finalScore: document.getElementById('finalScore'),
            newHighScore: document.getElementById('newHighScore'),
            playAgainButton: document.getElementById('playAgainButton'),
            backToMenuButton: document.getElementById('backToMenuButton')
        };

        // 当前选中的难度
        this.selectedDifficulty = 'MEDIUM';

        // 初始化UI
        this.initialize();
    }

    /**
     * 初始化UI
     */
    initialize() {
        // 设置事件监听
        this.setupEventListeners();
        
        // 加载保存的难度设置
        const savedDifficulty = this.gameController.storageService.loadDifficulty();
        this.selectDifficulty(savedDifficulty);
        
        // 显示最高分
        this.updateHighScore(this.gameController.getHighScore());
        
        // 检测是否为移动设备
        this.setupMobileControls();
    }

    /**
     * 设置事件监听
     */
    setupEventListeners() {
        // 难度选择按钮
        this.elements.difficultyButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const difficulty = btn.getAttribute('data-difficulty');
                this.selectDifficulty(difficulty);
            });
        });

        // 开始游戏按钮
        this.elements.startButton.addEventListener('click', () => {
            this.startGame();
        });

        // 暂停按钮
        this.elements.pauseButton.addEventListener('click', () => {
            this.togglePause();
        });

        // 重新开始按钮
        this.elements.restartButton.addEventListener('click', () => {
            this.restartGame();
        });

        // 返回菜单按钮
        this.elements.menuButton.addEventListener('click', () => {
            this.returnToMenu();
        });

        // 游戏结束界面按钮
        this.elements.playAgainButton.addEventListener('click', () => {
            this.playAgain();
        });

        this.elements.backToMenuButton.addEventListener('click', () => {
            this.returnToMenu();
        });

        // 暂停覆盖层点击继续
        this.elements.pauseOverlay.addEventListener('click', () => {
            this.togglePause();
        });

        // 监听状态变化
        this.gameController.stateManager.addListener((newState, oldState) => {
            this.handleStateChange(newState, oldState);
        });

        // 监听分数变化
        this.gameController.gameLogic.onFoodEaten((food, points, totalScore) => {
            this.updateScore(totalScore);
            this.animateScoreIncrease(points);
        });
    }

    /**
     * 选择难度
     */
    selectDifficulty(difficulty) {
        this.selectedDifficulty = difficulty;
        
        // 更新按钮样式
        this.elements.difficultyButtons.forEach(btn => {
            if (btn.getAttribute('data-difficulty') === difficulty) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    /**
     * 开始游戏
     */
    startGame() {
        this.gameController.startGame(this.selectedDifficulty);
    }

    /**
     * 切换暂停状态
     */
    togglePause() {
        const state = this.gameController.getCurrentState();
        
        if (state === GAME_CONFIG.GAME_STATES.PLAYING) {
            this.gameController.pauseGame();
        } else if (state === GAME_CONFIG.GAME_STATES.PAUSED) {
            this.gameController.resumeGame();
        }
    }

    /**
     * 重新开始游戏
     */
    restartGame() {
        this.gameController.restartGame();
        this.resetScore();
    }

    /**
     * 返回菜单
     */
    returnToMenu() {
        this.gameController.returnToMenu();
    }

    /**
     * 再玩一次
     */
    playAgain() {
        this.hideGameOverOverlay();
        this.restartGame();
    }

    /**
     * 处理状态变化
     */
    handleStateChange(newState, oldState) {
        switch (newState) {
            case GAME_CONFIG.GAME_STATES.IDLE:
                this.showMenu();
                break;
            case GAME_CONFIG.GAME_STATES.PLAYING:
                this.showGame();
                this.hidePauseOverlay();
                this.updatePauseButton(false);
                break;
            case GAME_CONFIG.GAME_STATES.PAUSED:
                this.showPauseOverlay();
                this.updatePauseButton(true);
                break;
            case GAME_CONFIG.GAME_STATES.GAME_OVER:
                this.showGameOverOverlay();
                break;
        }
    }

    /**
     * 显示菜单
     */
    showMenu() {
        this.elements.gameMenu.style.display = 'flex';
        this.elements.gameContainer.style.display = 'none';
        this.hideGameOverOverlay();
        this.hidePauseOverlay();
    }

    /**
     * 显示游戏画面
     */
    showGame() {
        this.elements.gameMenu.style.display = 'none';
        this.elements.gameContainer.style.display = 'flex';
        this.resetScore();
    }

    /**
     * 显示暂停覆盖层
     */
    showPauseOverlay() {
        this.elements.pauseOverlay.style.display = 'flex';
    }

    /**
     * 隐藏暂停覆盖层
     */
    hidePauseOverlay() {
        this.elements.pauseOverlay.style.display = 'none';
    }

    /**
     * 显示游戏结束覆盖层
     */
    showGameOverOverlay() {
        const stats = this.gameController.getGameStats();
        const highScore = this.gameController.getHighScore();
        const isNewHighScore = stats.score >= highScore;

        this.elements.finalScore.textContent = stats.score;
        
        if (isNewHighScore && stats.score > 0) {
            this.elements.newHighScore.style.display = 'block';
        } else {
            this.elements.newHighScore.style.display = 'none';
        }

        this.elements.gameOverOverlay.style.display = 'flex';
    }

    /**
     * 隐藏游戏结束覆盖层
     */
    hideGameOverOverlay() {
        this.elements.gameOverOverlay.style.display = 'none';
    }

    /**
     * 更新分数显示
     */
    updateScore(score) {
        this.elements.currentScore.textContent = score;
    }

    /**
     * 更新最高分显示
     */
    updateHighScore(score) {
        this.elements.highScore.textContent = score;
    }

    /**
     * 重置分数显示
     */
    resetScore() {
        this.updateScore(0);
        this.updateHighScore(this.gameController.getHighScore());
    }

    /**
     * 分数增加动画
     */
    animateScoreIncrease(points) {
        const scoreElement = this.elements.currentScore;
        
        // 添加动画类
        scoreElement.classList.add('score-increase');
        
        // 移除动画类
        setTimeout(() => {
            scoreElement.classList.remove('score-increase');
        }, 300);
    }

    /**
     * 更新暂停按钮文本
     */
    updatePauseButton(isPaused) {
        const btnText = this.elements.pauseButton.querySelector('.btn-text');
        btnText.textContent = isPaused ? '继续' : '暂停';
    }

    /**
     * 设置移动端控制
     */
    setupMobileControls() {
        const isMobile = window.innerWidth < 768 || 
                        ('ontouchstart' in window) || 
                        (navigator.maxTouchPoints > 0);

        if (isMobile && this.elements.mobileControls) {
            this.elements.mobileControls.style.display = 'block';
            
            // 设置虚拟按键
            this.gameController.inputManager.setupVirtualButtons(
                this.elements.mobileControls
            );
        } else if (this.elements.mobileControls) {
            this.elements.mobileControls.style.display = 'none';
        }
    }

    /**
     * 显示提示消息
     */
    showMessage(message, duration = 2000) {
        // 创建消息元素
        const messageDiv = document.createElement('div');
        messageDiv.className = 'game-message';
        messageDiv.textContent = message;
        
        document.body.appendChild(messageDiv);
        
        // 自动移除
        setTimeout(() => {
            messageDiv.classList.add('fade-out');
            setTimeout(() => {
                document.body.removeChild(messageDiv);
            }, 300);
        }, duration);
    }
}
