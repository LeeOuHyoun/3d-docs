// #region change
function onMyCategoryChange(fieldName, value) {
    emxFormReloadField('SubCategory');
    toggleMyNote();
}
// #endregion change

// #region toggle
function toggleMyNote() {
    const category = emxFormGetValue('Category').current.actual;
    const visible = category === 'Electric';
    const row = document.getElementById('calc_Note');
    const rows = [row];
    if (row.cells.length < 2) {
        rows.push(row.nextElementSibling);
    }
    if (row.cells.length < 1) {
        rows.push(row.nextElementSibling.nextElementSibling);
    }
    rows.forEach((tr) => {
        tr.style.display = visible ? '' : 'none';
    });
    if (!visible) {
        emxFormSetValue('Note', '', '');
    }
}
// #endregion toggle

// #region validate
function checkMyFormQuantity() {
    if (Number(this.value) > 0) {
        return true;
    }
    alert('수량은 0보다 큰 숫자로 적어 주세요.');
    this.focus();
    return false;
}
// #endregion validate
