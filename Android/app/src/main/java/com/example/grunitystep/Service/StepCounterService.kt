package com.example.grunitystep.Service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import com.example.grunitystep.R
import com.example.grunitystep.Data.Local.AppDatabase
import com.example.grunitystep.Data.Local.StepEntity
import com.example.grunitystep.Data.Remote.NetworkClient
import com.example.grunitystep.Data.Remote.StepUpdateRequest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class StepCounterService : Service(), SensorEventListener {
    private lateinit var sensorManager: SensorManager
    private var stepSensor: Sensor? = null
    private lateinit var db: AppDatabase
    private val serviceScope = CoroutineScope(Dispatchers.IO + Job())
    private var mbrNum: Int = -1

    private var lastSensorValue = -1

    private var unsyncedSteps = 0
    private var lastSyncTime = System.currentTimeMillis()
    private val syncStepThreshold = 1
    private val syncTimeInterval = 60 * 1000L

    companion object {
        private const val TAG = "StepCounterService"
        const val ACTION_STEP_SYNCED = "com.example.grunitystep.ACTION_STEP_SYNCED"
    }

    override fun onCreate() {
        super.onCreate()

        // 1. 서비스 시작 시 기본 알림 띄우기
        startForeground(1, createNotification("걸음 수 측정 준비 중..."))

        // 2. SharedPreferences에서 실제 로그인된 회원번호 동적으로 가져오기
        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        mbrNum = sharedPref.getInt("mbrNum", -1)

        if (mbrNum == -1) {
            Log.e(TAG, "[경고] 로그인된 mbrNum이 없습니다. 서비스를 종료합니다.")
            stopSelf()
            return
        }

        // 3. 회원번호가 반영된 계정별 Room DB 인스턴스 생성
        db = AppDatabase.getDatabase(this, mbrNum)

        // 4. 앱 실행 시점에 이미 DB에 저장되어 있던 오늘 걸음 수를 먼저 읽어와서 알림 갱신
        serviceScope.launch {
            val todayDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
            val existingEntity = db.stepDao().getStepByDate(todayDate)
            val savedTodaySteps = existingEntity?.todaySteps ?: 0

            withContext(Dispatchers.Main) {
                updateNotification("오늘 걸음 수 : ${savedTodaySteps}걸음")
            }
        }

        sensorManager = getSystemService(Context.SENSOR_SERVICE) as SensorManager
        stepSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER)

        if (stepSensor != null) {
            sensorManager.registerListener(this, stepSensor, SensorManager.SENSOR_DELAY_UI)
            Log.d(TAG, "회원($mbrNum) 걸음 수 센서 리스너 등록 완료")
        } else {
            Log.e(TAG, "이 기기에는 하드웨어 걸음 수 센서(TYPE_STEP_COUNTER)가 없습니다.")
            updateNotification("걸음 수 센서를 지원하지 않는 기기입니다.")
        }
    }

    override fun onSensorChanged(event: SensorEvent?) {
        if (event?.sensor?.type == Sensor.TYPE_STEP_COUNTER) {
            val currentSensorSteps = event.values[0].toInt()
            val todayDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

            serviceScope.launch {
                try {
                    val dao = db.stepDao()

                    // 오늘 날짜의 기존 DB 데이터 조회
                    val stepEntity = withContext(Dispatchers.IO) {
                        dao.getStepByDate(todayDate)
                    }

                    if (lastSensorValue == -1) {
                        // 최초 진입 시: 센서의 현재 절대값을 기준점으로 잡음
                        lastSensorValue = currentSensorSteps

                        if (stepEntity == null) {
                            // 오늘 첫 기록이면 0걸음으로 초기화하여 DB에 삽입
                            withContext(Dispatchers.IO) {
                                dao.insert(
                                    StepEntity(
                                        date = todayDate,
                                        count = currentSensorSteps,
                                        todaySteps = 0
                                    )
                                )
                            }
                        } else {
                            // 이미 오늘 저장된 기록이 있다면, 기기 재부팅 등으로 센서가 초기화(0부터 시작)되었는지 확인
                            if (currentSensorSteps < stepEntity.count) {
                                lastSensorValue = currentSensorSteps
                            } else {
                                // 기존에 저장되어 있던 센서 누적값(count)을 기준점으로 복구
                                lastSensorValue = stepEntity.count
                            }
                        }

                        val currentTodaySteps = stepEntity?.todaySteps ?: 0
                        withContext(Dispatchers.Main) {
                            updateNotification("오늘 걸음 수 : ${currentTodaySteps}걸음")
                        }
                    } else {
                        // 이번에 늘어난 실시간 걸음 수 차이(Delta) 계산
                        val delta = currentSensorSteps - lastSensorValue

                        if (delta > 0) {
                            var currentTodaySteps = (stepEntity?.todaySteps ?: 0) + delta
                            lastSensorValue = currentSensorSteps // 기준값 갱신

                            updateNotification("오늘 걸음 수 : ${currentTodaySteps}걸음")

                            // 해당 계정의 DB에 누적 걸음 수 안전하게 업데이트
                            withContext(Dispatchers.IO) {
                                dao.insert(
                                    StepEntity(
                                        date = todayDate,
                                        count = currentSensorSteps,
                                        todaySteps = currentTodaySteps
                                    )
                                )
                            }

                            unsyncedSteps += delta
                            val currentTime = System.currentTimeMillis()
                            val timeElapsed = currentTime - lastSyncTime

                            if (unsyncedSteps >= syncStepThreshold || timeElapsed >= syncTimeInterval) {
                                val distance = currentTodaySteps * 0.0007
                                val calories = currentTodaySteps * 0.04

                                try {
                                    val response = NetworkClient.apiService.updateSteps(
                                        StepUpdateRequest(
                                            mbrNum = mbrNum,
                                            steps = currentTodaySteps,
                                            distance = distance,
                                            calories = calories
                                        )
                                    )
                                    if (response.isSuccessful) {
                                        Log.d(TAG, "서버 걸음 수 전송 성공 (회원: $mbrNum): $currentTodaySteps 걸음")
                                        unsyncedSteps = 0
                                        lastSyncTime = currentTime

                                        // 서버 동기화 성공 시 웹뷰 실시간 갱신 브로드캐스트 전송
                                        val intent = Intent(ACTION_STEP_SYNCED)
                                        sendBroadcast(intent)
                                    } else {
                                        Log.e(TAG, "서버 전송 실패 코드: ${response.code()}")
                                    }
                                } catch (e: Exception) {
                                    Log.e(TAG, "서버 통신 에러: ${e.message}")
                                }
                            }
                        } else if (delta < 0) {
                            // 폰이 재부팅되거나 센서 값이 리셋된 경우 예외 처리
                            lastSensorValue = currentSensorSteps
                        }
                    }

                } catch (e: Exception) {
                    Log.e(TAG, "DB 에러 걸음 수 저장 중 오류 발생: ${e.message}")
                }
            }
        }
    }

    private fun createNotification(content: String): Notification {
        val channelId = "step_channel"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(channelId, "Step Counter", NotificationManager.IMPORTANCE_LOW)
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
        return NotificationCompat.Builder(this, channelId)
            .setContentTitle("GrunityStep")
            .setContentText(content)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setOnlyAlertOnce(true)
            .build()
    }

    private fun updateNotification(content: String) {
        val notification = createNotification(content)
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        notificationManager.notify(1, notification)
    }

    override fun onBind(intent: Intent?): IBinder? = null
    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}

    override fun onDestroy() {
        super.onDestroy()
        serviceScope.cancel()
        try {
            if (::sensorManager.isInitialized) {
                sensorManager.unregisterListener(this)
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }
}