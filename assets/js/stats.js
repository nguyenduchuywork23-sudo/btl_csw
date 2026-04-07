// assets/js/stats.js
document.addEventListener('DOMContentLoaded', () => {

    const statTotal = document.getElementById('stat-total');
    const statInstock = document.getElementById('stat-instock');
    const statOutstock = document.getElementById('stat-outstock');
    const statValue = document.getElementById('stat-value');

    const formatCurrency = (number) => new Intl.NumberFormat('vi-VN').format(number);

    function renderStats() {
        const flowers = FlowerService.getAll();

        const total = flowers.length;
        const instock = flowers.filter(f => f.status === 'instock').length;
        const outstock = total - instock;
        const totalValue = flowers.reduce((sum, f) => f.status === 'outstock' ? sum + f.price : sum, 0);

        statTotal.textContent = total;
        statInstock.textContent = instock;
        statOutstock.textContent = outstock;
        statValue.textContent = formatCurrency(totalValue) + ' đ';

        // Destroy old charts
        if (window.statusChartInstance) window.statusChartInstance.destroy();
        if (window.categoryChartInstance) window.categoryChartInstance.destroy();

        // Pie Chart - Status
        const ctxStatus = document.getElementById('statusChart').getContext('2d');
        window.statusChartInstance = new Chart(ctxStatus, {
            type: 'doughnut',
            data: {
                labels: ['Còn hàng', 'Hết hàng'],
                datasets: [{
                    data: [instock, outstock],
                    backgroundColor: ['#198754', '#dc3545'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { padding: 20, font: { size: 14 } } }
                }
            }
        });

        // Bar Chart - Category
        const cats = { 'Rose': 0, 'Tulip': 0, 'Lily': 0, 'Orchid': 0, 'Sunflower': 0 };
        flowers.forEach(f => {
            if (cats[f.category] !== undefined) cats[f.category]++;
            else cats[f.category] = 1;
        });

        const ctxCat = document.getElementById('categoryChart').getContext('2d');
        window.categoryChartInstance = new Chart(ctxCat, {
            type: 'bar',
            data: {
                labels: ['Hồng', 'Cúc', 'Ly', 'Lan', 'H.Dương'],
                datasets: [{
                    label: 'Số lượng',
                    data: Object.values(cats),
                    backgroundColor: ['#e83e8c', '#ffc107', '#0dcaf0', '#6f42c1', '#fd7e14'],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    renderStats();
});
