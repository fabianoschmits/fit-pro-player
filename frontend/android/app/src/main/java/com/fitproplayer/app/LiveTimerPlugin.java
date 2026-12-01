package com.fitproplayer.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Read-only system surface. The WebView's persisted phase remains authoritative.
 * The existing LocalNotifications plugin owns the separate audible deadline alarm. */
@CapacitorPlugin(name = "LiveTimer")
public class LiveTimerPlugin extends Plugin {
    private static final int ID = 2003;
    private static final String CHANNEL = "fpp_live_timer_v1";
    private String timerId = "";
    private int revision = 0;

    @PluginMethod public void getCapabilities(PluginCall call) {
        JSObject result = new JSObject();
        result.put("native", true);
        result.put("liveActivity", false);
        result.put("ongoingNotification", Build.VERSION.SDK_INT >= 26);
        result.put("notificationPermission", allowed() ? "granted" : "denied");
        call.resolve(result);
    }
    private boolean allowed() {
        return NotificationManagerCompat.from(getContext()).areNotificationsEnabled()
            && (Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED);
    }
    @PluginMethod public synchronized void update(PluginCall call) {
        // Android O provides native timeout, avoiding a foreground service or extra alarm.
        if (Build.VERSION.SDK_INT < 26 || !allowed()) { call.resolve(); return; }
        String incoming = call.getString("timerId", "");
        String session = call.getString("sessionId", "");
        int next = call.getInt("revision", 0);
        double end = call.getDouble("endsAt", 0.0), start = call.getDouble("startedAt", 0.0);
        long remaining = (long)end - System.currentTimeMillis();
        if (incoming.isEmpty() || session.isEmpty() || next < 1 || end <= start || remaining <= 0 || remaining > 86400000L || (incoming.equals(timerId) && next < revision)) { call.resolve(); return; }
        timerId = incoming; revision = next;
        NotificationManager manager = (NotificationManager)getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel channel = new NotificationChannel(CHANNEL, "FPP", NotificationManager.IMPORTANCE_LOW);
        channel.setSound(null, null); channel.enableVibration(false);
        channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PRIVATE);
        manager.createNotificationChannel(channel);
        Intent intent = new Intent(getContext(), MainActivity.class);
        intent.setAction(Intent.ACTION_VIEW);
        intent.setData(Uri.parse("fitproplayer://workout"));
        intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent open = PendingIntent.getActivity(getContext(), ID, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder notification = new NotificationCompat.Builder(getContext(), CHANNEL)
            .setSmallIcon(com.fitproplayer.app.R.drawable.ic_stat_notification)
            .setContentTitle("FPP · " + call.getString("phaseLabel", ""))
            .setContentText(call.getString("exerciseName", ""))
            .setSubText(call.getString("nextSet", ""))
            .setWhen((long)end).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true)
            .setTimeoutAfter(remaining).setOngoing(true).setOnlyAlertOnce(true).setSilent(true)
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE).setContentIntent(open)
            .setPublicVersion(new NotificationCompat.Builder(getContext(), CHANNEL)
                .setSmallIcon(com.fitproplayer.app.R.drawable.ic_stat_notification).setContentTitle("FPP").build());
        try { manager.notify(ID, notification.build()); } catch (SecurityException ignored) { /* revoked permission */ }
        call.resolve();
    }
    @PluginMethod public synchronized void end(PluginCall call) {
        NotificationManagerCompat.from(getContext()).cancel(ID);
        timerId = ""; revision = 0;
        call.resolve();
    }
}
