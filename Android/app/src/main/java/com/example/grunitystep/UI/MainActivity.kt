package com.example.grunitystep.UI

import android.annotation.SuppressLint
import android.content.Intent
import android.net.http.SslError
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import com.example.grunitystep.AppConfig
import com.example.grunitystep.R
import android.webkit.WebChromeClient
import android.webkit.JavascriptInterface
import android.webkit.SslErrorHandler
import android.widget.Toast
import android.os.Build
import androidx.activity.OnBackPressedCallback
import com.example.grunitystep.Service.StepCounterService
import com.example.grunitystep.UI.components.HeaderMobile
import com.example.grunitystep.UI.components.NavigationBarMobile
import com.example.grunitystep.UI.utils.HeaderUtils

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var headerMobile: HeaderMobile
    private lateinit var navigationBarMobile: NavigationBarMobile

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        headerMobile = findViewById(R.id.headerMobile)
        navigationBarMobile = findViewById(R.id.navigationBarMobile)

        setupMobileNavigation()
        setupWebView()

        startStepService()

        // 최신 방식의 뒤로 가기 처리 (웹뷰 히스토리가 있으면 뒤로 가고, 없으면 기본 동작 수행)
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    // 더 이상 뒤로 갈 곳이 없으면 앱을 종료하거나 이전 액티비티로 이동
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    private fun setupMobileNavigation() {

        navigationBarMobile.onNavigationClick = { destination ->

            when (destination) {

                NavigationBarMobile.NAV_HOME -> {
                    webView.loadUrl(
                        AppConfig.WEB_URL
                    )
                }

                NavigationBarMobile.NAV_RECYCLE -> {
                    webView.loadUrl(
                        "${AppConfig.WEB_URL}recycle"
                    )
                }

                NavigationBarMobile.NAV_REUSE -> {
                    webView.loadUrl(
                        "${AppConfig.WEB_URL}reuse"
                    )
                }

                NavigationBarMobile.NAV_STEP -> {
                    startActivity(
                        Intent(
                            this@MainActivity,
                            StepActivity::class.java
                        )
                    )
                }

                NavigationBarMobile.NAV_MYPAGE -> {

                    val sharedPref =
                        getSharedPreferences("user_prefs", MODE_PRIVATE)

                    val mbrId =
                        sharedPref.getString("mbrId", "") ?: ""

                    if (mbrId.isEmpty()) {

                        Toast.makeText(
                            this@MainActivity,
                            "로그인 후 이용 가능한 서비스입니다.",
                            Toast.LENGTH_SHORT
                        ).show()

                        webView.loadUrl(
                            "${AppConfig.WEB_URL}login"
                        )

                    } else {

                        webView.loadUrl(
                            "${AppConfig.WEB_URL}mypage"
                        )
                    }
                }
            }
        }
    }

    private fun startStepService() {
        val serviceIntent =
            Intent(this, StepCounterService::class.java)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent)
        } else {
            startService(serviceIntent)
        }
    }

    override fun onResume() {
        super.onResume()

        HeaderUtils.bindHeader(
            this,
            webView,
            headerMobile
        )
    }

    private fun performLogout() {
        HeaderUtils.performCommonLogout(
            this,
            webView
        ) {
            HeaderUtils.bindHeader(
                this,
                webView,
                headerMobile
            )
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {

        webView.settings.apply {

            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            javaScriptCanOpenWindowsAutomatically = true
            mixedContentMode =
                WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            allowFileAccess = true
            allowContentAccess = true
            cacheMode = WebSettings.LOAD_DEFAULT

            val defaultUserAgent = userAgentString
            userAgentString =
                "$defaultUserAgent com.example.grunitystep"
        }

        webView.webViewClient = object : WebViewClient() {

            override fun onReceivedSslError(
                view: WebView?,
                handler: SslErrorHandler?,
                error: SslError?
            ) {
                handler?.proceed()
            }

            override fun onPageFinished(
                view: WebView?,
                url: String?
            ) {
                super.onPageFinished(view, url)

                val sharedPref =
                    getSharedPreferences(
                        "user_prefs",
                        MODE_PRIVATE
                    )

                val mbrId =
                    sharedPref.getString("mbrId", "") ?: ""

                val mbrName =
                    sharedPref.getString("mbrName", "") ?: ""

                val mbrNum =
                    sharedPref.getInt("mbrNum", -1)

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

                } else {

                    webView.evaluateJavascript(
                        """
                        localStorage.removeItem('userId');
                        localStorage.removeItem('mbrid');
                        localStorage.removeItem('mbrName');
                        localStorage.removeItem('mbrNum');
                        localStorage.clear();
                        sessionStorage.clear();
                        """.trimIndent(),
                        null
                    )
                }

                HeaderUtils.bindHeader(
                    this@MainActivity,
                    webView,
                    headerMobile
                )
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {

                val url =
                    request?.url.toString()

                if (url.startsWith("grunity://step")) {

                    startActivity(
                        Intent(
                            this@MainActivity,
                            StepActivity::class.java
                        )
                    )

                    return true
                }

                return false
            }
        }

        webView.addJavascriptInterface(
            WebAppBridge(),
            "Android"
        )

        webView.webChromeClient =
            WebChromeClient()

        val targetUrl =
            AppConfig.WEB_URL

        val extraHeaders =
            mapOf(
                "Referer" to
                        AppConfig.WEB_URL
            )

        webView.loadUrl(
            targetUrl,
            extraHeaders
        )
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)

        setIntent(intent)

        val targetPath =
            intent?.getStringExtra("targetPath")

        if (!targetPath.isNullOrEmpty()) {

            webView.loadUrl(
                "${AppConfig.WEB_URL}$targetPath".replace("//", "/").replace("http:/", "http://")
            )
        }
    }

    inner class WebAppBridge {

        @JavascriptInterface
        fun saveLogin(
            id: String,
            name: String,
            num: Int
        ) {

            val sharedPref =
                getSharedPreferences(
                    "user_prefs",
                    MODE_PRIVATE
                )

            sharedPref.edit()
                .putString("mbrId", id)
                .putString("mbrName", name)
                .putInt("mbrNum", num)
                .apply()

            startStepService()

            runOnUiThread {

                HeaderUtils.bindHeader(
                    this@MainActivity,
                    webView,
                    headerMobile
                )
            }
        }

        @JavascriptInterface
        fun logout() {

            runOnUiThread {

                HeaderUtils.performCommonLogout(
                    this@MainActivity,
                    webView
                ) {

                    HeaderUtils.bindHeader(
                        this@MainActivity,
                        webView,
                        headerMobile
                    )
                }
            }
        }
    }
}