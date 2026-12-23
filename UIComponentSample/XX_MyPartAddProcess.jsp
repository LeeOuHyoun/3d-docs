<%@page import="com.matrixone.apps.domain.DomainObject"%>
<%@page import="com.matrixone.apps.domain.DomainRelationship"%>
<%@page import="com.matrixone.apps.domain.util.FrameworkUtil"%>
<%@page import="com.matrixone.apps.domain.util.PropertyUtil"%>
<%@include file = "../emxUICommonAppInclude.inc"%>
<%@include file = "../common/emxNavigatorTopErrorInclude.inc"%>
<%@include file = "../common/enoviaCSRFTokenValidation.inc"%>
<%
    boolean saved = false;
    try {
        String parentId = emxGetParameter(request, "objectId");
        String[] childIds = FrameworkUtil.getSplitTableRowIds(emxGetParameterValues(request, "emxTableRowId"));
        String relType = PropertyUtil.getSchemaProperty(context, "relationship_MyPartStructure");
        ContextUtil.startTransaction(context, true);
        DomainRelationship.connect(context, DomainObject.newInstance(context, parentId), relType, true, childIds);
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
        const opener = getTopWindow().getWindowOpener();
        opener.location.href = opener.location.href.replace('persist=true', 'persist=false');
        getTopWindow().closeWindow();
    }
</script>
