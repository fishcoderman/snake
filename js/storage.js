/**
 * 本地存储服务
 * 负责游戏数据的持久化存储
 */

class StorageService {
    constructor() {
        this.KEYS = {
            HIGH_SCORE: 'snakeGame_highScore',
            DIFFICULTY: 'snakeGame_difficulty',
            SOUND_ENABLED: 'snakeGame_soundEnabled'
        };
    }

    /**
     * 保存最高分
     */
    saveHighScore(score) {
        try {
            localStorage.setItem(this.KEYS.HIGH_SCORE, score.toString());
            return true;
        } catch (e) {
            console.error('Failed to save high score:', e);
            return false;
        }
    }

    /**
     * 加载最高分
     */
    loadHighScore() {
        try {
            const score = localStorage.getItem(this.KEYS.HIGH_SCORE);
            return score ? parseInt(score, 10) : 0;
        } catch (e) {
            console.error('Failed to load high score:', e);
            return 0;
        }
    }

    /**
     * 保存难度设置
     */
    saveDifficulty(difficulty) {
        try {
            localStorage.setItem(this.KEYS.DIFFICULTY, difficulty);
            return true;
        } catch (e) {
            console.error('Failed to save difficulty:', e);
            return false;
        }
    }

    /**
     * 加载难度设置
     */
    loadDifficulty() {
        try {
            const difficulty = localStorage.getItem(this.KEYS.DIFFICULTY);
            return difficulty || 'MEDIUM';
        } catch (e) {
            console.error('Failed to load difficulty:', e);
            return 'MEDIUM';
        }
    }

    /**
     * 保存音效开关状态
     */
    saveSoundEnabled(enabled) {
        try {
            localStorage.setItem(this.KEYS.SOUND_ENABLED, enabled.toString());
            return true;
        } catch (e) {
            console.error('Failed to save sound setting:', e);
            return false;
        }
    }

    /**
     * 加载音效开关状态
     */
    loadSoundEnabled() {
        try {
            const enabled = localStorage.getItem(this.KEYS.SOUND_ENABLED);
            return enabled === null ? true : enabled === 'true';
        } catch (e) {
            console.error('Failed to load sound setting:', e);
            return true;
        }
    }

    /**
     * 清除所有游戏数据
     */
    clearAll() {
        try {
            Object.values(this.KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (e) {
            console.error('Failed to clear storage:', e);
            return false;
        }
    }
}

/**
 * 状态管理器
 * 管理游戏状态转换和验证
 */
class StateManager {
    constructor() {
        this.currentState = GAME_CONFIG.GAME_STATES.IDLE;
        this.previousState = null;
        this.stateListeners = [];
        
        // 定义有效的状态转换
        this.validTransitions = {
            [GAME_CONFIG.GAME_STATES.IDLE]: [
                GAME_CONFIG.GAME_STATES.PLAYING
            ],
            [GAME_CONFIG.GAME_STATES.PLAYING]: [
                GAME_CONFIG.GAME_STATES.PAUSED,
                GAME_CONFIG.GAME_STATES.GAME_OVER
            ],
            [GAME_CONFIG.GAME_STATES.PAUSED]: [
                GAME_CONFIG.GAME_STATES.PLAYING,
                GAME_CONFIG.GAME_STATES.IDLE
            ],
            [GAME_CONFIG.GAME_STATES.GAME_OVER]: [
                GAME_CONFIG.GAME_STATES.IDLE,
                GAME_CONFIG.GAME_STATES.PLAYING
            ]
        };
    }

    /**
     * 改变游戏状态
     */
    changeState(newState) {
        // 验证状态转换是否有效
        if (!this.isValidTransition(newState)) {
            console.warn(`Invalid state transition: ${this.currentState} -> ${newState}`);
            return false;
        }

        this.previousState = this.currentState;
        this.currentState = newState;

        // 通知所有监听器
        this.notifyListeners(newState, this.previousState);

        return true;
    }

    /**
     * 验证状态转换是否有效
     */
    isValidTransition(newState) {
        const allowedStates = this.validTransitions[this.currentState];
        return allowedStates && allowedStates.includes(newState);
    }

    /**
     * 获取当前状态
     */
    getCurrentState() {
        return this.currentState;
    }

    /**
     * 获取上一个状态
     */
    getPreviousState() {
        return this.previousState;
    }

    /**
     * 检查是否处于某个状态
     */
    isState(state) {
        return this.currentState === state;
    }

    /**
     * 添加状态变化监听器
     */
    addListener(callback) {
        if (typeof callback === 'function') {
            this.stateListeners.push(callback);
        }
    }

    /**
     * 移除状态变化监听器
     */
    removeListener(callback) {
        const index = this.stateListeners.indexOf(callback);
        if (index > -1) {
            this.stateListeners.splice(index, 1);
        }
    }

    /**
     * 通知所有监听器状态已改变
     */
    notifyListeners(newState, oldState) {
        this.stateListeners.forEach(callback => {
            try {
                callback(newState, oldState);
            } catch (e) {
                console.error('Error in state listener:', e);
            }
        });
    }

    /**
     * 重置状态管理器
     */
    reset() {
        this.previousState = this.currentState;
        this.currentState = GAME_CONFIG.GAME_STATES.IDLE;
        this.notifyListeners(this.currentState, this.previousState);
    }
}
