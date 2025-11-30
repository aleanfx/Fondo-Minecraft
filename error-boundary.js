class ErrorBoundary {
    constructor(errorHandler = console.error) {
        this.errorHandler = errorHandler;
        this.errorLog = [];
    }

    // Wrap a function with error handling
    wrap(fn) {
        return (...args) => {
            try {
                return fn(...args);
            } catch (error) {
                this.handleError(error);
                return null;
            }
        };
    }

    // Handle and log errors
    handleError(error, context = {}) {
        const errorEntry = {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            context
        };

        // Log to console
        this.errorHandler(errorEntry);

        // Store in error log
        this.errorLog.push(errorEntry);

        // Optionally send to error tracking service
        this.reportError(errorEntry);
    }

    // Optional error reporting mechanism
    reportError(errorEntry) {
        // In a real application, this would send errors to a tracking service
        if (navigator.onLine) {
            try {
                // Example: fetch to error reporting endpoint
                fetch('/api/error-report', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(errorEntry)
                });
            } catch (reportError) {
                console.error('Failed to report error', reportError);
            }
        }
    }

    // Clear error log
    clearErrorLog() {
        this.errorLog = [];
    }

    // Get error statistics
    getErrorStats() {
        return {
            totalErrors: this.errorLog.length,
            recentErrors: this.errorLog.slice(-10)
        };
    }
}

// Export as singleton
export const errorBoundary = new ErrorBoundary();