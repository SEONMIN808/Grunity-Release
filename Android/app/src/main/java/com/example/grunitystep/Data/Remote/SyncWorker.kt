package com.example.grunitystep.Data.Remote

import android.content.Context
import android.util.Log
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.example.grunitystep.Data.Local.AppDatabase
import com.example.grunitystep.Data.StepRepository
import java.text.SimpleDateFormat
import java.util.*

class SyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        return try {
            Log.d("SyncWorker", "자동 동기화 시작")

            // 1. SharedPreferences에서 실제 로그인된 회원번호를 먼저 동적으로 가져오기 (기본값 -1)
            val sharedPref = applicationContext.getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
            val mbrNum = sharedPref.getInt("mbrNum", -1)

            if (mbrNum == -1) {
                Log.e("SyncWorker", "로그인된 회원 정보(mbrNum)가 없어 동기화를 실패했습니다.")
                return Result.failure()
            }

            // 2. 필요한 객체들 생성 ( 회원번호(mbrNum)를 반영한 계정별 DB 인스턴스 생성)
            val apiService = NetworkClient.apiService
            val repository = StepRepository(apiService)
            val db = AppDatabase.getDatabase(applicationContext, mbrNum)

            // 3. 오늘 날짜 구하기
            val todayDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())

            // 4. 올바른 계정의 로컬 DB에서 오늘 자 걸음 수 읽어오기
            val stepEntity = db.stepDao().getStepByDate(todayDate)

            if (stepEntity == null) {
                Log.d("SyncWorker", "오늘 저장된 걸음 데이터가 없어 동기화를 건너뜁니다.")
                return Result.success()
            }

            val steps = stepEntity.todaySteps
            val distance = steps * 0.0007
            val calories = steps * 0.04

            Log.d("SyncWorker", "서버로 전송 시도 (회원번호: $mbrNum): $steps 걸음")

            // 5. 서버로 전송
            val response = repository.updateStepsToServer(mbrNum, steps, distance, calories)

            if (response.success) {
                Log.d("SyncWorker", "자동 동기화 성공!")
                Result.success()
            } else {
                Log.e("SyncWorker", "자동 동기화 실패 응답: ${response.message}")
                Result.retry()
            }
        } catch (e: Exception) {
            Log.e("SyncWorker", "에러 발생: ${e.message}")
            e.printStackTrace()
            Result.failure()
        }
    }
}