package com.example.grunitystep.UI

import android.content.Context
import android.os.Bundle
import android.util.Log
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.grunitystep.Data.Remote.GoalData
import com.example.grunitystep.Data.Remote.NetworkClient
import com.example.grunitystep.R
import com.example.grunitystep.UI.components.HeaderMobile
import com.example.grunitystep.UI.utils.HeaderUtils
import kotlinx.coroutines.launch

class GoalActivity : AppCompatActivity() {

    private lateinit var etGoalSteps: EditText
    private lateinit var tvCurrentGoal: TextView
    private lateinit var btnSaveGoal: Button
    private lateinit var headerMobile: HeaderMobile

    private var userMbrNum: Int = -1

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_goal)

        etGoalSteps = findViewById(R.id.etGoalSteps)
        tvCurrentGoal = findViewById(R.id.tvCurrentGoal)
        btnSaveGoal = findViewById(R.id.btnSaveGoal)
        headerMobile = findViewById(R.id.headerMobile)

        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        userMbrNum = sharedPref.getInt("mbrNum", -1)

        loadCurrentGoal()

        btnSaveGoal.setOnClickListener {
            saveGoal()
        }
    }

    override fun onResume() {
        super.onResume()
        if (::headerMobile.isInitialized) {
            HeaderUtils.bindHeader(this, headerMobile)
        }
    }

    private fun loadCurrentGoal() {
        lifecycleScope.launch {
            try {
                val response = NetworkClient.apiService.getGoal(userMbrNum)
                if (response.isSuccessful && response.body()?.success == true) {
                    val goalData = response.body()?.data
                    if (goalData != null && goalData.GOAstepGoal > 0) {
                        tvCurrentGoal.text = "현재 일일 목표: ${goalData.GOAstepGoal}걸음"
                    } else {
                        tvCurrentGoal.text = "현재 일일 목표: 0걸음"
                    }
                } else {
                    tvCurrentGoal.text = "현재 일일 목표: 0걸음"
                }
            } catch (e: Exception) {
                tvCurrentGoal.text = "현재 일일 목표: 0걸음"
            }
        }
    }

    private fun saveGoal() {
        val goalText = etGoalSteps.text.toString().trim()
        if (goalText.isEmpty()) {
            Toast.makeText(this, "목표 걸음 수를 입력해주세요.", Toast.LENGTH_SHORT).show()
            return
        }

        val goalSteps = goalText.toIntOrNull() ?: 0

        // 🔹 최소 3000걸음 이상 유효성 검사 추가
        if (goalSteps < 3000) {
            Toast.makeText(this, "일일 목표 걸음 수는 최소 3,000걸음 이상이어야 합니다.", Toast.LENGTH_SHORT).show()
            return
        }

        val goalData = GoalData(
            MBRnum = userMbrNum,
            GOAstepGoal = goalSteps
        )

        lifecycleScope.launch {
            try {
                val response = NetworkClient.apiService.saveGoal(goalData)
                if (response.isSuccessful && response.body()?.success == true) {
                    Toast.makeText(this@GoalActivity, "목표가 저장되었습니다.", Toast.LENGTH_SHORT).show()
                    loadCurrentGoal()
                    etGoalSteps.setText("")
                    finish()
                } else {
                    val errorMsg = response.body()?.message ?: "코드: ${response.code()}"
                    Log.e("GoalActivity", "목표 저장 실패: $errorMsg")

                    // 404 에러 발생 시 사용자 안내 보완
                    if (response.code() == 404) {
                        Toast.makeText(this@GoalActivity, "저장 실패: 서버 주소를 찾을 수 없습니다 (404).", Toast.LENGTH_SHORT).show()
                    } else {
                        Toast.makeText(this@GoalActivity, "저장 실패: $errorMsg", Toast.LENGTH_SHORT).show()
                    }
                }
            } catch (e: Exception) {
                Log.e("GoalActivity", "목표 저장 에러: ${e.message}")
                Toast.makeText(this@GoalActivity, "네트워크 오류: ${e.message}", Toast.LENGTH_SHORT).show()
            }
        }
    }
}