import java.util.Map;

import com.matrixone.apps.common.util.SubscriptionUtil;
import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.DomainObject;

import matrix.db.Context;
import matrix.db.JPO;
import matrix.util.StringList;

public class XX_MyPartSubscription_mxJPO {

    public XX_MyPartSubscription_mxJPO(Context context, String[] args) throws Exception {
    }

    // #region subscribe
    public void subscribeReleased(Context context, String[] args) throws Exception {
        String objectId = args[0];
        SubscriptionUtil.createSubscription(context, false, SubscriptionUtil.ADMIN_BUSINESS_TYPE, objectId,
                "XX My Part Released", false, SubscriptionUtil.BOTH);
    }
    // #endregion subscribe

    // #region push
    public void subscribeForOthers(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String objectId = (String) programMap.get("objectId");
        String[] personIds = (String[]) programMap.get("personIds");
        SubscriptionUtil.createPushSubscription(context, objectId, "XX My Part Released", personIds,
                context.getLocale().getLanguage());
    }
    // #endregion push

    // #region notify
    public void notifyReleased(Context context, String[] args) throws Exception {
        String objectId = args[0];
        String[] notifyArgs = { objectId, "XX_MyPartReleasedEvent" };
        JPO.invoke(context, "emxNotificationUtil", null, "objectNotification", notifyArgs);
    }
    // #endregion notify

    // #region recipients
    public StringList getReleaseRecipients(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String objectId = (String) programMap.get("id");
        String eventName = (String) programMap.get("notificationName");
        StringList recipients = SubscriptionUtil.getSubscribersList(context, objectId, eventName, true);
        if (recipients == null) {
            recipients = new StringList();
        }
        String owner = DomainObject.newInstance(context, objectId).getInfo(context, DomainConstants.SELECT_OWNER);
        if (!recipients.contains(owner) && !recipients.contains(owner + "|Both")
                && !recipients.contains(owner + "|Email") && !recipients.contains(owner + "|IconMail")) {
            recipients.add(owner);
        }
        return recipients;
    }
    // #endregion recipients
}
