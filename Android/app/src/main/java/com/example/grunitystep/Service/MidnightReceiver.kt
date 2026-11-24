package com.example.grunitystep.Service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.example.grunitystep.Data.Local.AppDatabase
import com.example.grunitystep.Data.Remote.NetworkClient
import com.example.grunitystep.Data.StepRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

class MidnightReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Log.d("MidnightReceiver", "자정 데이터 확정 및 리셋 시작")

        // 1. SharedPreferences에서 실제 로그인된 회원번호 동적으로 가져오기
        val sharedPref = context.getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        val mbrNum = sharedPref.getInt("mbrNum", -1)

        if (mbrNum == -1) {
            Log.e("MidnightReceiver", "로그인된 회원 정보(mbrNum)가 없어 자정 동기화를 건너뜁니다.")
            // 로그인 정보가 없어도 다음 날 알람은 다시 예약해 둠
            AlarmScheduler.scheduleMidnightAlarm(context)
            return
        }

        // 2. 회원번호를 반영한 계정별 DB 및 리포지토리 생성
        val db = AppDatabase.getDatabase(context, mbrNum)
        val repository = StepRepository(NetworkClient.apiService)

        // 오늘 날짜 구하기
        val todayDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

        CoroutineScope(Dispatchers.IO).launch {
            try {
                // 3. 로컬 DB에서 오늘 최종 데이터 읽기
                val stepEntity = db.stepDao().getStepByDate(todayDate)

                if (stepEntity != null) {
                    val steps = stepEntity.todaySteps
                    val distance = steps * 0.0007
                    val calories = steps * 0.04

                    // 4. 동적으로 가져온 mbrNum으로 서버에 최종 데이터 전송
                    val response = repository.updateStepsToServer(
                        mbrNum = mbrNum,
                        steps = steps,
                        distance = distance,
                        calories = calories
                    )

                    if (response.success) {
                        Log.d("MidnightReceiver", "회원($mbrNum)의 $todayDate 데이터 서버 저장 성공!")
                    } else {
                        Log.e("MidnightReceiver", "서버 저장 실패: ${response.message}")
                    }
                } else {
                    Log.d("MidnightReceiver", "오늘 저장된 걸음 데이터가 없습니다.")
                }

            } catch (e: Exception) {
                Log.e("MidnightReceiver", "자정 작업 중 오류 발생: ${e.message}")
                e.printStackTrace()
            } finally {
                // 5. 성공하든 실패하든 다음 날 자정 알람 무조건 재예약 (무한 반복 보장)
                AlarmScheduler.scheduleMidnightAlarm(context)
            }
        }
    }
}