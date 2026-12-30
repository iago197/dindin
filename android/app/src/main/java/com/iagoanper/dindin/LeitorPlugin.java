package com.iagoanper.dindin;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Rect;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

/** Lê o texto de uma foto no próprio aparelho. A imagem não é enviada nem guardada. */
@CapacitorPlugin(name = "Leitor")
public class LeitorPlugin extends Plugin {

    @PluginMethod
    public void ler(PluginCall call) {
        try {
            byte[] dados = Base64.decode(call.getString("dados", ""), Base64.DEFAULT);
            Bitmap foto = BitmapFactory.decodeByteArray(dados, 0, dados.length);
            if (foto == null) {
                call.reject("imagem");
                return;
            }
            TextRecognizer leitor = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
            leitor.process(InputImage.fromBitmap(foto, 0))
                .addOnSuccessListener(texto -> call.resolve(linhas(texto)))
                .addOnFailureListener(e -> call.reject("leitura"))
                .addOnCompleteListener(t -> {
                    leitor.close();
                    foto.recycle();
                });
        } catch (Exception | OutOfMemoryError e) {
            call.reject("leitura");
        }
    }

    static JSObject linhas(Text texto) {
        JSArray lista = new JSArray();
        for (Text.TextBlock bloco : texto.getTextBlocks()) {
            for (Text.Line linha : bloco.getLines()) {
                Rect r = linha.getBoundingBox();
                if (r == null) continue;
                JSObject o = new JSObject();
                o.put("t", linha.getText());
                o.put("x", r.left);
                o.put("y", r.top);
                o.put("w", r.width());
                o.put("h", r.height());
                o.put("a", Math.round(linha.getAngle() * 100) / 100.0);
                lista.put(o);
            }
        }
        JSObject saida = new JSObject();
        saida.put("linhas", lista);
        return saida;
    }
}
