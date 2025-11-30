// Moved to project root from modules/withdrawal-manager.js
export class WithdrawalManager {
    constructor(game) {
        this.game = game;
        this.MIN_WITHDRAWAL = 5; // Minimum withdrawal amount

        // Deposit addresses
        this.ADDRESSES = {
            trc20: 'TKWZMiBcffRwPyyW94XygRNbGe2Ez1CjV1',
            bep20: '0x233b61263EB0d5faa859e7D4D5591Da87929c003'
        };
    }

    initialize() {
        this.withdrawalToggleBtn = document.getElementById('toggleWithdrawal');
        this.withdrawalOverlay = document.getElementById('withdrawalOverlay');
        this.closeWithdrawalBtn = document.getElementById('closeWithdrawal');
        this.withdrawalForm = document.querySelector('.withdrawal-form');
        this.withdrawalAmountInput = document.getElementById('withdrawalAmount');
        this.withdrawalAddressInput = document.getElementById('withdrawalAddress');

        // Deposit elements
        this.depositToggleBtn = document.getElementById('toggleDeposit');
        this.depositOverlay = document.getElementById('depositOverlay');
        this.closeDepositBtn = document.getElementById('closeDeposit');
        this.depositForm = document.querySelector('.deposit-form');
        this.depositAmountInput = document.getElementById('depositAmount');
        this.depositAddressInput = document.getElementById('depositAddress');
        this.depositReceiptInput = document.getElementById('depositReceipt');

        // Network radios
        this.networkRadios = Array.from(document.querySelectorAll('input[name="depositNetwork"]'));

        this.setupEventListeners();
        this.setupNetworkListeners();
        this.updateDepositAddressFromNetwork(); // set initial address
    }

    setupEventListeners() {
        this.withdrawalToggleBtn.addEventListener('click', () => this.toggleWithdrawal());
        this.closeWithdrawalBtn.addEventListener('click', () => this.closeWithdrawal());
        this.withdrawalForm.addEventListener('submit', (e) => this.processWithdrawal(e));

        this.withdrawalOverlay.addEventListener('click', (event) => {
            if (event.target === this.withdrawalOverlay) {
                this.closeWithdrawal();
            }
        });

        // Deposit listeners
        if (this.depositToggleBtn) {
            this.depositToggleBtn.addEventListener('click', () => this.toggleDeposit());
        }
        if (this.closeDepositBtn) {
            this.closeDepositBtn.addEventListener('click', () => this.closeDeposit());
        }
        if (this.depositForm) {
            this.depositForm.addEventListener('submit', (e) => this.processDeposit(e));
        }
        if (this.depositOverlay) {
            this.depositOverlay.addEventListener('click', (event) => {
                if (event.target === this.depositOverlay) {
                    this.closeDeposit();
                }
            });
        }
    }

    setupNetworkListeners() {
        if (!this.networkRadios || !this.depositAddressInput) return;
        this.networkRadios.forEach(radio => {
            radio.addEventListener('change', () => this.updateDepositAddressFromNetwork());
        });
    }

    updateDepositAddressFromNetwork() {
        if (!this.depositAddressInput) return;
        const selected = (this.networkRadios.find(r => r.checked) || {}).value || 'trc20';
        this.depositAddressInput.value = this.ADDRESSES[selected] || '';
    }

    toggleWithdrawal() {
        this.withdrawalOverlay.classList.toggle('hidden');
    }

    closeWithdrawal() {
        this.withdrawalOverlay.classList.add('hidden');
        this.resetWithdrawalForm();
    }

    resetWithdrawalForm() {
        this.withdrawalAmountInput.value = '';
        this.withdrawalAddressInput.value = '';
    }

