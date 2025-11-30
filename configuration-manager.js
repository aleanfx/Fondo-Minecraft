class ConfigurationManager {
    constructor() {
        // Default configuration
        this.defaultConfig = {
            mining: {
                baseMiningRate: 0.000001,
                maxMiningDuration: 12 * 60 * 60 * 1000, // 12 hours
                energyCost: 0.1
            },
            economy: {
                minWithdrawal: 5,
                transactionFee: 0.001,
                dailyRewardProbabilities: [
                    { amount: 0.0001, probability: 0.70 },
                    { amount: 0.001, probability: 0.20 },
                    { amount: 0.01, probability: 0.05 },
                    { amount: 0.1, probability: 0.02 },
                    { amount: 0.5, probability: 0.015 },
                    { amount: 1, probability: 0.013 },
                    { amount: 5, probability: 0.0019 },
                    { amount: 10, probability: 0.0001 }
                ]
            },
            upgrades: {
                maxLevel: 10,
                baseCost: 10,
                costMultiplier: 1.5
            },
            ui: {
                theme: 'minecraft',
                language: 'es',
                soundEnabled: true
            }
        };

        // Loaded configuration (may be modified)
        this.config = this.loadConfiguration();
    }

    // Load configuration from local storage or use default
    loadConfiguration() {
        try {
            const savedConfig = localStorage.getItem('gameConfig');
            return savedConfig 
                ? { ...this.defaultConfig, ...JSON.parse(savedConfig) } 
                : { ...this.defaultConfig };
        } catch (error) {
            console.error('Failed to load configuration:', error);
            return { ...this.defaultConfig };
        }
    }

    // Get a specific configuration value
    get(key, defaultValue) {
        // Support nested key lookup
        return this.getNestedValue(this.config, key) || defaultValue;
    }

    // Set a configuration value
    set(key, value) {
        this.setNestedValue(this.config, key, value);
        this.saveConfiguration();
    }

    // Helper to get nested object values
    getNestedValue(obj, path) {
        return path.split('.').reduce((acc, part) => 
            acc && acc[part], obj);
    }

    // Helper to set nested object values
    setNestedValue(obj, path, value) {
        const parts = path.split('.');
        const last = parts.pop();
        const target = parts.reduce((acc, part) => 
            acc[part] = acc[part] || {}, obj);
        target[last] = value;
    }

    // Save configuration to local storage
    saveConfiguration() {
        try {
            localStorage.setItem('gameConfig', JSON.stringify(this.config));
        } catch (error) {
            console.error('Failed to save configuration:', error);
        }
    }

    // Reset to default configuration
    reset() {
        this.config = { ...this.defaultConfig };
        this.saveConfiguration();
    }

    // Validate configuration
    validate() {
        const validations = {
            'mining.baseMiningRate': (val) => val > 0,
            'economy.minWithdrawal': (val) => val >= 0,
            'ui.language': (val) => ['es', 'en'].includes(val)
        };

        const errors = [];
        
        Object.entries(validations).forEach(([key, validator]) => {
            const value = this.get(key);
            if (!validator(value)) {
                errors.push(`Invalid configuration for ${key}: ${value}`);
            }
        });

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}

// Export as singleton
export const configManager = new ConfigurationManager();