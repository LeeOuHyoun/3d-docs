import java.util.HashMap;
import java.util.Map;

import matrix.db.Context;
import matrix.db.JPO;

public class XX_ContextApi_mxJPO {

    private static final String FLAG_NAME = "XX_SAMPLE_FLAG";

    public XX_ContextApi_mxJPO(Context context, String[] args) throws Exception {
    }

    public Map getSessionInfo(Context context, String[] args) throws Exception {
        Map info = new HashMap();
        info.put("user", context.getUser());
        info.put("tenant", context.getTenant());
        info.put("timezone", context.getTimezone());
        return info;
    }

    public String useCustomData(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        context.setCustomData(FLAG_NAME, (String) programMap.get("value"));
        try {
            return context.getCustomData(FLAG_NAME);
        } finally {
            context.removeFromCustomData(FLAG_NAME);
        }
    }
}
