package com.example.grunitystep.Data

import android.util.Log
import com.example.grunitystep.Data.Remote.ApiService
import com.example.grunitystep.Data.Remote.StepStatData
import com.example.grunitystep.Data.Remote.StepUpdateRequest
import com.example.grunitystep.Data.Remote.StepUpdateResponse
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class StepRepository(private val apiService: ApiService) {

    // 1. 서버에서 오늘의 걸음 수 통계 가져오기 (GET) - mbrNum(Int)으로 통일
    suspend fun getDailyStepStat(mbrNum: Int): StepStatData? {
        return withContext(Dispatchers.IO) {
            try {
                val response = apiService.getDailyStepStat(mbrNum)

                if (response.isSuccessful) {
                    val body = response.body()
                    if (body != null && body.success) {
                        body.data
                    } else {
                        Log.e("StepTest", "데이터 가져오기 실패: ${body?.message ?: "메시지 없음"}")
                        null
                    }
                } else {
                    Log.e("StepTest", "서버 응답 에러: ${response.code()}")
                    null
                }
            } catch (e: Exception) {
                Log.e("StepTest", "GET 요청 에러: ${e.localizedMessage}")
                null
            }
        }
    }

    suspend fun getWeeklyStepStat(mbrNum: Int): List<StepStatData>? {
        return withContext(Dispatchers.IO) {
            try {
                val response = apiService.getWeeklyStat(mbrNum)

                if (response.isSuccessful) {
                    val body = response.body()
                    if (body != null && body.success) {
                        body.data
                    } else {
                        Log.e("StepTest", "주간 통계 가져오기 실패: ${body?.message ?: "메시지 없음"}")
                        null
                    }
                } else {
                    Log.e("StepTest", "주간 통계 서버 응답 에러: ${response.code()}")
                    null
                }
            } catch (e: Exception) {
                Log.e("StepTest", "주간 통계 GET 요청 에러: ${e.localizedMessage}")
                null
            }
        }
    }

    suspend fun getMonthlyStepStat(mbrNum: Int): List<StepStatData>? {
        return withContext(Dispatchers.IO) {
            try {
                val response = apiService.getMonthlyStat(mbrNum)

                if (response.isSuccessful) {
                    val body = response.body()
                    if (body != null && body.success) {
                        body.data
                    } else {
                        Log.e("StepTest", "월간 통계 가져오기 실패: ${body?.message ?: "메시지 없음"}")
                        null
                    }
                } else {
                    Log.e("StepTest", "월간 통계 서버 응답 에러: ${response.code()}")
                    null
                }
            } catch (e: Exception) {
                Log.e("StepTest", "월간 통계 GET 요청 에러: ${e.localizedMessage}")
                null
            }
        }
    }

    // 서버로 현재 걸음 수 업데이트 전송하기 (POST)
    suspend fun updateStepsToServer(
        mbrNum: Int,
        steps: Int,
        distance: Double,
        calories: Double
    ): StepUpdateResponse {
        return withContext(Dispatchers.IO) {
            try {
                val request = StepUpdateRequest(
                    mbrNum = mbrNum,
                    steps = steps,
                    distance = distance,
                    calories = calories
                )

                Log.d("StepTest", "서버로 데이터 전송 시도 (회원번호: $mbrNum): $steps 걸음")

                val response = apiService.updateSteps(request)

                if (response.isSuccessful) {
                    val body = response.body()
                    Log.d("StepTest", "서버 응답 성공: ${body?.message}")
                    body ?: StepUpdateResponse(false, "응답 바디가 비어있음")
                } else {
                    Log.e("StepTest", "서버 응답 에러: ${response.code()}")
                    StepUpdateResponse(false, "서버 에러: ${response.code()}")
                }

            } catch (e: Exception) {
                Log.e("StepTest", "POST 요청 중 에러 발생: ${e.message}")
                e.printStackTrace()
                StepUpdateResponse(false, "네트워크 오류: ${e.message}")
            }
        }
    }
}