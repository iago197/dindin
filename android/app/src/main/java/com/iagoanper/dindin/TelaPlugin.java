package com.iagoanper.dindin;

import android.graphics.Color;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Cor das barras do sistema conforme o tema. */
@CapacitorPlugin(name = "Tela")
public class TelaPlugin extends Plugin {

    @PluginMethod
    public void cor(PluginCall call) {
        int fundo = Color.parseColor(call.getString("hex", "#EEF1F4"));
        boolean claro = Boolean.TRUE.equals(call.getBoolean("claro", true));
        getActivity().runOnUiThread(() -> {
            Window w = getActivity().getWindow();
            w.getDecorView().setBackgroundColor(fundo);
            getBridge().getWebView().setBackgroundColor(fundo);
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
            c.setAppearanceLightStatusBars(claro);
            c.setAppearanceLightNavigationBars(claro);
            call.resolve();
        });
    }
}
