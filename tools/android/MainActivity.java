package com.brogers36.deepdive;

/*
 * Tracked source of truth for the Android activity.
 * The mobile/ folder stays out of git (Gradle files, signing key, local paths).
 * tools/release-android.mjs copies this file to
 * mobile/android/app/src/main/java/com/brogers36/deepdive/MainActivity.java
 * before each build, and fails if the DeepDiveNative.saveBackup bridge is missing.
 */

import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.BridgeActivity;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {

    private String pendingBackup = null;

    /* The system Save dialog lets the user pick where the backup goes. */
    private final ActivityResultLauncher<String> saveBackupLauncher = registerForActivityResult(
        new ActivityResultContracts.CreateDocument("application/json"),
        uri -> {
            String text = pendingBackup;
            pendingBackup = null;
            if (uri == null || text == null) return;
            writeBackup(uri, text);
        }
    );

    private void writeBackup(Uri uri, String text) {
        try (OutputStream out = getContentResolver().openOutputStream(uri)) {
            if (out != null) out.write(text.getBytes(StandardCharsets.UTF_8));
        } catch (Exception ignored) {
            /* If writing fails, no file is saved. */
        }
    }

    public class BackupBridge {
        @JavascriptInterface
        public void saveBackup(String filename, String text) {
            runOnUiThread(() -> {
                if (text == null) return;
                pendingBackup = text;
                try {
                    saveBackupLauncher.launch(filename == null || filename.isEmpty() ? "bom-deepdive-backup.json" : filename);
                } catch (Exception e) {
                    pendingBackup = null;
                }
            });
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) webView.addJavascriptInterface(new BackupBridge(), "DeepDiveNative");
    }
}
