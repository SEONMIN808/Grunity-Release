package com.example.grunitystep.UI

import android.content.Context
import android.os.Bundle
import android.util.Log
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.grunitystep.Data.Remote.NetworkClient
import com.example.grunitystep.Data.Remote.BodyInfoData
import com.example.grunitystep.R
import com.example.grunitystep.UI.components.HeaderMobile
import com.example.grunitystep.UI.utils.HeaderUtils
import kotlinx.coroutines.launch

class BodyInfoActivity : AppCompatActivity() {

    private lateinit var etHeight: EditText
    private lateinit var etWeight: EditText
    private lateinit var etAge: EditText
    private lateinit var rgGender: RadioGroup
    private lateinit var rbMale: RadioButton
    private lateinit var rbFemale: RadioButton
    private lateinit var btnSaveBodyInfo: Button
    private lateinit var headerMobile: HeaderMobile

    private var userMbrNum: Int = -1

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_body_info)

        etHeight = findViewById(R.id.etHeight)
        etWeight = findViewById(R.id.etWeight)
        etAge = findViewById(R.id.etAge)
        rgGender = findViewById(R.id.rgGender)
        rbMale = findViewById(R.id.rbMale)
        rbFemale = findViewById(R.id.rbFemale)
        btnSaveBodyInfo = findViewById(R.id.btnSaveBodyInfo)
        headerMobile = findViewById(R.id.headerMobile)

        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        userMbrNum = sharedPref.getInt("mbrNum", -1)

        loadBodyInfo()

        btnSaveBodyInfo.setOnClickListener {
            saveBodyInfo()
        }
    }

    override fun onResume() {
        super.onResume()
        if (::headerMobile.isInitialized) {
            HeaderUtils.bindHeader(this, headerMobile)
        }
    }

    private fun loadBodyInfo() {
        lifecycleScope.launch {
            try {
                val response = NetworkClient.apiService.getBodyInfo(userMbrNum)
                if (response.isSuccessful && response.body()?.success == true) {
                    val bodyData = response.body()?.data
                    if (bodyData != null) {
                        etHeight.setText(bodyData.BIFheight.toString())
                        etWeight.setText(bodyData.BIFweight.toString())
                        etAge.setText(bodyData.BIFage.toString())

                        if (bodyData.BIFgender == "M") rbMale.isChecked = true
                        else if (bodyData.BIFgender == "F") rbFemale.isChecked = true

                        btnSaveBodyInfo.text = "수정하기"
                    } else {
                        btnSaveBodyInfo.text = "저장하기"
                    }
                }
            } catch (e: Exception) {
                Log.e("BodyInfoActivity", "신체정보 로드 에러: ${e.message}")
            }
        }
    }

    private fun saveBodyInfo() {
        val heightStr = etHeight.text.toString().trim()
        val weightStr = etWeight.text.toString().trim()
        val ageStr = etAge.text.toString().trim()

        if (heightStr.isEmpty() || weightStr.isEmpty() || ageStr.isEmpty() || rgGender.checkedRadioButtonId == -1) {
            Toast.makeText(this, "모든 항목을 입력해주세요.", Toast.LENGTH_SHORT).show()
            return
        }

        val height = heightStr.toDoubleOrNull() ?: 0.0
        val weight = weightStr.toDoubleOrNull() ?: 0.0
        val age = ageStr.toIntOrNull() ?: 0
        val gender = if (rbMale.isChecked) "M" else "F"

        val bodyInfoData = BodyInfoData(
            BIFnum = null,
            MBRnum = userMbrNum,
            BIFheight = height,
            BIFweight = weight,
            BIFage = age,
            BIFgender = gender,
            BIFupdatedAt = null
        )

        lifecycleScope.launch {
            try {
                // 서버의 통합 저장/수정 API(/api/bodyinfo/save) 호출
                val response = NetworkClient.apiService.saveBodyInfo(bodyInfoData)

                if (response.isSuccessful && response.body()?.success == true) {
                    Toast.makeText(this@BodyInfoActivity, "신체 정보가 반영되었습니다.", Toast.LENGTH_SHORT).show()
                    finish()
                } else {
                    val errorMsg = response.body()?.message ?: "서버 에러 코드: ${response.code()}"
                    Log.e("BodyInfoActivity", "저장 실패 메시지: $errorMsg")
                    Toast.makeText(this@BodyInfoActivity, "저장에 실패했습니다: $errorMsg", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                Log.e("BodyInfoActivity", "저장 예외 발생: ${e.message}")
                Toast.makeText(this@BodyInfoActivity, "오류 발생: ${e.message}", Toast.LENGTH_SHORT).show()
            }
        }
    }
}