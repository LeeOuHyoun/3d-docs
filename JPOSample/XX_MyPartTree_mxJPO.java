import java.util.HashMap;
import java.util.Map;
import java.util.TreeSet;

import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.DomainObject;
import com.matrixone.apps.domain.util.MapList;
import com.matrixone.apps.domain.util.PropertyUtil;
import com.matrixone.apps.domain.util.XSSUtil;

import matrix.db.Context;
import matrix.db.JPO;
import matrix.util.StringList;

public class XX_MyPartTree_mxJPO {

    public XX_MyPartTree_mxJPO(Context context, String[] args) throws Exception {
    }

    // #region structure
    @com.matrixone.apps.framework.ui.ProgramCallable
    public MapList getChildParts(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Map paramMap = (Map) programMap.get("paramMap");
        String objectId = (String) paramMap.get("objectId");
        StringList objectSelects = new StringList(DomainConstants.SELECT_ID);
        objectSelects.add(DomainConstants.SELECT_TYPE);
        objectSelects.add(DomainConstants.SELECT_NAME);
        StringList relSelects = new StringList(DomainConstants.SELECT_RELATIONSHIP_ID);
        return DomainObject.newInstance(context, objectId).getRelatedObjects(context,
                PropertyUtil.getSchemaProperty(context, "relationship_MyPartStructure"),
                PropertyUtil.getSchemaProperty(context, "type_MyPart"),
                objectSelects, relSelects, false, true, (short) 1, null, null, 0);
    }
    // #endregion structure

    // #region default
    @com.matrixone.apps.framework.ui.ProgramCallable
    public String getDefaultCategory(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Map paramMap = (Map) programMap.get("paramMap");
        String objectId = (String) paramMap.get("objectId");
        String current = DomainObject.newInstance(context, objectId).getInfo(context, DomainConstants.SELECT_CURRENT);
        return "Release".equals(current) ? "XX_MyPartBOM" : "";
    }
    // #endregion default

    // #region dynamic
    @com.matrixone.apps.framework.ui.ProgramCallable
    public HashMap getDocumentCategories(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Map paramMap = (Map) programMap.get("paramMap");
        String objectId = (String) paramMap.get("objectId");
        String relType = PropertyUtil.getSchemaProperty(context, "relationship_MyPartDocument");
        StringList types = DomainObject.newInstance(context, objectId).getInfoList(context,
                "from[" + relType + "].to.type");
        MapList categories = new MapList();
        for (Object type : new TreeSet(types)) {
            HashMap settings = new HashMap();
            settings.put("Registered Suite", "XXMyApp");
            settings.put("Target Location", "content");
            HashMap category = new HashMap();
            category.put("type", "command");
            category.put("name", "XX_MyPartDocuments_" + type);
            category.put("label", type);
            category.put("href", "../common/emxIndentedTable.jsp?table=XX_MyPartDocuments"
                    + "&program=XX_MyPartUI:getRelatedDocuments&docType=" + XSSUtil.encodeForURL(context, (String) type));
            category.put("roles", new StringList("all"));
            category.put("settings", settings);
            categories.add(category);
        }
        HashMap result = new HashMap();
        result.put("Children", categories);
        return result;
    }
    // #endregion dynamic
}
