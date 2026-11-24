package com.example.grunitystep.Data.Remote

import com.example.grunitystep.AppConfig
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object NetworkClient {
    private val okHttpClient = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .build()

    // 3. Retrofit 객체 초기화
    private val retrofit by lazy {
        Retrofit.Builder()
            .baseUrl(AppConfig.API_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
    }

    // 4. 실제로 사용할 API 서비스 객체
    val apiService: ApiService by lazy {
        retrofit.create(ApiService::class.java)
    }
}