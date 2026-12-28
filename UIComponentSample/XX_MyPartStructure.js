// #region validate
function checkMyQuantity(value, status) {
    if (value === '' || Number(value) > 0) {
        return true;
    }
    alert('수량은 0보다 큰 숫자로 적어 주세요.');
    return false;
}
// #endregion validate

// #region change
function onMyQuantityChange(value, rowId, columnName) {
    if (rowId && Number(value) > 100) {
        emxEditableTable.setCellValueByRowId(rowId, 'Note', '대량', '대량', true);
    }
    return true;
}
// #endregion change

// #region apply
function checkMyQuantityOnApply(value, rowId) {
    return value === '' ? '수량을 비울 수 없습니다.' : '';
}
// #endregion apply
