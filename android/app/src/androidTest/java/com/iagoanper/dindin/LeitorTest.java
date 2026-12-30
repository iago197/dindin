package com.iagoanper.dindin;

import static org.junit.Assert.assertTrue;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Log;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import org.junit.runner.RunWith;

/** Lê uma nota inventada com o leitor de verdade e publica as linhas no log, para o interpretador conferir. */
@RunWith(AndroidJUnit4.class)
public class LeitorTest {

    @Test
    public void leNota() throws Exception {
        for (String nome : new String[] { "nota.jpg", "nota2.jpg" }) le(nome);
    }

    private void le(String nome) throws Exception {
        Bitmap foto = BitmapFactory.decodeStream(InstrumentationRegistry.getInstrumentation().getContext().getAssets().open(nome));
        Text texto = Tasks.await(TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(InputImage.fromBitmap(foto, 0)), 90, TimeUnit.SECONDS);
        org.json.JSONArray linhas = LeitorPlugin.linhas(texto).getJSONArray("linhas");
        for (int i = 0; i < linhas.length(); i++) Log.i("DINDIN_NOTA", linhas.getJSONObject(i).put("arq", nome).toString());
        assertTrue(linhas.length() > 8);
    }
}
