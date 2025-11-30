class AffiliateProgram {
    constructor() {
        this.initializeElements();
        this.initializeAffiliateLink();
        this.setupEventListeners();
        this.loadAffiliateStats();
        this.initializeReferralSystem();
    }

    initializeElements() {
        this.affiliateLinkInput = document.getElementById('affiliateLink');
        this.copyAffiliateButton = document.getElementById('copyAffiliateLink');
        this.totalReferralsEl = document.getElementById('totalReferrals');
        this.referralEarningsEl = document.getElementById('referralEarnings');
    }

    initializeAffiliateLink() {
        let userId = localStorage.getItem('userId');
        
        if (!userId) {
            userId = this.generateUniqueId();
            localStorage.setItem('userId', userId);
        }

        const baseUrl = window.location.origin;
        const fullAffiliateLink = `${baseUrl}?ref=${userId}`;
        
        // Store the full link in a data attribute for copying
        this.affiliateLinkInput.dataset.fullLink = fullAffiliateLink;

        // Display a shortened / ellipsized version (keeps layout compact)
        const shortDisplay = this.shortenLinkForDisplay(fullAffiliateLink);
        this.affiliateLinkInput.value = shortDisplay;
    }

    // New helper to shorten links visually while keeping full URL for copying
    shortenLinkForDisplay(fullLink) {
        try {
            const url = new URL(fullLink);
            const origin = url.origin;
            const ref = url.searchParams.get('ref') || '';
            // Keep origin + small ref suffix so it's compact
            const shortRef = ref.length > 8 ? ref.slice(0, 8) + '…' : ref;
            return `${origin}/?ref=${shortRef}`;
        } catch (e) {
            // fallback to ellipsized string if parsing fails
            return fullLink.length > 40 ? fullLink.slice(0, 37) + '…' : fullLink;
        }
    }

    setupEventListeners() {
        this.copyAffiliateButton.addEventListener('click', () => this.copyAffiliateLink());
    }

    async copyAffiliateLink() {
        const fullLink = this.affiliateLinkInput.dataset.fullLink || this.affiliateLinkInput.value;
        // Use navigator.clipboard when available for reliable copy
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(fullLink);
            } else {
                // Fallback for older browsers
                this.affiliateLinkInput.select();
                document.execCommand('copy');
            }
        } catch (err) {
            // fallback: try select+execCommand
            try {
                this.affiliateLinkInput.select();
                document.execCommand('copy');
            } catch (e) {
                console.warn('Could not copy affiliate link', e);
            }
        }

        // Visual feedback without causing layout shift: use fixed-width text and small font
        const previousText = this.copyAffiliateButton.textContent;
        const previousFontSize = this.copyAffiliateButton.style.fontSize || '';
        const previousPaddingLeft = this.copyAffiliateButton.style.paddingLeft || '';
        this.copyAffiliateButton.textContent = 'Copiado';
        this.copyAffiliateButton.setAttribute('aria-live', 'polite');

        // Tiny scale feedback (does not affect layout because button has fixed width in CSS)
        // Make the temporary label smaller so it fits the button without ellipsis
        this.copyAffiliateButton.style.fontSize = '0.65em';
        // reduce left padding slightly to maximize space
        this.copyAffiliateButton.style.paddingLeft = '6px';
        this.copyAffiliateButton.style.transform = 'scale(1.05)';
        setTimeout(() => {
            this.copyAffiliateButton.style.transform = 'scale(1)';
            // restore previous text and styles
            this.copyAffiliateButton.textContent = previousText;
            this.copyAffiliateButton.style.fontSize = previousFontSize;
            this.copyAffiliateButton.style.paddingLeft = previousPaddingLeft;
        }, 1500);
    }

    generateUniqueId() {
        return 'af_' + Math.random().toString(36).substr(2, 9);
    }

    loadAffiliateStats() {
        const totalReferrals = localStorage.getItem('totalReferrals') || 0;
        const referralEarnings = localStorage.getItem('referralEarnings') || '0.00';

        this.totalReferralsEl.textContent = totalReferrals;
        this.referralEarningsEl.textContent = referralEarnings;
    }

    updateReferralStats(newReferrals, newEarnings) {
        localStorage.setItem('totalReferrals', newReferrals);
        localStorage.setItem('referralEarnings', newEarnings.toFixed(2));
        
        this.totalReferralsEl.textContent = newReferrals;
        this.referralEarningsEl.textContent = newEarnings.toFixed(2);
    }

    initializeReferralSystem() {
        // Check for referral in URL
        const urlParams = new URLSearchParams(window.location.search);
        const referralCode = urlParams.get('ref');
        
        if (referralCode && referralCode !== this.getUserId()) {
            this.processReferral(referralCode);
        }
    }

    processReferral(referrerId) {
        // Logic to track referral
        let referrals = parseInt(localStorage.getItem('totalReferrals') || '0');
        referrals++;
        
        localStorage.setItem('totalReferrals', referrals.toString());
        this.totalReferralsEl.textContent = referrals;
    }

    getUserId() {
        return localStorage.getItem('userId');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AffiliateProgram();
});