// assets/js/flowerService.js
// Global FlowerService - no ES modules needed

const STORAGE_KEY = 'FLOWER_SHOP_DATA';

const FlowerService = {
    flowers: [],

    init() {
        this.flowers = this.loadData();
    },

    loadData() {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            return JSON.parse(data);
        }
        const initialData = [
            { id: 'FLW-1001', name: 'Hoa Hồng Đỏ', description: 'Hoa hồng đỏ Đà Lạt loại 1, tươi lâu', price: 150000, category: 'Rose', status: 'instock', dateAdded: new Date().toISOString() },
            { id: 'FLW-1002', name: 'Hoa Cúc Họa Mi', description: 'Cúc họa mi tươi bó lớn, rất đẹp', price: 85000, category: 'Tulip', status: 'outstock', dateAdded: new Date().toISOString() },
            { id: 'FLW-1003', name: 'Lan Hồ Điệp Trắng', description: 'Chậu lan hồ điệp trắng 3 cành sang trọng', price: 450000, category: 'Orchid', status: 'instock', dateAdded: new Date().toISOString() },
            { id: 'FLW-1004', name: 'Hoa Ly Hồng', description: 'Hoa ly hồng nhập khẩu, thơm dịu nhẹ', price: 200000, category: 'Lily', status: 'instock', dateAdded: new Date().toISOString() },
            { id: 'FLW-1005', name: 'Hoa Hướng Dương', description: 'Hướng dương vàng rực rỡ tươi sáng', price: 120000, category: 'Sunflower', status: 'instock', dateAdded: new Date().toISOString() }
        ];
        this.saveData(initialData);
        return initialData;
    },

    saveData(data) {
        this.flowers = data;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    },

    getAll() {
        return this.flowers;
    },

    getById(id) {
        return this.flowers.find(f => f.id === id);
    },

    add(flower) {
        const newFlower = {
            ...flower,
            id: 'FLW-' + Math.floor(1000 + Math.random() * 9000),
            dateAdded: new Date().toISOString()
        };
        this.flowers.unshift(newFlower);
        this.saveData(this.flowers);
        return newFlower;
    },

    update(id, updatedData) {
        const index = this.flowers.findIndex(f => f.id === id);
        if (index !== -1) {
            this.flowers[index] = { ...this.flowers[index], ...updatedData };
            this.saveData(this.flowers);
            return true;
        }
        return false;
    },

    delete(id) {
        this.flowers = this.flowers.filter(f => f.id !== id);
        this.saveData(this.flowers);
    },

    toggleStatus(id) {
        const flower = this.getById(id);
        if (flower) {
            flower.status = flower.status === 'instock' ? 'outstock' : 'instock';
            this.update(id, flower);
        }
    },

    clearAll() {
        this.saveData([]);
    },

    importJSON(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (Array.isArray(data)) {
                this.saveData(data);
                return true;
            }
        } catch (e) {
            console.error('Invalid JSON', e);
        }
        return false;
    },

    exportJSON() {
        return JSON.stringify(this.flowers, null, 2);
    }
};

// Auto-init on load
FlowerService.init();
