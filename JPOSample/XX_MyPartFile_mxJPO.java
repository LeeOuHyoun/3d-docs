import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;

import com.matrixone.apps.common.CommonDocument;
import com.matrixone.apps.domain.DomainConstants;
import com.matrixone.apps.domain.DomainObject;
import com.matrixone.apps.domain.util.ContextUtil;
import com.matrixone.apps.domain.util.FrameworkException;
import com.matrixone.apps.domain.util.MapList;

import matrix.db.Context;
import matrix.db.FileList;
import matrix.db.JPO;
import matrix.util.StringList;

public class XX_MyPartFile_mxJPO {

    public XX_MyPartFile_mxJPO(Context context, String[] args) throws Exception {
    }

    // #region list
    @com.matrixone.apps.framework.ui.ProgramCallable
    public MapList getFiles(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String documentId = (String) programMap.get("objectId");
        StringList selects = new StringList(DomainConstants.SELECT_ID);
        selects.add(CommonDocument.SELECT_TITLE);
        selects.add(DomainConstants.SELECT_REVISION);
        selects.add(DomainConstants.SELECT_LOCKER);
        return DomainObject.newInstance(context, documentId).getRelatedObjects(context,
                CommonDocument.RELATIONSHIP_ACTIVE_VERSION, "*", selects, null,
                false, true, (short) 1, null, null, 0);
    }
    // #endregion list

    // #region checkin
    public void saveReport(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String documentId = (String) programMap.get("objectId");
        String fileName = "report.txt";
        String workspace = context.createWorkspace();
        Path file = Paths.get(workspace, fileName);
        ContextUtil.startTransaction(context, true);
        try {
            Files.write(file, ((String) programMap.get("text")).getBytes(StandardCharsets.UTF_8));
            lockFile(context, documentId, fileName);
            String store = DomainObject.newInstance(context, documentId).getInfo(context, CommonDocument.SELECT_STORE);
            JPO.invoke(context, "emxCommonDocument", null, "checkinBus", new String[] {
                    documentId, workspace, fileName, DomainConstants.FORMAT_GENERIC, store, "false", "server", "Report" });
            ContextUtil.commitTransaction(context);
        } catch (Exception e) {
            ContextUtil.abortTransaction(context);
            throw e;
        } finally {
            Files.deleteIfExists(file);
        }
    }
    // #endregion checkin

    // #region lock
    private void lockFile(Context context, String documentId, String fileName) throws Exception {
        DomainObject document = DomainObject.newInstance(context, documentId);
        StringList names = document.getInfoList(context, CommonDocument.SELECT_FILE_NAMES_OF_ACTIVE_VERSION);
        StringList versionIds = document.getInfoList(context, CommonDocument.SELECT_ACTIVE_FILE_VERSION_ID);
        int index = names.indexOf(fileName);
        if (index < 0) {
            return;
        }
        DomainObject version = DomainObject.newInstance(context, (String) versionIds.get(index));
        if (!version.isLocked(context)) {
            version.lock(context);
        } else if (!context.getUser().equals(version.getInfo(context, DomainConstants.SELECT_LOCKER))) {
            throw new FrameworkException(fileName + " is locked by another user.");
        }
    }
    // #endregion lock

    // #region checkout
    public String readFile(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String fileName = (String) programMap.get("fileName");
        String format = DomainConstants.FORMAT_GENERIC;
        FileList files = new FileList();
        files.add(new matrix.db.File(fileName, format));
        String workspace = context.createWorkspace();
        Path file = Paths.get(workspace, fileName);
        try {
            DomainObject.newInstance(context, (String) programMap.get("objectId"))
                    .checkoutFiles(context, false, format, files, workspace);
            return new String(Files.readAllBytes(file), StandardCharsets.UTF_8);
        } finally {
            Files.deleteIfExists(file);
        }
    }
    // #endregion checkout

    // #region plain
    public void attachToPart(Context context, String[] args) throws Exception {
        Map programMap = (Map) JPO.unpackArgs(args);
        String fileName = "memo.txt";
        Path file = Paths.get(context.createWorkspace(), fileName);
        try {
            Files.write(file, ((String) programMap.get("text")).getBytes(StandardCharsets.UTF_8));
            DomainObject.newInstance(context, (String) programMap.get("objectId")).checkinFromServer(context,
                    true, true, DomainConstants.FORMAT_GENERIC, null, new StringList(fileName));
        } finally {
            Files.deleteIfExists(file);
        }
    }
    // #endregion plain
}
