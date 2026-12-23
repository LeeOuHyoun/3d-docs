import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.Map;

import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.DomainObject;
import com.matrixone.apps.domain.util.ContextUtil;
import com.matrixone.apps.domain.util.EnoviaResourceBundle;
import com.matrixone.apps.domain.util.MapList;
import com.matrixone.apps.domain.util.MqlUtil;
import com.matrixone.apps.domain.util.PropertyUtil;
import com.matrixone.apps.domain.util.eMatrixDateFormat;
import com.matrixone.apps.framework.ui.UIUtil;

import matrix.db.Context;
import matrix.util.StringList;

public class MyPartScenarioTrigger_mxJPO {

    private static final String BUNDLE = "emxFrameworkStringResource";

    public MyPartScenarioTrigger_mxJPO(Context context, String[] args) throws Exception {
    }

    // #region defaults
    public int fillDefaults(Context context, String[] args) throws Exception {
        DomainObject part = DomainObject.newInstance(context, args[0]);
        String attrDueDate = PropertyUtil.getSchemaProperty(context, "attribute_MyDueDate");
        if (UIUtil.isNotNullAndNotEmpty(part.getAttributeValue(context, attrDueDate))) {
            return 0;
        }
        Calendar due = Calendar.getInstance();
        due.add(Calendar.DATE, 30);
        String value = new SimpleDateFormat(eMatrixDateFormat.getEMatrixDateFormat(), Locale.US).format(due.getTime());
        part.setAttributeValue(context, attrDueDate, value);
        return 0;
    }
    // #endregion defaults

    // #region required
    public int checkRequired(Context context, String[] args) throws Exception {
        DomainObject part = DomainObject.newInstance(context, args[0]);
        if (!part.isKindOf(context, PropertyUtil.getSchemaProperty(context, "type_MyPart"))) {
            return 0;
        }
        StringList missing = new StringList();
        for (String symbolicName : args[1].split(",")) {
            String attribute = PropertyUtil.getSchemaProperty(context, symbolicName.trim());
            if (UIUtil.isNullOrEmpty(part.getAttributeValue(context, attribute))) {
                missing.add(EnoviaResourceBundle.getAttributeI18NString(context, attribute,
                        context.getLocale().getLanguage()));
            }
        }
        return block(context, "emxFramework.MyPart.Msg.Required", missing);
    }
    // #endregion required

    // #region documents
    public int promoteDocuments(Context context, String[] args) throws Exception {
        StringList selects = new StringList(DomainConstants.SELECT_ID);
        selects.add(DomainConstants.SELECT_CURRENT);
        selects.add(DomainConstants.SELECT_POLICY);
        ContextUtil.pushContext(context);
        try {
            MapList documents = DomainObject.newInstance(context, args[0]).getRelatedObjects(context,
                    PropertyUtil.getSchemaProperty(context, "relationship_MyPartDocument"), "*", selects, null,
                    false, true, (short) 1, null, null, 0);
            for (Object row : documents) {
                Map<?, ?> document = (Map<?, ?>) row;
                String review = PropertyUtil.getSchemaProperty(context, "policy",
                        (String) document.get(DomainConstants.SELECT_POLICY), "state_Review");
                if (document.get(DomainConstants.SELECT_CURRENT).equals(review)) {
                    DomainObject.newInstance(context, (String) document.get(DomainConstants.SELECT_ID)).promote(context);
                }
            }
        } finally {
            ContextUtil.popContext(context);
        }
        return 0;
    }
    // #endregion documents

    // #region duplicate
    public int checkDuplicateLink(Context context, String[] args) throws Exception {
        String relationship = PropertyUtil.getSchemaProperty(context, args[2]);
        StringList linked = DomainObject.newInstance(context, args[0])
                .getInfoList(context, "from[" + relationship + "].to.id");
        StringList duplicated = new StringList();
        if (linked.contains(args[1])) {
            duplicated.add(DomainObject.newInstance(context, args[1]).getInfo(context, DomainConstants.SELECT_NAME));
        }
        return block(context, "emxFramework.MyPart.Msg.AlreadyLinked", duplicated);
    }
    // #endregion duplicate

    // #region used
    public int checkWhereUsed(Context context, String[] args) throws Exception {
        String relationship = PropertyUtil.getSchemaProperty(context, "relationship_MyPartStructure");
        StringList parents = DomainObject.newInstance(context, args[0])
                .getInfoList(context, "to[" + relationship + "].from.name");
        return block(context, "emxFramework.MyPart.Msg.CannotDeleteUsed", parents);
    }
    // #endregion used

    // #region block
    private int block(Context context, String key, StringList names) throws Exception {
        if (names.isEmpty()) {
            return 0;
        }
        String message = EnoviaResourceBundle.getProperty(context, BUNDLE, context.getLocale(), key);
        MqlUtil.mqlCommand(context, "notice $1", message + " " + String.join(", ", names));
        return 1;
    }
    // #endregion block
}
