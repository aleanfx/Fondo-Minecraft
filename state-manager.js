class StateManager {
    constructor() {
        this.state = {
            balance: 0,
            totalMined: 0,
            mining: {
                isActive: false,
                startTime: null,
                endTime: null
            },
            inventory: {
                weapons: [],
                armor: [],
                equippedWeapon: null,
                equippedArmor: []
            },
            dailyReward: {
                lastClaimedTime: null,
                availableReward: null
            },
            upgrades: {
                miningRate: 1,
                efficiency: 1
            }
        };

        // Create a proxy for state to enable change tracking
        this.stateProxy = new Proxy(this.state, {
            set: (target, property, value) => {
                const oldValue = target[property];
                target[property] = value;
                
                // Trigger change listeners
                this.notifyStateChange(property, oldValue, value);
                
                return true;
            }
        });

        this.listeners = new Map();
    }

    // Subscribe to specific state changes
    subscribe(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, new Set());
        }
        this.listeners.get(key).add(callback);
    }

    // Unsubscribe from state changes
    unsubscribe(key, callback) {
        const keyListeners = this.listeners.get(key);
        if (keyListeners) {
            keyListeners.delete(callback);
        }
    }

    // Notify listeners of state changes
    notifyStateChange(key, oldValue, newValue) {
        const keyListeners = this.listeners.get(key);
        if (keyListeners) {
            keyListeners.forEach(callback => {
                callback(newValue, oldValue);
            });
        }
    }

    // Persist state to local storage
    persist() {
        try {
            localStorage.setItem('gameState', JSON.stringify(this.state));
        } catch (error) {
            console.error('Failed to persist state:', error);
        }
    }

    // Restore state from local storage
    restore() {
        try {
            const savedState = localStorage.getItem('gameState');
            if (savedState) {
                const parsedState = JSON.parse(savedState);
                Object.assign(this.state, parsedState);
                return true;
            }
        } catch (error) {
            console.error('Failed to restore state:', error);
        }
        return false;
    }

    // Reset state to default
    reset() {
        this.state = {
            balance: 0,
            totalMined: 0,
            mining: {
                isActive: false,
                startTime: null,
                endTime: null
            },
            inventory: {
                weapons: [],
                armor: [],
                equippedWeapon: null,
                equippedArmor: []
            },
            dailyReward: {
                lastClaimedTime: null,
                availableReward: null
            },
            upgrades: {
                miningRate: 1,
                efficiency: 1
            }
        };
        this.persist();
    }
}

// Export as singleton
export const stateManager = new StateManager();