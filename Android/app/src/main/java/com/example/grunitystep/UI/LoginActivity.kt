package com.example.grunitystep.UI

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.grunitystep.Data.Remote.NetworkClient
import com.example.grunitystep.R
import kotlinx.coroutines.launch
import com.example.grunitystep.Data.Remote.LoginRequest

class LoginActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_login)

        val etId = findViewById<EditText>(R.id.etId)
        val etPassword = findViewById<EditText>(R.id.etPassword)
        val btnLogin = findViewById<Button>(R.id.btnLogin)

        // 1. 자동 로그인 체크
        checkAutoLogin()

        btnLogin.setOnClickListener {
            val id = etId.text.toString().trim()
            val pw = etPassword.text.toString().trim()

            if (id.isEmpty() || pw.isEmpty()) {
                Toast.makeText(this, "아이디와 비밀번호를 모두 입력해주세요.", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            // 2. 서버 연동 로그인 시도
            performLogin(id, pw)
        }
    }

    private fun performLogin(id: String, pw: String) {
        val apiService = NetworkClient.apiService
        val loginRequest = LoginRequest(id = id, pw = pw)

        lifecycleScope.launch {
            try {
                val response = apiService.login(loginRequest)

                if (response.isSuccessful) {
                    val loginResponse = response.body()

                    if (loginResponse != null && loginResponse.success) {
                        val user = loginResponse.user

                        val mbrNum = user?.mbrNum ?: -1
                        val mbrName = user?.mbrName ?: ""
                        val mbrId = user?.mbrId ?: ""

                        if (mbrNum != -1) {

                            saveUserSession(
                                mbrNum,
                                mbrName,
                                mbrId
                            )
                            Toast.makeText(this@LoginActivity, "로그인 성공!", Toast.LENGTH_SHORT).show()

                            val intent = Intent(this@LoginActivity, MainActivity::class.java)
                            startActivity(intent)
                            finish()
                        } else {
                            Toast.makeText(this@LoginActivity, "사용자 정보를 가져올 수 없습니다.", Toast.LENGTH_SHORT).show()
                        }
                    } else {
                        val msg = loginResponse?.message ?: "아이디 또는 비밀번호를 확인해주세요."
                        Toast.makeText(this@LoginActivity, msg, Toast.LENGTH_SHORT).show()
                    }
                } else {
                    Toast.makeText(this@LoginActivity, "아이디 또는 비밀번호가 틀립니다.", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                Toast.makeText(this@LoginActivity, "서버 연결에 실패했습니다: ${e.message}", Toast.LENGTH_LONG).show()
            }
        }
    }

    /*private fun saveUserSession(mbrNum: Int) {
        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        sharedPref.edit().putInt("mbrNum", mbrNum).apply()
    }*/
    private fun saveUserSession(
        mbrNum: Int,
        mbrName: String,
        mbrId: String
    ) {
        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)

        sharedPref.edit()
            .putInt("mbrNum", mbrNum)
            .putString("mbrName", mbrName)
            .putString("mbrId", mbrId)
            .apply()
    }

    private fun checkAutoLogin() {
        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        val savedMbrNum = sharedPref.getInt("mbrNum", -1)

        if (savedMbrNum != -1) {
            startActivity(Intent(this, MainActivity::class.java))
            finish()
        }
    }
}