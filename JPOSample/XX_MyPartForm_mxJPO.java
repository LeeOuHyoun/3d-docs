import java.util.HashMap;
import java.util.Map;

import com.matrixone.apps.domain.DomainObject;
import com.matrixone.apps.domain.DomainRelationship;
import com.matrixone.apps.domain.util.FrameworkUtil;
import com.matrixone.apps.domain.util.PropertyUtil;
import com.matrixone.apps.framework.ui.UIUtil;

import matrix.db.Context;
import matrix.db.JPO;
import matrix.util.StringList;

public class XX_MyPartForm_mxJPO {

    public XX_MyPartForm_mxJPO(Context context, String[] args) throws Exception {
    }

    // #region range
    @com.matrixone.apps.framework.ui.ProgramCallable
    public HashMap getSubCategoryRange(Context context, String[] args) throws Exception {
        HashMap result = new HashMap();
        result.put("field_choices", new StringList(""));
        result.put("field_display_choices", new StringList(""));
        return result;
    }
    // #endregion range

    // #region reload
    @com.matrixone.apps.framework.ui.ProgramCallable
    public Map reloadSubCategory(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Map fieldValues = (Map) programMap.get("fieldValues");
        String category = (String) fieldValues.get("Category");
        StringList choices = new StringList("");
        if ("Electric".equals(category)) {
            choices.addAll(FrameworkUtil.split("Resistor,Capacitor", ","));
        } else if ("Mechanic".equals(category)) {
            choices.addAll(FrameworkUtil.split("Bolt,Nut", ","));
        }
        Map result = new HashMap();
        result.put("RangeValues", choices);
        result.put("RangeDisplayValues", choices);
        result.put("SelectedValues", "");
        result.put("SelectedDisplayValues", "");
        return result;
    }
    // #endregion reload

    // #region after
    @com.matrixone.apps.framework.ui.PostProcessCallable
    public HashMap afterCreate(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        Map paramMap = (Map) programMap.get("paramMap");
        Map requestMap = (Map) programMap.get("requestMap");
        String newId = (String) paramMap.get("newObjectId");
        String relId = (String) paramMap.get("relId");
        if (UIUtil.isNotNullAndNotEmpty(relId)) {
            DomainRelationship.setAttributeValue(context, relId,
                    PropertyUtil.getSchemaProperty(context, "attribute_MyQuantity"),
                    (String) requestMap.get("Quantity"));
        }
        String supplierId = (String) requestMap.get("SupplierOID");
        if (UIUtil.isNullOrEmpty(supplierId)) {
            supplierId = (String) requestMap.get("Supplier");
        }
        if (UIUtil.isNotNullAndNotEmpty(supplierId)) {
            DomainRelationship.connect(context, DomainObject.newInstance(context, newId),
                    PropertyUtil.getSchemaProperty(context, "relationship_MyPartSupplier"),
                    DomainObject.newInstance(context, supplierId));
        }
        HashMap result = new HashMap();
        result.put("Action", "continue");
        return result;
    }
    // #endregion after
}
