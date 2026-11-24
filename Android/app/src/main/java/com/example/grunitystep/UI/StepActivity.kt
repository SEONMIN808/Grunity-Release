package com.example.grunitystep.UI

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.widget.ImageView
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.GridLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.example.grunitystep.UI.components.HeaderMobile
import com.example.grunitystep.Data.Remote.NetworkClient
import com.example.grunitystep.Data.StepRepository
import com.example.grunitystep.Data.Remote.StepStatData
import com.example.grunitystep.Data.Local.AppDatabase
import com.example.grunitystep.R
import com.example.grunitystep.UI.components.CalendarAdapter
import com.example.grunitystep.UI.components.CalendarDay
import com.example.grunitystep.UI.components.CustomMarkerView
import com.example.grunitystep.UI.utils.HeaderUtils
import com.github.mikephil.charting.charts.LineChart
import com.github.mikephil.charting.components.XAxis
import com.github.mikephil.charting.data.Entry
import com.github.mikephil.charting.data.LineData
import com.github.mikephil.charting.data.LineDataSet
import com.github.mikephil.charting.formatter.ValueFormatter
import kotlinx.coroutines.*
import java.text.DecimalFormat
import java.text.SimpleDateFormat
import java.util.*
import com.example.grunitystep.UI.components.NavigationBarMobile

class StepActivity : AppCompatActivity() {

    private lateinit var viewModel: MainViewModel
    private lateinit var repository: StepRepository
    private lateinit var db: AppDatabase
    private val mainScope = CoroutineScope(Dispatchers.Main + Job())
    private var updateJob: Job? = null

    private lateinit var headerMobile: HeaderMobile

    private lateinit var navigationBar: NavigationBarMobile
    private lateinit var txtTodaySummary: TextView
    private lateinit var txtStepCount: TextView
    private lateinit var txtCalories: TextView
    private lateinit var txtDistance: TextView
    private lateinit var progressStep: ProgressBar
    private lateinit var txtBodyInfoSetting: TextView
    private lateinit var txtGoalSetting: TextView

    private lateinit var txtWeeklyDesc: TextView
    private lateinit var txtMonthlyDesc: TextView

    private lateinit var lineChartWeekly: LineChart
    private lateinit var rvMonthlyCalendar: RecyclerView
    private var currentStepGoal: Int = 0

    private lateinit var icon1: ImageView
    private lateinit var icon2: ImageView
    private lateinit var icon3: ImageView
    private lateinit var icon4: ImageView
    private lateinit var icon5: ImageView

    private lateinit var txtGoalSteps: TextView
    private lateinit var txtGoalPercent: TextView
    private lateinit var txtExpectedPoint: TextView

    private var userMbrNum: Int = -1

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 1. onCreate 진입 시점에 로그인 정보(mbrNum) 먼저 엄격하게 체크
        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        userMbrNum = sharedPref.getInt("mbrNum", -1)

        if (userMbrNum == -1) {
            Toast.makeText(this, "로그인 정보가 없습니다. 로그인해 주세요.", Toast.LENGTH_SHORT).show()
            val intent = Intent(this, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            }
            startActivity(intent)
            finish()
            return
        }

        setContentView(R.layout.activity_step)

        // 2. 로그인된 계정의 고유 회원번호(mbrNum)를 전달하여 계정별 Room DB 초기화
        db = AppDatabase.getDatabase(this, userMbrNum)

        initViews()
        setupMobileNavigation()
        setupViewModel()
        setupObservers()

        setupBodyInfoClick()
        setupGoalClick()

