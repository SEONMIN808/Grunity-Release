package com.example.grunitystep.Service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            try {
                AlarmScheduler.scheduleMidnightAlarm(context)
                Log.d("StepTest", "BootReceiver: 자정 알람 재등록 완료")
            } catch (e: Exception) {
                Log.e("StepTest", "BootReceiver: 알람 재등록 실패 - ${e.message}")
            }

        }
    }
}