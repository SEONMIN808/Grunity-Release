package com.example.grunitystep.UI.utils

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.webkit.CookieManager
import android.webkit.WebView
import android.widget.Toast
import androidx.work.WorkManager
import com.example.grunitystep.AppConfig
import com.example.grunitystep.Service.StepCounterService
import com.example.grunitystep.UI.MainActivity
import com.example.grunitystep.UI.WebContainerActivity
import com.example.grunitystep.UI.components.HeaderMobile

object HeaderUtils {

    fun bindHeader(
        activity: Activity,
        webView: WebView,
        headerMobile: HeaderMobile,
        onStateChanged: () -> Unit = {}
    ) {
        val sharedPref = activity.getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        val userId = sharedPref.getString("mbrId", null) ?: sharedPref.getString("userId", null)
        val isLoggedIn = !userId.isNullOrEmpty()

        headerMobile.bindHeaderState(
            isLoggedIn = isLoggedIn,
            onLogoClick = {
                webView.evaluateJavascript(
                    """
            window.history.pushState({}, '', '/');
            window.dispatchEvent(new PopStateEvent('popstate'));
            """.trimIndent(),
                    null
                )
            },
            onLoginClick = {
                openLoginPage(activity)
            },
            onLogoutClick = {
                performCommonLogout(activity, webView, onStateChanged)
            },
            onSettingClick = {
                webView.evaluateJavascript("window.history.pushState({}, '', '/mypage?activeMenu=설정'); window.dispatchEvent(new PopStateEvent('popstate'));", null)
            },
            onNotificationClick = {
                webView.evaluateJavascript("window.history.pushState({}, '', '/notifications'); window.dispatchEvent(new PopStateEvent('popstate'));", null)
            }
        )
    }

    fun bindHeader(
        activity: Activity,
        headerMobile: HeaderMobile
    ) {
        val sharedPref = activity.getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        val userId = sharedPref.getString("mbrId", null) ?: sharedPref.getString("userId", null)
        val isLoggedIn = !userId.isNullOrEmpty()

        headerMobile.bindHeaderState(
            isLoggedIn = isLoggedIn,

            onLogoClick = {
                val intent = Intent(activity, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or
                            Intent.FLAG_ACTIVITY_SINGLE_TOP
                }
                activity.startActivity(intent)
            },

            onLoginClick = {
                openLoginPage(activity)
            },
            onLogoutClick = {
                sharedPref.edit().clear().apply()

                //  로그아웃 시 포그라운드 서비스 및 백그라운드 워커 중지
                val serviceIntent = Intent(activity, StepCounterService::class.java)
                activity.stopService(serviceIntent)
                WorkManager.getInstance(activity).cancelAllWork()

                val cookieManager = CookieManager.getInstance()
                cookieManager.removeAllCookies(null)
                cookieManager.flush()

                Toast.makeText(activity, "로그아웃 되었습니다.", Toast.LENGTH_SHORT).show()

                // 로그아웃 시 현재 페이지에 남지 않고 MainActivity로 이동하며 백스택 초기화
                val intent = Intent(activity, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
                }
                activity.startActivity(intent)
                activity.finish()
            },
            onSettingClick = {
                openWebPage(activity, "/mypage?activeMenu=설정")
            },
            onNotificationClick = {
                // 알림 페이지로 바로 이동
                openWebPage(activity, "/notifications")
            }
        )
    }

    private fun openMainActivity(activity: Activity) {
        val intent = Intent(activity, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or
                    Intent.FLAG_ACTIVITY_SINGLE_TOP
        }

        activity.startActivity(intent)
    }

    private fun openLoginPage(activity: Activity) {
        val intent = Intent(activity, WebContainerActivity::class.java).apply {
            putExtra("load_url", "${AppConfig.WEB_URL}login")
            putExtra("is_login_page", true)
        }
        activity.startActivity(intent)
    }

    private fun openWebPage(activity: Activity, routePath: String) {
        val intent = Intent(activity, WebContainerActivity::class.java).apply {
            putExtra("load_url", "${AppConfig.WEB_URL}$routePath".replace("//", "/").replace("http:/", "http://"))
        }
        activity.startActivity(intent)
    }

    fun performCommonLogout(activity: Activity, webView: WebView, onFinished: () -> Unit) {
        val sharedPref = activity.getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        sharedPref.edit().clear().apply()

        // 1. 실행 중이던 만보기 포그라운드 서비스 중지
        val serviceIntent = Intent(activity, StepCounterService::class.java)
        activity.stopService(serviceIntent)

        // 2. 예약되어 있던 WorkManager 작업 취소
        WorkManager.getInstance(activity).cancelAllWork()

        CookieManager.getInstance().removeAllCookies(null)
        CookieManager.getInstance().flush()

        activity.runOnUiThread {
            webView.evaluateJavascript(
                """
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = '${AppConfig.WEB_URL}';
                """.trimIndent(),
                null
            )
        }

        Toast.makeText(activity, "로그아웃 되었습니다.", Toast.LENGTH_SHORT).show()
        onFinished()
    }
}