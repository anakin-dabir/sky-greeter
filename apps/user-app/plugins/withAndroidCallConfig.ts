import { ConfigPlugin, withMainActivity, withAndroidManifest, AndroidConfig, withDangerousMod, withMainApplication } from "@expo/config-plugins";
import path from "path";
import fs from "fs";

const withCallActivity: ConfigPlugin = config => {
  const packageName = config.android?.package || "com.nevarasolutions.skygreeter";
  const packagePath = packageName.replace(/\./g, "/");

  // 1. CREATE NATIVE FILES (Activity, Module, and Package)
  config = withDangerousMod(config, [
    "android",
    async config => {
      const rootPath = path.join(config.modRequest.projectRoot, "android/app/src/main/java", packagePath);

      // --- A. IncomingCallActivity.kt ---
      const activityCode = `package ${packageName}
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import android.os.Bundle
import android.view.WindowManager
import android.os.Build
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent

class IncomingCallActivity : ReactActivity() {
    override fun getMainComponentName(): String = "incoming-call"

    override fun onBackPressed() {
        // Do nothing. This prevents the activity from closing 
        // when the user hits the back button.
        // The user MUST use your UI buttons (Answer/Decline) to exit.
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
    }
        
    override fun createReactActivityDelegate(): ReactActivityDelegate {
        return object : DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled) {
            override fun getLaunchOptions(): Bundle? {
                val intent = intent
                val extras = intent.extras
                
                // If Notifee passed a notification, it's usually inside a "notification" key
                // or just flat in the extras. We wrap it for JS.
                val bundle = Bundle()
                if (extras != null) {
                    bundle.putAll(extras)
                }
                return bundle
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(null)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                           WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                           WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }
}`;

      // --- B. CallControlModule.kt ---
      const moduleCode = `package ${packageName}
import android.content.Intent
import android.os.Bundle
import android.app.Activity
import android.os.Build
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap

class CallControlModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    override fun getName(): String = "CallControl"

    @ReactMethod
    fun launchCallActivity(data: ReadableMap) {
        val context = reactApplicationContext
        val intent = Intent(context, IncomingCallActivity::class.java)
        
        // Convert ReadableMap to Bundle to pass to the Activity
        val bundle = Bundle()
        val iterator = data.keySetIterator()
        while (iterator.hasNextKey()) {
            val key = iterator.nextKey()
            // We use getString for everything here to keep it simple, 
            // but you can add type checks if passing numbers/booleans
            bundle.putString(key, data.getString(key))
        }

        intent.putExtras(bundle)
        // FLAG_ACTIVITY_NEW_TASK is required when starting activity from a non-activity context
        intent.addFlags(
          Intent.FLAG_ACTIVITY_NEW_TASK or 
          Intent.FLAG_ACTIVITY_MULTIPLE_TASK or 
          Intent.FLAG_ACTIVITY_NO_USER_ACTION
        )
        context.startActivity(intent)
    }

    @ReactMethod
    fun closeCallScreen() {
        val activity = reactApplicationContext.currentActivity
        if (activity != null) {
          activity.finishAndRemoveTask()

          // API 34+ Modern transition
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
              activity.overrideActivityTransition(Activity.OVERRIDE_TRANSITION_CLOSE, 0, 0)
          } else {
              @Suppress("DEPRECATION")
              activity.overridePendingTransition(0, 0)
          }
        }
    }
}`;

      // --- C. CallControlPackage.kt ---
      const packageCode = `package ${packageName}
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class CallControlPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
        listOf(CallControlModule(reactContext))
    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}`;

      fs.mkdirSync(rootPath, { recursive: true });
      fs.writeFileSync(path.join(rootPath, "IncomingCallActivity.kt"), activityCode);
      fs.writeFileSync(path.join(rootPath, "CallControlModule.kt"), moduleCode);
      fs.writeFileSync(path.join(rootPath, "CallControlPackage.kt"), packageCode);

      return config;
    },
  ]);

  // 2. REGISTER ACTIVITY IN MANIFEST
  config = withAndroidManifest(config, config => {
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    const incomingCallActivity = {
      $: {
        "android:name": ".IncomingCallActivity",
        "android:exported": "true",
        "android:showWhenLocked": "true",
        "android:turnScreenOn": "true",
        "android:launchMode": "singleInstance",
        "android:allowTaskReparenting": "false",
        "android:taskAffinity": `${packageName}.incoming_call`, 
        "android:excludeFromRecents": "true",
        "android:noHistory": "true",
        "android:theme": "@style/Theme.AppCompat.NoActionBar",
      },
    };
    
    if (!mainApplication.activity.some((a: any) => a.$["android:name"] === ".IncomingCallActivity")) {
      mainApplication.activity.push(incomingCallActivity as any);
    }
    return config;
  });

  // 3. INJECT FORWARDING LOGIC INTO MAINACTIVITY
  config = withMainActivity(config, config => {
    let content = config.modResults.contents;

    // Add Imports
    const imports = ["android.content.Intent", "android.os.Bundle"];
    imports.forEach(imp => {
      if (!content.includes(`import ${imp}`)) {
        content = content.replace("import com.facebook.react.ReactActivity", `import com.facebook.react.ReactActivity\nimport ${imp}`);
      }
    });

    // Forwarder Function
    const forwarder = `
  private fun handleIncomingCall(intent: Intent?) {
    // 1. Check if the key exists
    val mainComponent = intent?.getStringExtra("mainComponent") ?: return

    if (mainComponent == "incoming-call") {
        val newIntent = Intent(this, IncomingCallActivity::class.java)
        newIntent.putExtras(intent.extras ?: Bundle())
        newIntent.addFlags(
          Intent.FLAG_ACTIVITY_NEW_TASK or 
          Intent.FLAG_ACTIVITY_MULTIPLE_TASK or 
          Intent.FLAG_ACTIVITY_NO_USER_ACTION
        )
        startActivity(newIntent)

        // 2. THE NUCLEAR OPTION: 
        // Clear the specific extra AND the entire data/action if needed
        intent.removeExtra("mainComponent")
        intent.action = "" // Clear action
        intent.data = null // Clear data
        
        // 3. Update the activity intent so the "old" one is gone forever
        setIntent(intent) 
    }
  }
`;

    if (!content.includes("fun handleIncomingCall")) {
      content = content.replace(/class MainActivity : ReactActivity\(\) {/, `class MainActivity : ReactActivity() {${forwarder}`);
      content = content.replace(/super\.onCreate\(null\)/, "super.onCreate(null)\n    handleIncomingCall(intent)");
      const onNewIntent = `
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    handleIncomingCall(intent)
  }
`;
      content = content.replace(/}\s*$/, `${onNewIntent}\n}`);
    }

    config.modResults.contents = content;
    return config;
  });

  // 4. REGISTER PACKAGE IN MAINAPPLICATION
  config = withMainApplication(config, config => {
    let content = config.modResults.contents;

    // Add Import
    if (!content.includes(`${packageName}.CallControlPackage`)) {
      content = content.replace("import com.facebook.react.PackageList", `import com.facebook.react.PackageList\nimport ${packageName}.CallControlPackage`);
    }

    // Add Package to list - This handles the manual 'add' required for the module to be visible to JS
    if (!content.includes("add(CallControlPackage())")) {
      content = content.replace("PackageList(this).packages.apply {", "PackageList(this).packages.apply {\n                add(CallControlPackage())");
    }

    config.modResults.contents = content;
    return config;
  });

  return config;
};

export default withCallActivity;
