<%@page import="com.matrixone.apps.domain.DomainRelationship"%>
<%@page import="com.matrixone.apps.domain.util.XSSUtil"%>
<%@include file = "../emxUICommonAppInclude.inc"%>
<%@include file = "../common/emxNavigatorTopErrorInclude.inc"%>
<%@include file = "../common/enoviaCSRFTokenValidation.inc"%>
<%
    boolean saved = false;
    String[] rowIds = emxGetParameterValues(request, "emxTableRowId");
    try {
        ContextUtil.startTransaction(context, true);
        for (String rowId : rowIds) {
            DomainRelationship.disconnect(context, rowId.split("\\|", -1)[0]);
        }
        ContextUtil.commitTransaction(context);
        saved = true;
    } catch (Exception e) {
        ContextUtil.abortTransaction(context);
        session.setAttribute("error.message", e.getMessage());
    }
%>
<script src="../common/scripts/emxUIConstants.js"></script>
<script src="../common/scripts/emxUICore.js"></script>
<%@include file = "../common/emxNavigatorBottomErrorInclude.inc"%>
<script>
    if (<%=saved%>) {
        parent.emxEditableTable.removeRowsSelected('<%=XSSUtil.encodeForJavaScript(context, String.join("~", rowIds))%>'.split('~'));
    }
</script>
