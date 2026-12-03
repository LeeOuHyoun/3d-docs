import java.util.HashMap;
import java.util.Map;

import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.util.FrameworkUtil;
import com.matrixone.apps.domain.util.MapList;
import com.matrixone.apps.domain.util.PropertyUtil;

import matrix.db.Attribute;
import matrix.db.Context;
import matrix.db.JPO;
import matrix.db.Relationship;
import matrix.db.RelationshipWithSelect;
import matrix.util.StringList;

public class XX_RelationshipApi_mxJPO {

    private static final String SYM_ATTR_MY_QUANTITY = "attribute_MyQuantity";

    public XX_RelationshipApi_mxJPO(Context context, String[] args) throws Exception {
    }

    public Map getEnds(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Relationship rel = new Relationship((String) programMap.get("relId"));
        rel.open(context);
        try {
            Map ends = new HashMap();
            ends.put("type", rel.getTypeName());
            ends.put("fromId", rel.getFrom().getObjectId(context));
            ends.put("toId", rel.getTo().getObjectId(context));
            ends.put("physicalId", rel.getPhysicalId(context));
            return ends;
        } finally {
            rel.close(context);
        }
    }

    public Map getValues(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Relationship rel = new Relationship((String) programMap.get("relId"));
        String quantitySelect = "attribute[" + PropertyUtil.getSchemaProperty(context, SYM_ATTR_MY_QUANTITY) + "]";
        RelationshipWithSelect row = rel.select(context, StringList.create(DomainConstants.SELECT_FROM_ID, DomainConstants.SELECT_TO_ID, quantitySelect), true);
        Map values = new HashMap();
        values.put("fromId", row.getSelectData(DomainConstants.SELECT_FROM_ID));
        values.put("toId", row.getSelectData(DomainConstants.SELECT_TO_ID));
        values.put("quantity", row.getSelectData(quantitySelect));
        return values;
    }

    public MapList getValuesOfMany(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        StringList relIdList = FrameworkUtil.split((String) programMap.get("relIds"), ",");
        StringList selects = StringList.create(DomainConstants.SELECT_ID, DomainConstants.SELECT_FROM_ID, DomainConstants.SELECT_TO_ID);
        MapList rows = new MapList();
        for (RelationshipWithSelect row : Relationship.getSelectRelationshipData(context, relIdList, selects)) {
            Map map = new HashMap();
            map.put("relId", row.getSelectData(DomainConstants.SELECT_ID));
            map.put("fromId", row.getSelectData(DomainConstants.SELECT_FROM_ID));
            map.put("toId", row.getSelectData(DomainConstants.SELECT_TO_ID));
            rows.add(map);
        }
        return rows;
    }

    public Map getAttributes(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Relationship rel = new Relationship((String) programMap.get("relId"));
        Map attrs = new HashMap();
        for (Attribute attr : rel.getAttributeValues(context)) {
            attrs.put(attr.getName(), attr.getValue());
        }
        return attrs;
    }

    public String updateQuantity(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Relationship rel = new Relationship((String) programMap.get("relId"));
        String attrQuantity = PropertyUtil.getSchemaProperty(context, SYM_ATTR_MY_QUANTITY);
        rel.setAttributeValue(context, attrQuantity, (String) programMap.get("quantity"));
        return rel.getAttributeValues(context, attrQuantity).getValue();
    }

    public Boolean removeConnection(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Relationship rel = new Relationship((String) programMap.get("relId"));
        if (!rel.exists(context)) {
            return Boolean.FALSE;
        }
        rel.remove(context);
        return Boolean.TRUE;
    }
}
