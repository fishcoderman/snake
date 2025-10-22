/**
 * 输入管理器
 * 统一管理键盘和触屏输入
 */

class InputManager {
    constructor() {
        this.inputListeners = [];
        this.pauseListeners = [];
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchStartTime = 0;
        this.isEnabled = true;
        
        // 手势识别配置
        this.SWIPE_THRESHOLD = 30;      // 最小滑动距离（像素）
        this.SWIPE_MAX_TIME = 500;      // 最大滑动时间（毫秒）
        this.TAP_MAX_TIME = 200;        // 点击最大时长（毫秒）
        
        this.setupKeyboardListeners();
        this.setupTouchListeners();
    }

    /**
     * 设置键盘事件监听
     */
    setupKeyboardListeners() {
        document.addEventListener('keydown', (e) => {
            if (!this.isEnabled) return;
            
            const direction = this.mapKeyToDirection(e.key);
            
            if (direction) {
                e.preventDefault();
                this.notifyDirectionListeners(direction);
            } else if (e.key === ' ' || e.key === 'Spacebar') {
                e.preventDefault();
                this.notifyPauseListeners();
            }
        });
    }

    /**
     * 映射按键到方向
     */
    mapKeyToDirection(key) {
        const keyMap = {
            'ArrowUp': GAME_CONFIG.DIRECTIONS.UP,
            'ArrowDown': GAME_CONFIG.DIRECTIONS.DOWN,
            'ArrowLeft': GAME_CONFIG.DIRECTIONS.LEFT,
            'ArrowRight': GAME_CONFIG.DIRECTIONS.RIGHT,
            'w': GAME_CONFIG.DIRECTIONS.UP,
            'W': GAME_CONFIG.DIRECTIONS.UP,
            's': GAME_CONFIG.DIRECTIONS.DOWN,
            'S': GAME_CONFIG.DIRECTIONS.DOWN,
            'a': GAME_CONFIG.DIRECTIONS.LEFT,
            'A': GAME_CONFIG.DIRECTIONS.LEFT,
            'd': GAME_CONFIG.DIRECTIONS.RIGHT,
            'D': GAME_CONFIG.DIRECTIONS.RIGHT
        };

        return keyMap[key] || null;
    }

    /**
     * 设置触摸事件监听
     */
    setupTouchListeners() {
        // 触摸开始
        document.addEventListener('touchstart', (e) => {
            if (!this.isEnabled) return;
            
            const touch = e.touches[0];
            this.touchStartX = touch.clientX;
            this.touchStartY = touch.clientY;
            this.touchStartTime = Date.now();
        }, { passive: true });

        // 触摸结束
        document.addEventListener('touchend', (e) => {
            if (!this.isEnabled) return;
            
            const touch = e.changedTouches[0];
            const touchEndX = touch.clientX;
            const touchEndY = touch.clientY;
            const touchEndTime = Date.now();
            
            this.handleTouchGesture(
                this.touchStartX,
                this.touchStartY,
                touchEndX,
                touchEndY,
                touchEndTime - this.touchStartTime
            );
        }, { passive: true });
    }

    /**
     * 处理触摸手势
     */
    handleTouchGesture(startX, startY, endX, endY, duration) {
        const deltaX = endX - startX;
        const deltaY = endY - startY;
        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);

        // 检测点击（暂停/继续）
        if (duration < this.TAP_MAX_TIME && 
            absDeltaX < 10 && 
            absDeltaY < 10) {
            // 这是一次点击，但不触发暂停，因为可能点击的是按钮
            return;
        }

        // 检测滑动手势
        if (duration > this.SWIPE_MAX_TIME) {
            return;  // 手势太慢
        }

        // 判断滑动方向
        if (absDeltaX > this.SWIPE_THRESHOLD || absDeltaY > this.SWIPE_THRESHOLD) {
            let direction;

            if (absDeltaX > absDeltaY) {
                // 水平滑动
                direction = deltaX > 0 
                    ? GAME_CONFIG.DIRECTIONS.RIGHT 
                    : GAME_CONFIG.DIRECTIONS.LEFT;
            } else {
                // 垂直滑动
                direction = deltaY > 0 
                    ? GAME_CONFIG.DIRECTIONS.DOWN 
                    : GAME_CONFIG.DIRECTIONS.UP;
            }

            this.notifyDirectionListeners(direction);
        }
    }

    /**
     * 添加方向输入监听器
     */
    addDirectionListener(callback) {
        if (typeof callback === 'function') {
            this.inputListeners.push(callback);
        }
    }

    /**
     * 移除方向输入监听器
     */
    removeDirectionListener(callback) {
        const index = this.inputListeners.indexOf(callback);
        if (index > -1) {
            this.inputListeners.splice(index, 1);
        }
    }

    /**
     * 通知方向监听器
     */
    notifyDirectionListeners(direction) {
        this.inputListeners.forEach(callback => {
            try {
                callback(direction);
            } catch (e) {
                console.error('Error in input listener:', e);
            }
        });
    }

    /**
     * 添加暂停输入监听器
     */
    addPauseListener(callback) {
        if (typeof callback === 'function') {
            this.pauseListeners.push(callback);
        }
    }

    /**
     * 移除暂停输入监听器
     */
    removePauseListener(callback) {
        const index = this.pauseListeners.indexOf(callback);
        if (index > -1) {
            this.pauseListeners.splice(index, 1);
        }
    }

    /**
     * 通知暂停监听器
     */
    notifyPauseListeners() {
        this.pauseListeners.forEach(callback => {
            try {
                callback();
            } catch (e) {
                console.error('Error in pause listener:', e);
            }
        });
    }

    /**
     * 启用输入
     */
    enable() {
        this.isEnabled = true;
    }

    /**
     * 禁用输入
     */
    disable() {
        this.isEnabled = false;
    }

    /**
     * 清理所有监听器
     */
    clearListeners() {
        this.inputListeners = [];
        this.pauseListeners = [];
    }

    /**
     * 设置虚拟按键监听（移动端）
     */
    setupVirtualButtons(container) {
        const buttons = container.querySelectorAll('.dpad-btn');
        
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const direction = button.getAttribute('data-direction');
                if (direction) {
                    this.notifyDirectionListeners(direction);
                }
            });

            // 添加触摸反馈
            button.addEventListener('touchstart', (e) => {
                e.preventDefault();
                button.classList.add('active');
            });

            button.addEventListener('touchend', (e) => {
                e.preventDefault();
                button.classList.remove('active');
                const direction = button.getAttribute('data-direction');
                if (direction) {
                    this.notifyDirectionListeners(direction);
                }
            });
        });
    }
}
