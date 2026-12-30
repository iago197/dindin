package com.iagoanper.dindin;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TelaPlugin.class);
        registerPlugin(LeitorPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
