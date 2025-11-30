// Moved to project root from modules/daily-reward.js
export class DailyRewardManager {
    constructor(game) {
        this.game = game;
        this.DAILY_REWARD_COOLDOWN = 24 * 60 * 60 * 1000; // 24 hours
    }

    initialize() {
        this.dailyRewardChest = document.getElementById('dailyRewardChest');
        this.dailyRewardOverlay = document.getElementById('dailyRewardOverlay');
        this.dailyRewardAmountEl = document.getElementById('dailyRewardAmount');
        this.claimDailyRewardBtn = document.getElementById('claimDailyReward');
        this.closeDailyRewardBtn = document.getElementById('closeDailyReward');

        this.setupEventListeners();
        this.checkDailyReward();
        setInterval(() => this.checkDailyReward(), 1000);
    }

    setupEventListeners() {
        this.dailyRewardChest.addEventListener('click', () => this.openDailyRewardModal());
        this.claimDailyRewardBtn.addEventListener('click', () => this.claimDailyReward());
        this.closeDailyRewardBtn.addEventListener('click', () => this.closeDailyRewardModal());
    }

    checkDailyReward() {
        const now = new Date().getTime();
        const lastRewardTime = localStorage.getItem('lastDailyRewardTime'); 

        if (!lastRewardTime) {
            this.markRewardAvailable();
            return;
        }

        const timeSinceLastReward = now - parseInt(lastRewardTime);

        if (timeSinceLastReward >= this.DAILY_REWARD_COOLDOWN) {
            this.markRewardAvailable();
        } else {
            this.updateRewardTimer(this.DAILY_REWARD_COOLDOWN - timeSinceLastReward);
        }
    }

    markRewardAvailable() {
        this.dailyRewardChest.classList.add('available');
        this.updateRewardTimer('Disponible');
    }

    updateRewardTimer(timeOrText) {
        let timerEl = this.dailyRewardChest.querySelector('.daily-reward-timer');
        if (!timerEl) {
            timerEl = document.createElement('div');
            timerEl.classList.add('daily-reward-timer');
            this.dailyRewardChest.appendChild(timerEl);
        }

        // If it's a number (milliseconds), format as time
        if (typeof timeOrText === 'number') {
            timerEl.textContent = this.formatTimeRemaining(timeOrText);
        } else {
            timerEl.textContent = timeOrText;
        }
    }

    formatTimeRemaining(milliseconds) {
        const hours = Math.floor(milliseconds / (1000 * 60 * 60));
        const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    openDailyRewardModal() {
        const now = new Date().getTime();
        const lastRewardTime = localStorage.getItem('lastDailyRewardTime') || 0;
        const timeSinceLastReward = now - parseInt(lastRewardTime);

        if (timeSinceLastReward < this.DAILY_REWARD_COOLDOWN) {
            const timeRemaining = this.formatTimeRemaining(this.DAILY_REWARD_COOLDOWN - timeSinceLastReward);
            alert(`Próxima recompensa disponible en: ${timeRemaining}`);
            return;
        }

        soundManager.playSound('openChest');

        const reward = this.selectDailyReward();
        this.dailyRewardAmountEl.textContent = this.game.formatter.formatLargeNumber(reward);
        this.dailyRewardOverlay.classList.remove('hidden');
    }

    claimDailyReward() {
        const reward = this.selectDailyReward();

        // Update balance through game's balance manager
        this.game.balanceManager.updateBalance(reward);

        // Update last reward time
        const now = new Date().getTime();
        localStorage.setItem('lastDailyRewardTime', now);

        soundManager.playSound('closeChest');

        this.checkDailyReward();
        this.closeDailyRewardModal();

        alert(`Has reclamado ${this.game.formatter.formatLargeNumber(reward)} USDT como recompensa diaria!`);
    }

    closeDailyRewardModal() {
        this.dailyRewardOverlay.classList.add('hidden');
    }

    selectDailyReward() {
        const randomValue = Math.random();
        let cumulativeProbability = 0;

        for (const reward of CONFIG.DAILY_REWARDS) {
            cumulativeProbability += reward.probability;
            if (randomValue <= cumulativeProbability) {
                return reward.amount;
            }
        }

        // Fallback to smallest reward
        return 0.0001;
    }
}