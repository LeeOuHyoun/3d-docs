import java.util.HashMap;
import java.util.Map;

import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.util.FrameworkUtil;
import com.matrixone.apps.domain.util.MapList;
import com.matrixone.apps.domain.util.PropertyUtil;

import matrix.db.Access;
import matrix.db.AccessConstants;
import matrix.db.BusinessObject;
import matrix.db.BusinessObjectWithSelect;
import matrix.db.Context;
import matrix.db.JPO;
import matrix.db.State;
import matrix.util.StringList;

public class XX_BusinessObjectApi_mxJPO {

    private static final String SYM_TYPE_MY_PART = "type_MyPart";
    private static final String SYM_ATTR_MY_STATUS = "attribute_MyStatus";

    public XX_BusinessObjectApi_mxJPO(Context context, String[] args) throws Exception {
    }

    public Map getBasics(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        BusinessObject bo = new BusinessObject((String) programMap.get("objectId"));
        bo.open(context);
        try {
            Map basics = new HashMap();
            basics.put("type", bo.getTypeName());
            basics.put("name", bo.getName());
            basics.put("revision", bo.getRevision());
            basics.put("vault", bo.getVault());
            basics.put("policy", bo.getPolicy(context).getName());
            basics.put("owner", bo.getOwner(context).getName());
            basics.put("description", bo.getDescription(context));
            return basics;
        } finally {
            bo.close(context);
        }
    }

    public String findPartId(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String type = PropertyUtil.getSchemaProperty(context, SYM_TYPE_MY_PART);
        BusinessObject bo = new BusinessObject(type, (String) programMap.get("name"), (String) programMap.get("revision"), context.getVault().getName());
        return bo.exists(context) ? bo.getObjectId(context) : "";
    }

    public Map getValues(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        BusinessObject bo = new BusinessObject((String) programMap.get("objectId"));
        String statusSelect = "attribute[" + PropertyUtil.getSchemaProperty(context, SYM_ATTR_MY_STATUS) + "]";
        BusinessObjectWithSelect row = bo.select(context, StringList.create(DomainConstants.SELECT_NAME, DomainConstants.SELECT_CURRENT, statusSelect));
        Map values = new HashMap();
        values.put("name", row.getSelectData(DomainConstants.SELECT_NAME));
        values.put("current", row.getSelectData(DomainConstants.SELECT_CURRENT));
        values.put("status", row.getSelectData(statusSelect));
        return values;
    }

    public MapList getValuesOfMany(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        StringList idList = FrameworkUtil.split((String) programMap.get("objectIds"), ",");
        StringList selects = StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_NAME, DomainConstants.SELECT_CURRENT);
        MapList rows = new MapList();
        for (BusinessObjectWithSelect row : BusinessObject.getSelectBusinessObjectData(context, idList, selects, true)) {
            Map map = new HashMap();
            map.put("id", row.getSelectData(DomainConstants.SELECT_ID));
            map.put("name", row.getSelectData(DomainConstants.SELECT_NAME));
            map.put("current", row.getSelectData(DomainConstants.SELECT_CURRENT));
            rows.add(map);
        }
        return rows;
    }

    public void updateDescription(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        BusinessObject bo = new BusinessObject((String) programMap.get("objectId"));
        bo.setDescription(context, (String) programMap.get("description"));
        bo.update(context);
    }

    public String updateStatus(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        BusinessObject bo = new BusinessObject((String) programMap.get("objectId"));
        String attrStatus = PropertyUtil.getSchemaProperty(context, SYM_ATTR_MY_STATUS);
        bo.setAttributeValue(context, attrStatus, (String) programMap.get("status"));
        return bo.getAttributeValues(context, attrStatus).getValue();
    }

    public Map getAccess(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        BusinessObject bo = new BusinessObject((String) programMap.get("objectId"));
        Access access = bo.getAccessMask(context);
        Map result = new HashMap();
        result.put("modify", Boolean.valueOf(bo.checkAccess(context, (short) AccessConstants.cModify)));
        result.put("read", Boolean.valueOf(access.hasReadAccess()));
        result.put("promote", Boolean.valueOf(access.hasPromoteAccess()));
        return result;
    }

    public Map getStates(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        BusinessObject bo = new BusinessObject((String) programMap.get("objectId"));
        StringList names = new StringList();
        String current = "";
        for (State state : bo.getStates(context)) {
            names.add(state.getName());
            if (state.isCurrent()) {
                current = state.getName();
            }
        }
        Map result = new HashMap();
        result.put("states", names);
        result.put("current", current);
        return result;
    }
}
