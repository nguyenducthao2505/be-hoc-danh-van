#!/usr/bin/env bash
set -e
W=android/gradle/wrapper/gradle-wrapper.properties
grep -q '^networkTimeout' $W && sed -i 's/^networkTimeout=.*/networkTimeout=120000/' $W || echo 'networkTimeout=120000' >> $W
RES=android/app/src/main/res; pip install --quiet pillow
python3 - <<'PY'
import glob,re
from PIL import Image
R='android/app/src/main/res/';ic=Image.open('icon/icon.png').convert('RGBA');fg=Image.open('icon/fg.png').convert('RGBA')
for d,s in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():
    for n in('ic_launcher','ic_launcher_round'): ic.resize((s,s),3).save(f'{R}mipmap-{d}/{n}.png')
    fg.resize((s*108//48,)*2,3).save(f'{R}mipmap-{d}/ic_launcher_foreground.png')
for f in glob.glob(R+'drawable*/splash.png'):
    w,h=Image.open(f).size;b=Image.new('RGBA',(w,h),'#f7e6bd');s=int(min(w,h)*.45);i=ic.resize((s,s),3);b.paste(i,((w-s)//2,(h-s)//2),i);b.convert('RGB').save(f)
open(R+'values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#ffd97a</color></resources>')
p='android/app/src/main/AndroidManifest.xml';s=open(p).read()
s=s.replace('</manifest>','    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n    <uses-feature android:name="android.hardware.microphone" android:required="false" />\n</manifest>')
s=s.replace('android:launchMode=','android:screenOrientation="sensorLandscape"\n            android:launchMode=')
open(p,'w').write(s)
p=glob.glob('android/app/src/main/java/**/MainActivity.java',recursive=True)[0]
pk=re.search(r'package .*;',open(p).read()).group(0)
open(p,'w').write(pk+'''
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    getBridge().getWebView().getSettings().setTextZoom(100);
    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override public void handleOnBackPressed() {
        getBridge().getWebView().evaluateJavascript("window.onBack?window.onBack():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
      }
    });
    hide();
  }
  private void hide() {
    WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
    WindowInsetsControllerCompat c = new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
    c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    c.hide(WindowInsetsCompat.Type.systemBars());
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hide(); }
}
''')
PY
N=${GITHUB_RUN_NUMBER:-1}; G=android/app/build.gradle
sed -i "s/versionCode 1$/versionCode $N/; s/versionName \"1.0\"/versionName \"1.$N\"/" $G
cat >> $G <<GRADLE

android { signingConfigs { debug { storeFile file("../../debug.keystore"); storePassword "android"; keyAlias "androiddebugkey"; keyPassword "android" } } }
GRADLE