        loadAllStepData()
    }

    private fun initViews() {
        headerMobile = findViewById(R.id.headerMobile)
        navigationBar = findViewById(R.id.navigationBar)
        txtTodaySummary = findViewById(R.id.txtTodaySummary)
        txtStepCount = findViewById(R.id.txtStepCount)
        txtCalories = findViewById(R.id.txtCalories)
        txtDistance = findViewById(R.id.txtDistance)
        progressStep = findViewById(R.id.progressStep)
        txtBodyInfoSetting = findViewById(R.id.txtBodyInfoSetting)
        txtGoalSetting = findViewById(R.id.txtGoalSetting)

        txtWeeklyDesc = findViewById(R.id.txtWeeklyDesc)
        txtMonthlyDesc = findViewById(R.id.txtMonthlyDesc)

        lineChartWeekly = findViewById(R.id.lineChartWeekly)
        rvMonthlyCalendar = findViewById(R.id.rvMonthlyCalendar)

        icon1 = findViewById(R.id.icon1)
        icon2 = findViewById(R.id.icon2)
        icon3 = findViewById(R.id.icon3)
        icon4 = findViewById(R.id.icon4)
        icon5 = findViewById(R.id.icon5)

        txtGoalSteps = findViewById(R.id.txtGoalSteps)
        txtGoalPercent = findViewById(R.id.txtGoalPercent)
        txtExpectedPoint = findViewById(R.id.txtExpectedPoint)
    }

    private fun setupViewModel() {
        repository = StepRepository(NetworkClient.apiService)
        viewModel = MainViewModel(repository)
    }

    private fun setupObservers() {
        val decFormat = DecimalFormat("#,###")

        viewModel.stepData.observe(this) { data ->
            if (data != null) {
            }
        }

        // 서버 데이터 + 로컬 DB의 오늘 실시간 걸음 수를 합쳐서 차트에 반영
        viewModel.weeklyStatData.observe(this) { weeklyList ->
            lifecycleScope.launch(Dispatchers.IO) {
                val todayDate = getTodayDate()
                val todayEntity = db.stepDao().getStepByDate(todayDate)
                val realTodaySteps = todayEntity?.todaySteps ?: 0

                withContext(Dispatchers.Main) {
                    val entries = ArrayList<Entry>()
                    val daysOfWeek = listOf("월", "화", "수", "목", "금", "토", "일")
                    val inputFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                    val calendar = Calendar.getInstance()
                    val weeklyStepsMap = IntArray(7) { 0 }

                    if (!weeklyList.isNullOrEmpty()) {
                        weeklyList.forEach { data ->
                            try {
                                val date = inputFormat.parse(data.SSTstartDate ?: "")
                                if (date != null) {
                                    calendar.time = date
                                    val dayOfWeek = calendar.get(Calendar.DAY_OF_WEEK)
                                    val targetIndex = if (dayOfWeek == Calendar.SUNDAY) 6 else dayOfWeek - 2
                                    if (targetIndex in 0..6) {
                                        weeklyStepsMap[targetIndex] = data.SSTtotalSteps
                                    }
                                }
                            } catch (e: Exception) {
                                e.printStackTrace()
                            }
                        }
                    }

                    // 오늘 요약에 해당하는 위치에 로컬 DB의 실시간 걸음 수(realTodaySteps) 강제 반영
                    val todayCalendar = Calendar.getInstance()
                    val todayDayOfWeek = todayCalendar.get(Calendar.DAY_OF_WEEK)
                    val todayIndex = if (todayDayOfWeek == Calendar.SUNDAY) 6 else todayDayOfWeek - 2
                    if (todayIndex in 0..6) {
                        weeklyStepsMap[todayIndex] = realTodaySteps
                    }

                    val totalSteps = weeklyStepsMap.sum()
                    if (totalSteps > 0 || !weeklyList.isNullOrEmpty()) {
                        txtWeeklyDesc.text = "이번 주 총 ${decFormat.format(totalSteps)} 걸음 걸었습니다."
                        drawWeeklyLineChartWithMap(weeklyStepsMap, daysOfWeek)
                    } else {
                        txtWeeklyDesc.text = "이번 주 걸음 기록이 없습니다."
                        lineChartWeekly.clear()
                    }
                }
            }
        }

        // 목표 미설정(0 이하) 시 안내 문구 처리 및 월간 통계 반영
        viewModel.monthlyStatData.observe(this) { monthlyList ->
            if (!monthlyList.isNullOrEmpty()) {
                if (currentStepGoal <= 0) {
                    txtMonthlyDesc.text = "목표 걸음 수를 설정해주세요."
                } else {
                    val stampedDaysCount = monthlyList.count { it.SSTtotalSteps >= currentStepGoal }
                    val calendar = Calendar.getInstance()
                    val totalDaysInMonth = calendar.getActualMaximum(Calendar.DAY_OF_MONTH)
                    val achievementRate = (stampedDaysCount.toFloat() / totalDaysInMonth.toFloat() * 100).toInt()

                    txtMonthlyDesc.text = "이번달 ${achievementRate}% 달성 중"
                }
                generateCalendarGrid(monthlyList)
            } else {
                txtMonthlyDesc.text = "이번 달 통계 데이터가 없습니다."
            }
        }
    }

    override fun onResume() {
        super.onResume()

        loadGoalDataFromServer()
        syncTodayStepsToServer()

        startUiUpdates()
        HeaderUtils.bindHeader(this, headerMobile)
    }

    override fun onPause() {
        super.onPause()
        updateJob?.cancel()
    }

    // 서버에서 최신 목표 걸음수만 다시 불러와 갱신하는 함수
    private fun loadGoalDataFromServer() {
        if (userMbrNum == -1) return

        lifecycleScope.launch {
            try {
                val response = NetworkClient.apiService.getGoal(userMbrNum)
                if (response.isSuccessful && response.body()?.success == true) {
                    val goalData = response.body()?.data
                    currentStepGoal = goalData?.GOAstepGoal ?: 0
                } else {
                    currentStepGoal = 0
                }
            } catch (e: Exception) {
                e.printStackTrace()
                currentStepGoal = 0
            }

            withContext(Dispatchers.Main) {
                // "없음" 대신 "0"으로 출력되도록 수정
                txtGoalSteps.text = if (currentStepGoal > 0) currentStepGoal.toString() else "0"
                viewModel.loadMonthlySteps(userMbrNum)
            }
        }
    }

    // 오늘 실시간 걸음 수를 서버로 푸시하여 통계 동기화
    private fun syncTodayStepsToServer() {
        if (userMbrNum == -1) return
        lifecycleScope.launch(Dispatchers.IO) {
            try {
                val todayDate = getTodayDate()
                val stepEntity = db.stepDao().getStepByDate(todayDate)
                if (stepEntity != null) {
                    val currentSteps = stepEntity.todaySteps
                    val response = NetworkClient.apiService.updateSteps(
                        com.example.grunitystep.Data.Remote.StepUpdateRequest(
                            mbrNum = userMbrNum,
                            steps = currentSteps,
                            distance = currentSteps * 0.0007,
                            calories = currentSteps * 0.04
                        )
                    )
                    if (response.isSuccessful) {
                        withContext(Dispatchers.Main) {
                            viewModel.loadWeeklySteps(userMbrNum)
                            viewModel.loadMonthlySteps(userMbrNum)
                        }
                    }
                }
            } catch (e: Exception) {
                Log.e("StepActivity", "실시간 걸음 수 서버 동기화 에러: ${e.message}")
            }
        }
    }

    private fun startUiUpdates() {
        updateJob?.cancel()
        updateJob = mainScope.launch {
            while (isActive) {
                val todayDate = getTodayDate()
                val stepEntity = withContext(Dispatchers.IO) {
                    db.stepDao().getStepByDate(todayDate)
                }

                stepEntity?.let {
                    val steps = it.todaySteps
                    val decFormat = DecimalFormat("#,###")

                    txtStepCount.text = decFormat.format(steps)
                    txtCalories.text = String.format(Locale.getDefault(), "%.1fKcal", steps * 0.04)
                    txtDistance.text = String.format(Locale.getDefault(), "%.2fkm", steps * 0.0007)

                    val targetGoal = currentStepGoal
                    val progress = if (targetGoal > 0) {
                        ((steps.toFloat() / targetGoal) * 100).toInt().coerceAtMost(100)
                    } else {
                        0
                    }

                    progressStep.progress = progress
                    txtGoalPercent.text = "일일 목표 ${progress}% 달성 !"
                    txtExpectedPoint.text = "적립 예상 포인트 ${calculateExpectedPoint(steps, targetGoal)}P"
                    updateCarbonIcons(steps, targetGoal)
                }
                delay(1000)
            }
        }
    }

    private fun drawWeeklyLineChartWithMap(weeklyStepsMap: IntArray, daysOfWeek: List<String>) {
        lineChartWeekly.clear()
        val entries = ArrayList<Entry>()

        for (i in 0..6) {
            entries.add(Entry(i.toFloat(), weeklyStepsMap[i].toFloat()))
        }

        val lineDataSet = LineDataSet(entries, "주간 걸음수")
        lineDataSet.setDrawValues(false)
        lineDataSet.color = Color.parseColor("#4DD0E1")
        lineDataSet.setCircleColor(Color.parseColor("#00ACC1"))
        lineDataSet.circleRadius = 5f
        lineDataSet.lineWidth = 2.5f
        lineDataSet.setDrawCircleHole(true)
        lineDataSet.circleHoleColor = Color.WHITE

        lineDataSet.valueTextSize = 10f
        lineDataSet.valueTextColor = Color.parseColor("#00ACC1")

        lineDataSet.valueFormatter = object : ValueFormatter() {
            override fun getFormattedValue(value: Float): String {
                return if (value == 0f) "" else value.toInt().toString()
            }
        }

        val lineData = LineData(lineDataSet)
        lineChartWeekly.data = lineData
        styleChartCommon(lineChartWeekly)

        val maxSteps = weeklyStepsMap.maxOrNull() ?: 10000
        lineChartWeekly.axisLeft.axisMaximum = (maxSteps * 1.2f).coerceAtLeast(1000f)

        val xAxis = lineChartWeekly.xAxis
        xAxis.valueFormatter = object : ValueFormatter() {
            override fun getFormattedValue(value: Float): String {
                val idx = value.toInt()
                return if (idx in daysOfWeek.indices) daysOfWeek[idx] else ""
            }
        }

        lineChartWeekly.notifyDataSetChanged()
        lineChartWeekly.animateX(800)
        lineChartWeekly.invalidate()
        lineChartWeekly.setOnChartValueSelectedListener(object : com.github.mikephil.charting.listener.OnChartValueSelectedListener {
            override fun onValueSelected(e: Entry?, h: com.github.mikephil.charting.highlight.Highlight?) {
                if (e != null) {
                    val day = daysOfWeek[e.x.toInt()]
                    txtWeeklyDesc.text = "$day 요일: ${e.y.toInt()} 걸음"
                }
            }
            override fun onNothingSelected() {
                val totalSteps = weeklyStepsMap.sum()
                txtWeeklyDesc.text = "이번 주 총 ${DecimalFormat("#,###").format(totalSteps)} 걸음 걸었습니다."
            }
        })
    }

    private fun setupMobileNavigation() {

        navigationBar.onNavigationClick = { destination ->

            when (destination) {

                NavigationBarMobile.NAV_HOME -> {
                    openMainPage("/")
                }

                NavigationBarMobile.NAV_RECYCLE -> {
                    openMainPage("/recycle")
                }

                NavigationBarMobile.NAV_REUSE -> {
                    openMainPage("/reuse")
                }

                NavigationBarMobile.NAV_STEP -> {
                    // 현재 이미 만보기 화면이므로 아무 작업도 하지 않는다.
                }

                NavigationBarMobile.NAV_MYPAGE -> {

                    val sharedPref =
                        getSharedPreferences("user_prefs", Context.MODE_PRIVATE)

                    val mbrId =
                        sharedPref.getString("mbrId", "") ?: ""

                    if (mbrId.isEmpty()) {

                        Toast.makeText(
                            this@StepActivity,
                            "로그인 후 이용 가능한 서비스입니다.",
                            Toast.LENGTH_SHORT
                        ).show()

                        openMainPage("/login")

                    } else {

                        openMainPage("/mypage")
                    }
                }
            }
        }
    }
    private fun openMainPage(path: String) {

        val intent = Intent(
            this@StepActivity,
            MainActivity::class.java
        ).apply {
            putExtra("targetPath", path)

            flags =
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
        }

        startActivity(intent)
    }

    private fun generateCalendarGrid(serverDataList: List<StepStatData>) {
        val dayList = ArrayList<CalendarDay>()
        val cal = Calendar.getInstance()
        cal.set(Calendar.DAY_OF_MONTH, 1)

        val startDayOfWeek = cal.get(Calendar.DAY_OF_WEEK)
        val emptySlots = if (startDayOfWeek == Calendar.SUNDAY) 6 else startDayOfWeek - 2
        for (i in 0 until emptySlots) {
            dayList.add(CalendarDay("", isAchieved = false, isCurrentMonth = false))
        }

        val totalDaysInMonth = cal.getActualMaximum(Calendar.DAY_OF_MONTH)
        val dataMap = serverDataList.associateBy { it.SSTstartDate?.substring(8, 10)?.toInt() ?: -1 }
        val todayDay = Calendar.getInstance().get(Calendar.DAY_OF_MONTH)

        for (day in 1..totalDaysInMonth) {
            val dayData = dataMap[day]
            val isAchieved = dayData != null && currentStepGoal > 0 && dayData.SSTtotalSteps >= currentStepGoal && day <= todayDay

            dayList.add(CalendarDay(day.toString(), isAchieved = isAchieved, isCurrentMonth = true))
        }
        rvMonthlyCalendar.layoutManager = GridLayoutManager(this, 7)
        rvMonthlyCalendar.adapter = CalendarAdapter(dayList)
    }

    private fun styleChartCommon(chart: LineChart) {
        chart.description.isEnabled = false
        chart.legend.isEnabled = false
        chart.setTouchEnabled(true)
        chart.setScaleEnabled(false)
        chart.isHighlightPerTapEnabled = true

        chart.axisLeft.isEnabled = false
        chart.axisRight.isEnabled = false
        chart.setExtraOffsets(15f, 15f, 15f, 15f)

        val xAxis = chart.xAxis
        xAxis.position = XAxis.XAxisPosition.BOTTOM
        xAxis.setDrawGridLines(false)
        xAxis.setDrawAxisLine(true)
        xAxis.axisLineColor = Color.parseColor("#CCCCCC")

        val marker = CustomMarkerView(this, R.drawable.view_marker)
        marker.chartView = chart
        chart.marker = marker
    }

    private fun loadAllStepData() {
        val sharedPref = getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        val userName = sharedPref.getString("mbrName", "사용자") ?: "사용자"

        txtTodaySummary.text = "${userName} 님의 오늘 걸음 요약"

        if (userMbrNum == -1) {
            return
        }

        lifecycleScope.launch {
            try {
                val response = NetworkClient.apiService.getGoal(userMbrNum)
                if (response.isSuccessful && response.body()?.success == true) {
                    val goalData = response.body()?.data
                    currentStepGoal = goalData?.GOAstepGoal ?: 0
                } else {
                    currentStepGoal = 0
                }
            } catch (e: Exception) {
                e.printStackTrace()
                currentStepGoal = 0
            }

            // "없음" 대신 "0"으로 출력되도록 수정
            txtGoalSteps.text = if (currentStepGoal > 0) currentStepGoal.toString() else "0"

            viewModel.loadDailySteps(userMbrNum)
            viewModel.loadWeeklySteps(userMbrNum)
            viewModel.loadMonthlySteps(userMbrNum)
        }
    }

    private fun setupBodyInfoClick() {
        txtBodyInfoSetting.setOnClickListener {
            startActivity(Intent(this, BodyInfoActivity::class.java))
        }
    }

    private fun setupGoalClick() {
        txtGoalSetting.setOnClickListener {
            startActivity(Intent(this, GoalActivity::class.java))
        }
    }

    private fun updateCarbonIcons(steps: Int, goal: Int) {
        val greenCount = if (goal <= 0) {
            0
        } else {
            val progress = (steps.toFloat() / goal.toFloat()) * 100
            when {
                progress >= 100f -> 5
                progress >= 80f -> 4
                progress >= 60f -> 3
                progress >= 40f -> 2
                progress >= 20f -> 1 // 20% 이상 달성 시 첫 번째 잎사귀 초록색
                else -> 0
            }
        }

        val icons = listOf(icon1, icon2, icon3, icon4, icon5)
        for (i in icons.indices) {
            if (i < greenCount) {
                icons[i].setImageResource(R.drawable.ic_psychiatry_green)
            } else {
                icons[i].setImageResource(R.drawable.ic_psychiatry_grey)
            }
        }
    }

    private fun calculateExpectedPoint(currentSteps: Int, goal: Int): Int {
        if (goal <= 0) return currentSteps / 100
        val basicReward = currentSteps / 100
        val bonusReward = if (currentSteps >= goal) {
            when (goal) {
                in 3000..4999 -> (goal * 0.02).toInt()
                in 5000..7999 -> (goal * 0.03).toInt()
                in 8000..11999 -> (goal * 0.04).toInt()
                in 12000..16999 -> (goal * 0.05).toInt()
                in 17000..22999 -> (goal * 0.06).toInt()
                in 23000..30000 -> (goal * 0.07).toInt()
                else -> 0
            }
        } else {
            0
        }
        return basicReward + bonusReward
    }

    private fun getTodayDate(): String {
        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        return sdf.format(Date())
    }

    override fun onDestroy() {
        super.onDestroy()
        mainScope.cancel()
    }
}