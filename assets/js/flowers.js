// assets/js/flowers.js
document.addEventListener('DOMContentLoaded', () => {

    // UI Elements
    const flowerTableBody = document.getElementById('flower-table-body');
    const emptyState = document.getElementById('empty-state');

    const filterKeyword = document.getElementById('search-keyword');
    const filterCategory = document.getElementById('filter-category');
    const filterStatus = document.getElementById('filter-status');
    const sortBy = document.getElementById('sort-by');

    const btnResetFilter = document.getElementById('btn-reset-filter');
    const btnExport = document.getElementById('btn-export');
    const btnImport = document.getElementById('btn-import');
    const importFile = document.getElementById('import-file');
    const btnClear = document.getElementById('btn-clear');

    // Form Elements
    const flowerModal = new bootstrap.Modal(document.getElementById('flowerModal'));
    const form = document.getElementById('flower-form');
    const formId = document.getElementById('form-id');
    const formName = document.getElementById('form-name');
    const formCategory = document.getElementById('form-category');
    const formPrice = document.getElementById('form-price');
    const formDesc = document.getElementById('form-desc');
    const formExpiry = document.getElementById('form-expiry');
    const formStatus = document.getElementById('form-status');
    const btnSave = document.getElementById('btn-save-flower');
    const modalLabel = document.getElementById('flowerModalLabel');

    const formatCurrency = (number) => new Intl.NumberFormat('vi-VN').format(number);

    // ---- Render Table ----
    function renderTable() {
        let flowers = FlowerService.getAll();

        // Filter: keyword
        const kw = filterKeyword.value.trim().toLowerCase();
        if (kw) {
            flowers = flowers.filter(f => f.name.toLowerCase().includes(kw) || f.description.toLowerCase().includes(kw));
        }
        // Filter: category
        if (filterCategory.value) {
            flowers = flowers.filter(f => f.category === filterCategory.value);
        }
        // Filter: status
        if (filterStatus.value) {
            flowers = flowers.filter(f => f.status === filterStatus.value);
        }
        // Sort
        const sortVal = sortBy.value;
        flowers.sort((a, b) => {
            if (sortVal === 'date-desc') return new Date(b.dateAdded) - new Date(a.dateAdded);
            if (sortVal === 'date-asc') return new Date(a.dateAdded) - new Date(b.dateAdded);
            if (sortVal === 'price-asc') return a.price - b.price;
            if (sortVal === 'price-desc') return b.price - a.price;
            return 0;
        });

        flowerTableBody.innerHTML = '';
        if (flowers.length === 0) {
            emptyState.classList.remove('d-none');
        } else {
            emptyState.classList.add('d-none');
            flowers.forEach(flower => {
                const tr = document.createElement('tr');
                tr.classList.add('fade-in');
                const catClass = 'cat-' + flower.category.toLowerCase();
                tr.innerHTML =
                    '<td class="ps-4 fw-bold text-muted">' + flower.id + '</td>' +
                    '<td><span class="' + catClass + ' ps-2 d-inline-block fw-semibold">' + flower.name + '</span></td>' +
                    '<td><span class="badge bg-secondary opacity-75">' + flower.category + '</span></td>' +
                    '<td class="fw-bold"><span class="text-primary-custom">' + formatCurrency(flower.price) + ' đ</span></td>' +
                    '<td class="text-truncate" style="max-width:200px" title="' + flower.description + '">' + flower.description + '</td>' +
                    '<td>' + (flower.status === 'instock'
                        ? '<span class="badge badge-instock rounded-pill"><i class="fa-solid fa-check-circle"></i> Còn hàng</span>'
                        : '<span class="badge badge-outstock rounded-pill"><i class="fa-solid fa-times-circle"></i> Hết hàng</span>') +
                    '</td>' +
                    '<td class="text-end pe-4">' +
                        (flower.status === 'instock' ? '<button class="btn btn-sm btn-outline-success sell-btn me-1" data-id="' + flower.id + '" title="Xuất Bán (Hết hàng)"><i class="fa-solid fa-cart-arrow-down"></i></button>' : '') +
                        '<button class="btn btn-sm btn-outline-warning edit-btn" data-id="' + flower.id + '" title="Sửa"><i class="fa-solid fa-pen"></i></button> ' +
                        '<button class="btn btn-sm btn-outline-danger delete-btn ms-1" data-id="' + flower.id + '" title="Xóa"><i class="fa-solid fa-trash"></i></button>' +
                    '</td>';
                flowerTableBody.appendChild(tr);
            });
        }
    }

    // ---- Validation ----
    function validateForm() {
        let isValid = true;
        if (formName.value.trim() === '') {
            formName.classList.add('is-invalid'); isValid = false;
        } else { formName.classList.remove('is-invalid'); formName.classList.add('is-valid'); }

        if (formPrice.value === '' || Number(formPrice.value) < 0) {
            formPrice.classList.add('is-invalid'); isValid = false;
        } else { formPrice.classList.remove('is-invalid'); formPrice.classList.add('is-valid'); }

        if (formDesc.value.trim().length < 10) {
            formDesc.classList.add('is-invalid'); isValid = false;
        } else { formDesc.classList.remove('is-invalid'); formDesc.classList.add('is-valid'); }

        if (!formCategory.value) {
            formCategory.classList.add('is-invalid'); isValid = false;
        } else { formCategory.classList.remove('is-invalid'); formCategory.classList.add('is-valid'); }

        if (!formExpiry.value) {
            formExpiry.classList.add('is-invalid'); isValid = false;
        } else {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const inputDate = new Date(formExpiry.value);
            if (inputDate < today) {
                formExpiry.classList.add('is-invalid'); isValid = false;
            } else {
                formExpiry.classList.remove('is-invalid'); formExpiry.classList.add('is-valid');
            }
        }

        return isValid;
    }

    // Realtime validation
    [formName, formPrice, formDesc, formCategory, formExpiry].forEach(el => {
        el.addEventListener('input', () => {
            if (el.classList.contains('is-invalid') || el.classList.contains('is-valid')) validateForm();
        });
    });

    // ---- Save (Add/Update) ----
    btnSave.addEventListener('click', () => {
        if (!validateForm()) return;
        const data = {
            name: formName.value.trim(),
            category: formCategory.value,
            price: Number(formPrice.value),
            expiry: formExpiry.value,
            description: formDesc.value.trim(),
            status: formStatus.checked ? 'instock' : 'outstock'
        };
        if (formId.value) {
            FlowerService.update(formId.value, data);
            Swal.fire({ icon: 'success', title: 'Cập nhật thành công!', showConfirmButton: false, timer: 1500 });
        } else {
            FlowerService.add(data);
            Swal.fire({ icon: 'success', title: 'Thêm mới thành công!', showConfirmButton: false, timer: 1500 });
        }
        flowerModal.hide();
        renderTable();
    });

    // Reset form on Add New
    document.getElementById('btn-add-new').addEventListener('click', () => {
        form.reset();
        formId.value = '';
        modalLabel.textContent = 'Thêm Hoa Mới';
        [formName, formPrice, formDesc, formCategory, formExpiry].forEach(el => el.classList.remove('is-invalid', 'is-valid'));
    });

    // ---- Event Delegation (Edit / Delete / Toggle) ----
    flowerTableBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const id = btn.dataset.id;

        if (btn.classList.contains('delete-btn')) {
            Swal.fire({
                title: 'Bạn có chắc chắn?',
                text: 'Dữ liệu bị xóa sẽ không thể khôi phục!',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc3545',
                cancelButtonColor: '#6c757d',
                confirmButtonText: 'Đồng ý xóa',
                cancelButtonText: 'Hủy'
            }).then((result) => {
                if (result.isConfirmed) {
                    FlowerService.delete(id);
                    Swal.fire('Đã xóa!', 'Sản phẩm đã bị xóa.', 'success');
                    renderTable();
                }
            });
        }

        if (btn.classList.contains('sell-btn')) {
            Swal.fire({
                title: 'Xuất bán bó hoa này?',
                text: 'Hành động này sẽ cập nhật kho thành "Hết hàng".',
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#198754',
                cancelButtonColor: '#6c757d',
                confirmButtonText: 'Xuất kho',
                cancelButtonText: 'Hủy'
            }).then((result) => {
                if (result.isConfirmed) {
                    FlowerService.toggleStatus(id);
                    Swal.fire('Đã xuất', 'Bó hoa đã được bán thành công.', 'success');
                    renderTable();
                }
            });
        }

        if (btn.classList.contains('edit-btn')) {
            const flower = FlowerService.getById(id);
            if (flower) {
                formId.value = flower.id;
                formName.value = flower.name;
                formCategory.value = flower.category;
                formPrice.value = flower.price;
                formExpiry.value = flower.expiry || '';
                formDesc.value = flower.description;
                formStatus.checked = flower.status === 'instock';
                modalLabel.textContent = 'Cập nhật Sản Phẩm';
                [formName, formPrice, formDesc, formCategory, formExpiry].forEach(el => el.classList.remove('is-invalid', 'is-valid'));
                flowerModal.show();
            }
        }
    });

    // ---- Filters ----
    [filterKeyword, filterCategory, filterStatus, sortBy].forEach(el => {
        el.addEventListener('input', renderTable);
        el.addEventListener('change', renderTable);
    });

    btnResetFilter.addEventListener('click', () => {
        filterKeyword.value = '';
        filterCategory.value = '';
        filterStatus.value = '';
        sortBy.value = 'date-desc';
        renderTable();
    });

    // ---- Clear All ----
    btnClear.addEventListener('click', () => {
        Swal.fire({
            title: 'Xóa TOÀN BỘ dữ liệu?',
            text: 'Cảnh báo: Bạn sẽ mất tất cả!',
            icon: 'error',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            confirmButtonText: 'Xóa TẤT CẢ',
            cancelButtonText: 'Hủy'
        }).then((result) => {
            if (result.isConfirmed) {
                FlowerService.clearAll();
                Swal.fire('Thành công', 'Dữ liệu đã được làm sạch.', 'success');
                renderTable();
            }
        });
    });

    // ---- Export JSON ----
    btnExport.addEventListener('click', () => {
        const json = FlowerService.exportJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'BloomShop_Data_' + new Date().toISOString().split('T')[0] + '.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    // ---- Import JSON ----
    btnImport.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(evt) {
                if (FlowerService.importJSON(evt.target.result)) {
                    Swal.fire('Thành công', 'Import dữ liệu thành công!', 'success');
                    renderTable();
                } else {
                    Swal.fire('Lỗi', 'File JSON không hợp lệ!', 'error');
                }
            };
            reader.readAsText(file);
        }
        e.target.value = '';
    });

    // Initial render
    renderTable();
});
