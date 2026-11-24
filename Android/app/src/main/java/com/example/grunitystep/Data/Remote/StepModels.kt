package com.example.grunitystep.Data.Remote

import com.google.gson.annotations.SerializedName

// 1. 걸음 수 업데이트 응답 (POST용)
data class StepUpdateResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?
)

// 2. 서버에서 걸음 수 통계 가져올 때 사용하는 전체 응답 (GET용)
data class StepStatResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?,
    @SerializedName("data") val data: List<StepStatData>?
)
// 2-1. 서버에서 걸음 수 통계 가져올 때 사용하는 전체 응답 (GET용) (객체->배열 수정)
data class DailyStepStatResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?,
    @SerializedName("data") val data: StepStatData?
)

// 3. 실제 걸음 수 세부 데이터
data class StepStatData(
    @SerializedName("MBRname") val MBRname: String?,
    @SerializedName("SSTtotalSteps") val SSTtotalSteps: Int,
    @SerializedName("SSTtotalDistance") val SSTtotalDistance: Double,
    @SerializedName("SSTtotalCalories") val SSTtotalCalories: Double,
    @SerializedName("SSTtotalCarbonReduction") val SSTtotalCarbonReduction: Double,

    @SerializedName("SSTnum") val SSTnum: Int? = null,
    @SerializedName("MBRnum") val MBRnum: Int? = null,
    @SerializedName("SSTtype") val SSTtype: Int? = null,
    @SerializedName("SSTstartDate") val SSTstartDate: String? = null,
    @SerializedName("SSTendDate") val SSTendDate: String? = null
)

// 4. 로그인 요청 (서버로 보낼 때)
data class LoginRequest(
    @SerializedName("id") val id: String,
    @SerializedName("pw") val pw: String
)

// 5. 로그인 응답 (서버에서 받을 때)
data class LoginResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?,
    @SerializedName("user") val user: UserInfo?
)

data class UserInfo(
    @SerializedName("MBRnum") val mbrNum: Int,
    @SerializedName("MBRid") val mbrId: String,
    @SerializedName("MBRname") val mbrName: String
)

// 6. 걸음 수 업데이트 요청 (POST용)
data class StepUpdateRequest(
    val mbrNum: Int,
    val steps: Int,
    val distance: Double,
    val calories: Double
)

// 7. 신체 정보 조회 응답 (GET용)
data class BodyInfoResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?,
    @SerializedName("data") val data: BodyInfoData?
)

// 8. 실제 신체 정보 세부 데이터
data class BodyInfoData(
    @SerializedName("BIFnum") val BIFnum: Int?,
    @SerializedName("MBRnum") val MBRnum: Int,
    @SerializedName("BIFheight") val BIFheight: Double,
    @SerializedName("BIFweight") val BIFweight: Double,
    @SerializedName("BIFage") val BIFage: Int,
    @SerializedName("BIFgender") val BIFgender: String,
    @SerializedName("BIFupdatedAt") val BIFupdatedAt: String?
)

// 9. 목표 저장 요청
data class GoalData(
    @SerializedName("MBRnum") val MBRnum: Int,
    @SerializedName("GOAstepGoal") val GOAstepGoal: Int
)

// 10. 목표 저장 응답
data class GoalResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?
)

// 11. 목표 조회 응답
data class GoalInfoResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?,
    @SerializedName("data") val data: GoalInfoData?
)

// 12. 목표 데이터
data class GoalInfoData(
    @SerializedName("GOAnum") val GOAnum: Int,
    @SerializedName("MBRnum") val MBRnum: Int,
    @SerializedName("GOAdate") val GOAdate: String,
    @SerializedName("GOAstepGoal") val GOAstepGoal: Int
)
