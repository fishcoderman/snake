/**
 * 主入口文件
 * 初始化应用程序
 */

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', () => {
    try {
        // 创建游戏控制器
        const gameController = new GameController('gameCanvas');
        
        // 创建UI管理器
        const uiManager = new UIManager(gameController);
        
        console.log('Snake Game initialized successfully!');
        console.log('Use arrow keys or WASD to control the snake');
        console.log('Press SPACE to pause/resume');
        
    } catch (error) {
        console.error('Failed to initialize game:', error);
        
        // 显示错误信息给用户
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #e94560;
            color: white;
            padding: 20px;
            border-radius: 10px;
            font-family: Arial, sans-serif;
            z-index: 10000;
        `;
        errorDiv.innerHTML = `
            <h2>游戏初始化失败</h2>
            <p>${error.message}</p>
            <p>请刷新页面重试</p>
        `;
        document.body.appendChild(errorDiv);
    }
});

// 防止页面滚动（特别是在移动端）
document.addEventListener('touchmove', (e) => {
    if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
    }
}, { passive: false });

// 防止双击缩放（移动端）
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);
