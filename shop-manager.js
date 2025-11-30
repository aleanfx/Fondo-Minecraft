// Moved to project root from modules/shop-manager.js
export class ShopManager {
    constructor(game) {
        this.game = game;
        this.itemShopOverlay = document.getElementById('itemShopOverlay');
        this.armorShopOverlay = document.getElementById('armorShopOverlay');
    }

    initialize() {
        this.setupShopToggles();
        this.populateItemShop();
        this.populateArmorShop();
    }

    setupShopToggles() {
        // Item Shop
        const itemShopToggleBtn = document.getElementById('toggleItemShop');
        const closeItemShopBtn = document.getElementById('closeItemShop');
        
        itemShopToggleBtn.addEventListener('click', () => this.toggleItemShop());
        closeItemShopBtn.addEventListener('click', () => this.closeItemShop());
        
        this.itemShopOverlay.addEventListener('click', (event) => {
            if (event.target === this.itemShopOverlay) {
                this.closeItemShop();
            }
        });

        // Armor Shop
        const armorShopToggleBtn = document.getElementById('toggleArmorShop');
        const closeArmorShopBtn = document.getElementById('closeArmorShop');
        
        armorShopToggleBtn.addEventListener('click', () => this.toggleArmorShop());
        closeArmorShopBtn.addEventListener('click', () => this.closeArmorShop());
        
        this.armorShopOverlay.addEventListener('click', (event) => {
            if (event.target === this.armorShopOverlay) {
                this.closeArmorShop();
            }
        });
    }

    toggleItemShop() {
        this.itemShopOverlay.classList.toggle('hidden');
    }

    closeItemShop() {
        this.itemShopOverlay.classList.add('hidden');
    }

    toggleArmorShop() {
        this.armorShopOverlay.classList.toggle('hidden');
    }

    closeArmorShop() {
        this.armorShopOverlay.classList.add('hidden');
    }

    populateItemShop() {
        const itemShopContent = document.getElementById('itemShopContent');
        const itemGrid = document.createElement('div');
        itemGrid.classList.add('item-grid');

        Object.entries(CONFIG.SWORDS).forEach(([key, sword]) => {
            const itemCard = this.createItemCard(key, sword, 'weapon');
            itemGrid.appendChild(itemCard);
        });

        itemShopContent.appendChild(itemGrid);
    }

    populateArmorShop() {
        const armorShopContent = document.getElementById('armorShopContent');
        const itemGrid = document.createElement('div');
        itemGrid.classList.add('item-grid');

        Object.entries(CONFIG.ARMOR).forEach(([key, armor]) => {
            const itemCard = this.createItemCard(key, armor, 'armor');
            itemGrid.appendChild(itemCard);
        });

        armorShopContent.appendChild(itemGrid);
    }

    createItemCard(key, item, type) {
        const itemCard = document.createElement('div');
        itemCard.classList.add('item-card');
        
        const itemImage = document.createElement('img');
        itemImage.src = item.image;
        itemImage.alt = item.name;

        const itemName = document.createElement('div');
        itemName.classList.add('item-name');
        itemName.textContent = item.name;

        const itemPrice = document.createElement('div');
        itemPrice.classList.add('item-price');
        
        const isPurchased = CONFIG.PURCHASED_ITEMS[type.toUpperCase() + 'S'].includes(key);
        
        if (isPurchased) {
            itemCard.classList.add('purchased');
            itemPrice.textContent = 'Comprado';
            itemCard.setAttribute('disabled', 'true');
        } else {
            itemPrice.textContent = `${item.cost} USDT`;
            itemCard.addEventListener('click', () => {
                window.itemPreview.showPreview(item, type, () => this.buyItem(key, item, type));
            });
        }

        itemCard.appendChild(itemImage);
        itemCard.appendChild(itemName);
        itemCard.appendChild(itemPrice);

        return itemCard;
    }

    buyItem(itemKey, itemDetails, type) {
        // Delegate to game's balance and inventory managers
        if (this.game.balanceManager.balance >= itemDetails.cost) {
            // Reduce balance
            this.game.balanceManager.balance -= itemDetails.cost;
            
            // Add to inventory
            if (type === 'weapon') {
                this.game.inventoryManager.addWeaponToInventory(itemDetails);
            } else if (type === 'armor') {
                this.game.inventoryManager.addArmorToInventory(itemDetails);
            }
            
            // Update purchase tracking
            const purchaseKey = type.toUpperCase() + 'S';
            CONFIG.PURCHASED_ITEMS[purchaseKey].push(itemKey);
            localStorage.setItem(`purchased${purchaseKey}`, JSON.stringify(CONFIG.PURCHASED_ITEMS[purchaseKey]));
            
            // Update UI
            this.game.balanceManager.updateUI();
            alert(`Has comprado ${itemDetails.name}`);

            // Refresh shops
            this.populateItemShop();
            this.populateArmorShop();
        } else {
            alert('Saldo insuficiente');
        }
    }
}