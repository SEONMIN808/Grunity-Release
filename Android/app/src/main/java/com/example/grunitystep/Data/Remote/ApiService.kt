package com.example.grunitystep.Data.Remote

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path

interface ApiService {

    // 1. 로그인
    @POST("api/login")
    suspend fun login(
        @Body request: LoginRequest
    ): Response<LoginResponse>

    // 2. 활동 내역 조회
    @GET("api/history/{mbrNum}")
    suspend fun getPointHistory(
        @Path("mbrNum") mbrNum: Int
    ): Response<Map<String, Any>>

    // 3. 일간 걸음 수 통계 가져오기
    @GET("api/stepstat/{mbrNum}/daily")
    suspend fun getDailyStepStat(
        @Path("mbrNum") mbrNum: Int
    ): Response<DailyStepStatResponse>

    // 4. 걸음 수 업데이트
    @POST("api/stepstat/update")
    suspend fun updateSteps(
        @Body request: StepUpdateRequest
    ): Response<StepUpdateResponse>

    // 5. 신체 정보 조회
    @GET("api/bodyinfo/{mbrNum}")
    suspend fun getBodyInfo(
        @Path("mbrNum") mbrNum: Int
    ): Response<BodyInfoResponse>

    // 6. 신체 정보 저장/수정 통합 (서버의 /api/bodyinfo/save와 매칭)
    @POST("api/bodyinfo/save")
    suspend fun saveBodyInfo(
        @Body bodyInfo: BodyInfoData
    ): Response<BodyInfoResponse>

    // 7. 목표 설정 수정
    @POST("api/goal/save")
    suspend fun saveGoal(
        @Body goalData: GoalData
    ): Response<GoalResponse>

    // 8. 현재 목표 조회
    @GET("api/goal/{mbrNum}")
    suspend fun getGoal(
        @Path("mbrNum") mbrNum: Int
    ): Response<GoalInfoResponse>

    // 9. 주간 통계 조회
    @GET("api/stepstat/{mbrNum}/weekly")
    suspend fun getWeeklyStat(
        @Path("mbrNum") mbrNum: Int
    ): Response<StepStatResponse>

    // 10. 월간 통계 조회
    @GET("api/stepstat/{mbrNum}/monthly")
    suspend fun getMonthlyStat(
        @Path("mbrNum") mbrNum: Int
    ): Response<StepStatResponse>

}