    processWithdrawal(event) {
        event.preventDefault();

        // Play withdrawal sound
        soundManager.playSound('withdrawal');

        const amount = parseFloat(this.withdrawalAmountInput.value);
        const address = this.withdrawalAddressInput.value.trim();

        // Validate withdrawal
        if (!this.validateWithdrawal(amount, address)) {
            return;
        }

        // Process withdrawal
        this.game.balance -= amount;
        this.game.updateUI();

        // Simulate withdrawal (in a real app, this would interact with a backend)
        this.showWithdrawalConfirmation(amount, address);
        this.closeWithdrawal();
    }

    // New deposit-related methods
    toggleDeposit() {
        if (!this.depositOverlay) return;
        this.depositOverlay.classList.toggle('hidden');

        // Prevent background scroll when deposit modal is open
        if (!this.depositOverlay.classList.contains('hidden')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    closeDeposit() {
        if (!this.depositOverlay) return;
        this.depositOverlay.classList.add('hidden');
        this.resetDepositForm();

        // Restore scrolling
        document.body.style.overflow = '';
    }

    resetDepositForm() {
        if (this.depositAmountInput) this.depositAmountInput.value = '';
        if (this.depositTxIdInput) this.depositTxIdInput.value = '';
        if (this.depositReceiptInput) this.depositReceiptInput.value = '';
        // reset network to default TRC20
        if (this.networkRadios && this.networkRadios.length) {
            this.networkRadios.forEach(r => r.checked = (r.value === 'trc20'));
            this.updateDepositAddressFromNetwork();
        }
    }

    async processDeposit(event) {
        event.preventDefault();

        // determine selected network
        const selectedNetwork = (this.networkRadios.find(r => r.checked) || {}).value;
        const addressShown = this.depositAddressInput ? this.depositAddressInput.value.trim() : '';
        const amount = parseFloat(this.depositAmountInput.value);
        const receiptFile = this.depositReceiptInput && this.depositReceiptInput.files && this.depositReceiptInput.files[0];

        // Basic validations
        if (isNaN(amount) || amount <= 0) {
            alert('Por favor, ingrese un monto válido para el depósito.');
            return;
        }

        if (!selectedNetwork || !addressShown) {
            alert('Por favor, seleccione una red válida.');
            return;
        }

        // Play a confirm sound (reuse openChest sound or click)
        try { soundManager.playSound('click'); } catch(e){}

        // In a real app we'd verify a blockchain TX and upload the receipt.
        // If a receipt file is provided, attempt to upload it via window.websim.uploadFile or just store name
        let receiptUrl = null;
        if (receiptFile && window.websim && typeof window.websim.uploadFile === 'function') {
            try {
                receiptUrl = await window.websim.uploadFile(receiptFile);
            } catch (uploadErr) {
                console.warn('Receipt upload failed', uploadErr);
            }
        }

        // Credit the user's balance
        this.game.balance += amount;
        if (this.game && typeof this.game.updateUI === 'function') {
            this.game.updateUI();
        } else if (typeof window.miningGame !== 'undefined' && typeof window.miningGame.updateUI === 'function') {
            window.miningGame.updateUI();
        }

        this.closeDeposit();

        let msg = `Depósito de ${amount} USDT registrado en la red ${selectedNetwork.toUpperCase()}.\\nDirección: ${addressShown}`;
        if (receiptUrl) msg += `\\nComprobante subido.`;
        alert(msg);
    }

    validateWithdrawal(amount, address) {
        if (isNaN(amount) || amount <= 0) {
            alert('Por favor, ingrese un monto válido.');
            return false;
        }

        if (!address) {
            alert('Por favor, ingrese una dirección de USDT válida.');
            return false;
        }

        if (amount < this.MIN_WITHDRAWAL) {
            alert(`El monto mínimo de retiro es ${this.MIN_WITHDRAWAL} USDT.`);
            return false;
        }

        if (amount > this.game.balance) {
            alert('Saldo insuficiente para realizar el retiro.');
            return false;
        }

        return true;
    }

    showWithdrawalConfirmation(amount, address) {
        alert(`Retiro de ${this.game.formatLargeNumber(amount)} USDT procesado a la dirección: ${address}`);
    }
}