import java.util.HashMap;
import java.util.Map;

import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.DomainObject;
import com.matrixone.apps.domain.util.MapList;
import com.matrixone.apps.domain.util.PropertyUtil;

import matrix.db.Context;
import matrix.db.JPO;
import matrix.util.StringList;

public class XX_MyPartTable_mxJPO {

    public XX_MyPartTable_mxJPO(Context context, String[] args) throws Exception {
    }

    // #region style
    @com.matrixone.apps.framework.ui.ProgramCallable
    public StringList getStatusStyle(Context context, String[] args) throws Exception {
        String select = DomainObject.getAttributeSelect(PropertyUtil.getSchemaProperty(context, "attribute_MyStatus"));
        StringList result = new StringList();
        for (Object o : readRows(context, args, select)) {
            result.add("Hold".equals(((Map) o).get(select)) ? "myPartWarn" : "");
        }
        return result;
    }
    // #endregion style

    // #region access
    @com.matrixone.apps.framework.ui.ProgramCallable
    public StringList isNoteEditable(Context context, String[] args) throws Exception {
        StringList result = new StringList();
        for (Object o : readRows(context, args, DomainConstants.SELECT_CURRENT)) {
            result.add("Release".equals(((Map) o).get(DomainConstants.SELECT_CURRENT)) ? "false" : "true");
        }
        return result;
    }
    // #endregion access

    // #region dynamic
    @com.matrixone.apps.framework.ui.ProgramCallable
    public MapList getSizeColumns(Context context, String[] args) throws Exception {
        MapList columns = new MapList();
        for (String name : new String[] { "Length", "Width", "Height" }) {
            HashMap settings = new HashMap();
            settings.put("Field Type", "attribute");
            settings.put("Admin Type", "attribute_My" + name);
            settings.put("Registered Suite", "XXMyApp");
            settings.put("Group Header", "emxXXMyApp.Label.Size");
            String attribute = PropertyUtil.getSchemaProperty(context, "attribute_My" + name);
            HashMap column = new HashMap();
            column.put("name", "Size" + name);
            column.put("label", "emxXXMyApp.Label." + name);
            column.put("expression_businessobject", DomainObject.getAttributeSelect(attribute));
            column.put("settings", settings);
            columns.add(column);
        }
        return columns;
    }
    // #endregion dynamic

    // #region rows
    private MapList readRows(Context context, String[] args, String select) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        MapList objectList = (MapList) programMap.get("objectList");
        String[] ids = new String[objectList.size()];
        for (int i = 0; i < ids.length; i++) {
            ids[i] = (String) ((Map) objectList.get(i)).get(DomainConstants.SELECT_ID);
        }
        return DomainObject.getInfo(context, ids, new StringList(select));
    }
    // #endregion rows
}
