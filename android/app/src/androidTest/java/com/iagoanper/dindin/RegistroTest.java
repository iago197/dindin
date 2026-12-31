package com.iagoanper.dindin;

import static org.junit.Assert.assertTrue;
import android.util.Log;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import com.google.android.gms.tasks.Tasks;
import com.google.firebase.messaging.FirebaseMessaging;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import org.junit.runner.RunWith;

// O aparelho consegue se registrar no Firebase com o google-services.json do projeto.
@RunWith(AndroidJUnit4.class)
public class RegistroTest {
    @Test
    public void registra() throws Exception {
        String t = null;
        for (int i = 0; i < 5 && t == null; i++) {
            try { t = Tasks.await(FirebaseMessaging.getInstance().getToken(), 40, TimeUnit.SECONDS); }
            catch (Exception e) { Log.i("DINDIN_PUSH", "tentativa " + i + ": " + e); Thread.sleep(8000); }
        }
        assertTrue("sem registro", t != null && t.length() > 60);
        Log.i("DINDIN_PUSH", "registrado, " + t.length() + " letras");
    }
}
