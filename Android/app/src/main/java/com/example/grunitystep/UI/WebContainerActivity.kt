package com.example.grunitystep.UI

import android.annotation.SuppressLint
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import com.example.grunitystep.AppConfig
import com.example.grunitystep.R
import com.example.grunitystep.Service.StepCounterService
import com.example.grunitystep.UI.components.HeaderMobile
import com.example.grunitystep.UI.utils.HeaderUtils

class WebContainerActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var headerMobile: HeaderMobile

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_web_container)

        webView = findViewById(R.id.webViewContainer)
        headerMobile = findViewById(R.id.headerMobile)

        setupWebView()

        val targetUrl = intent.getStringExtra("load_url") ?: AppConfig.WEB_URL
        val isLoginPage = intent.getBooleanExtra("is_login_page", false)

        if (isLoginPage || targetUrl.contains("/login")) {
            headerMobile.visibility = View.GONE
        } else {
            headerMobile.visibility = View.VISIBLE
            HeaderUtils.bindHeader(this, webView, headerMobile)
        }

        webView.loadUrl(targetUrl)
    }

    override fun onResume() {
        super.onResume()
        HeaderUtils.bindHeader(this, webView, headerMobile)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            javaScriptCanOpenWindowsAutomatically = true
            mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            allowFileAccess = true
            allowContentAccess = true
            userAgentString = userAgentString + " com.example.grunitystep"
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url.toString()

                if (url.startsWith("grunity://")) {
                    if (url.contains("step")) {
                        val intent = Intent(this@WebContainerActivity, StepActivity::class.java)
                        startActivity(intent)
                    }
                    return true
                }

                if (url.contains("/login")) {
                    headerMobile.visibility = View.GONE
                } else {
                    headerMobile.visibility = View.VISIBLE
                    HeaderUtils.bindHeader(this@WebContainerActivity, webView, headerMobile)
                }

                return false
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)

                val sharedPref = getSharedPreferences("user_prefs", MODE_PRIVATE)
                val mbrId = sharedPref.getString("mbrId", "") ?: ""
                val mbrName = sharedPref.getString("mbrName", "") ?: ""
                val mbrNum = sharedPref.getInt("mbrNum", -1)

                if (mbrId.isNotEmpty()) {
                    webView.evaluateJavascript(
                        """
                        localStorage.setItem('userId', '$mbrId');
                        localStorage.setItem('mbrid', '$mbrId');
                        localStorage.setItem('mbrName', '$mbrName');
                        localStorage.setItem('mbrNum', '$mbrNum');
                        """.trimIndent(),
                        null
                    )
                }

                view?.evaluateJavascript("window.location.href;") { currentHref ->
                    val cleanUrl = currentHref?.replace("\"", "") ?: ""
                    if (cleanUrl.contains("/login")) {
                        headerMobile.visibility = View.GONE
                    } else {
                        headerMobile.visibility = View.VISIBLE
                        HeaderUtils.bindHeader(this@WebContainerActivity, webView, headerMobile)
                    }
                }
            }
        }

        webView.addJavascriptInterface(WebAppBridge(), "Android")
        webView.webChromeClient = WebChromeClient()
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    inner class WebAppBridge {

        @JavascriptInterface
        fun saveLogin(id: String, name: String, num: Int) {
            val sharedPref = getSharedPreferences("user_prefs", MODE_PRIVATE)

            // 1. 이전 계정의 잔여 데이터가 남지 않도록 초기화 후 새 정보 저장
            sharedPref.edit().clear().apply()

            sharedPref.edit()
                .putString("mbrId", id)
                .putString("mbrName", name)
                .putInt("mbrNum", num)
                .apply()

            // 2. 계정 전환 시 기존 백그라운드 걸음수 서비스를 완전히 멈추고 새 계정 번호로 재시작
            val serviceIntent = Intent(this@WebContainerActivity, StepCounterService::class.java)
            stopService(serviceIntent)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(serviceIntent)
            } else {
                startService(serviceIntent)
            }

            runOnUiThread {
                HeaderUtils.bindHeader(this@WebContainerActivity, webView, headerMobile)
                webView.loadUrl(AppConfig.WEB_URL)
            }
        }

        @JavascriptInterface
        fun logout() {
            //  로그아웃 시 SharedPreferences에 저장된 사용자 정보도 완전히 초기화
            val sharedPref = getSharedPreferences("user_prefs", MODE_PRIVATE)
            sharedPref.edit().clear().apply()

            // 3. 로그아웃 시 백그라운드 걸음수 서비스 강제 종료
            val serviceIntent = Intent(this@WebContainerActivity, StepCounterService::class.java)
            stopService(serviceIntent)

            runOnUiThread {
                HeaderUtils.performCommonLogout(this@WebContainerActivity, webView) {
                    webView.evaluateJavascript("localStorage.clear(); sessionStorage.clear();", null)
                    HeaderUtils.bindHeader(this@WebContainerActivity, webView, headerMobile)
                }
            }
        }
    }
}