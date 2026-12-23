import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;

import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.DomainObject;
import com.matrixone.apps.domain.DomainRelationship;
import com.matrixone.apps.domain.util.MapList;
import com.matrixone.apps.domain.util.PropertyUtil;
import com.matrixone.apps.framework.ui.UITableIndented;
import com.matrixone.apps.framework.ui.UIUtil;
import com.matrixone.jdom.Element;

import matrix.db.Context;
import matrix.db.JPO;
import matrix.util.StringList;

public class XX_MyPartStructure_mxJPO {

    public XX_MyPartStructure_mxJPO(Context context, String[] args) throws Exception {
    }

    // #region expand
    @com.matrixone.apps.framework.ui.ProgramCallable
    public MapList expandMyParts(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String objectId = (String) programMap.get("objectId");
        String expandLevel = (String) programMap.get("expandLevel");
        short level = 1;
        if ("All".equalsIgnoreCase(expandLevel)) {
            level = 0;
        } else if (UIUtil.isNotNullAndNotEmpty(expandLevel)) {
            level = Short.parseShort(expandLevel);
        }
        StringList objectSelects = new StringList(DomainConstants.SELECT_ID);
        objectSelects.add(DomainConstants.SELECT_CURRENT);
        StringList relSelects = new StringList(DomainConstants.SELECT_RELATIONSHIP_ID);
        MapList rows = DomainObject.newInstance(context, objectId).getRelatedObjects(context,
                PropertyUtil.getSchemaProperty(context, "relationship_MyPartStructure"),
                PropertyUtil.getSchemaProperty(context, "type_MyPart"),
                objectSelects, relSelects, false, true, level, null, null, 0);
        for (Object o : rows) {
            Map row = (Map) o;
            if ("Release".equals(row.get(DomainConstants.SELECT_CURRENT))) {
                row.put("RowEditable", "readonly");
                row.put("disableSelection", "true");
            }
        }
        return rows;
    }
    // #endregion expand

    // #region pre
    @com.matrixone.apps.framework.ui.PreProcessCallable
    public HashMap checkBeforeEdit(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Map paramMap = (Map) programMap.get("paramMap");
        String objectId = (String) paramMap.get("objectId");
        String current = DomainObject.newInstance(context, objectId).getInfo(context, DomainConstants.SELECT_CURRENT);
        HashMap result = new HashMap();
        if ("Release".equals(current)) {
            result.put("Action", "stop");
            result.put("Message", "emxXXMyApp.Alert.ReleasedCannotEdit");
        } else {
            result.put("Action", "continue");
        }
        return result;
    }
    // #endregion pre

    // #region post
    @com.matrixone.apps.framework.ui.PostProcessCallable
    public HashMap checkAfterSave(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Map paramMap = (Map) programMap.get("paramMap");
        String objectId = (String) paramMap.get("objectId");
        String relType = PropertyUtil.getSchemaProperty(context, "relationship_MyPartStructure");
        StringList childIds = DomainObject.newInstance(context, objectId).getInfoList(context,
                "from[" + relType + "].to.id");
        HashMap result = new HashMap();
        if (new HashSet(childIds).size() < childIds.size()) {
            result.put("Action", "stop");
            result.put("Message", "emxXXMyApp.Alert.DuplicatePart");
        } else {
            result.put("Action", "continue");
        }
        return result;
    }
    // #endregion post

    // #region connection
    @com.matrixone.apps.framework.ui.ConnectionProgramCallable
    public HashMap connectMyParts(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String parentId = (String) programMap.get("parentOID");
        Element contextData = (Element) programMap.get("contextData");
        String type = PropertyUtil.getSchemaProperty(context, "type_MyPart");
        String policy = PropertyUtil.getSchemaProperty(context, "policy_MyPart");
        String relType = PropertyUtil.getSchemaProperty(context, "relationship_MyPartStructure");
        String quantity = PropertyUtil.getSchemaProperty(context, "attribute_MyQuantity");
        DomainObject parent = DomainObject.newInstance(context, parentId);
        MapList changedRows = new MapList();
        for (Object o : UITableIndented.getChangedRowsMapFromElement(context, contextData)) {
            Map row = (Map) o;
            Map columns = (Map) row.get("columns");
            String markup = (String) row.get("markup");
            String childId = (String) row.get("childObjectId");
            String relId = (String) row.get("relId");
            if ("cut".equals(markup)) {
                DomainRelationship.disconnect(context, relId);
            } else if ("add".equals(markup) || "new".equals(markup)) {
                DomainObject child = DomainObject.newInstance(context);
                if ("new".equals(markup)) {
                    child.createObject(context, type, (String) columns.get("Name"), "A", policy, null);
                    childId = child.getId(context);
                } else {
                    child.setId(childId);
                }
                relId = DomainRelationship.connect(context, parent, relType, child).getName();
                String value = (String) columns.get("Quantity");
                if (UIUtil.isNotNullAndNotEmpty(value)) {
                    DomainRelationship.setAttributeValue(context, relId, quantity, value);
                }
            }
            Map changed = new HashMap();
            changed.put("oid", childId);
            changed.put("rowId", row.get("rowId"));
            changed.put("pid", parentId);
            changed.put("relid", relId);
            changed.put("markup", markup);
            changed.put("columns", columns);
            changedRows.add(changed);
        }
        HashMap result = new HashMap();
        result.put("Action", "success");
        result.put("changedRows", changedRows);
        return result;
    }
    // #endregion connection

    // #region lookup
    @com.matrixone.apps.framework.ui.LookUpCallable
    public MapList lookupMyParts(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        MapList objectList = (MapList) programMap.get("objectList");
        String type = PropertyUtil.getSchemaProperty(context, "type_MyPart");
        MapList result = new MapList();
        for (Object o : objectList) {
            String name = (String) ((Map) o).get("Name");
            MapList found = DomainObject.findObjects(context, type, name, "*", "*", "*",
                    "revision == last", false, new StringList(DomainConstants.SELECT_ID));
            Map row = new HashMap();
            if (found.size() == 1) {
                row.put("id", ((Map) found.get(0)).get(DomainConstants.SELECT_ID));
            } else {
                row.put("Error", name + ": " + found.size());
            }
            result.add(row);
        }
        return result;
    }
    // #endregion lookup
}
