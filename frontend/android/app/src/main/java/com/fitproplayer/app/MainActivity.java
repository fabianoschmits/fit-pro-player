package com.fitproplayer.app;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LiveTimerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
