package com.example.grunitystep.UI

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.grunitystep.Data.StepRepository
import com.example.grunitystep.Data.Remote.StepStatData
import kotlinx.coroutines.launch

class MainViewModel(private val repository: StepRepository) : ViewModel() {

    // 1. 서버에서 가져온 데이터 (일간 GET용)
    private val _stepData = MutableLiveData<StepStatData?>()
    val stepData: LiveData<StepStatData?> = _stepData

    private val _weeklyStatData = MutableLiveData<List<StepStatData>?>()
    val weeklyStatData: LiveData<List<StepStatData>?> = _weeklyStatData

    private val _monthlyStatData = MutableLiveData<List<StepStatData>?>()
    val monthlyStatData: LiveData<List<StepStatData>?> = _monthlyStatData

    // 2. 서버 전송 결과(성공/실패)(POST용)
    private val _stepUpdateResult = MutableLiveData<Boolean>()
    val stepUpdateResult: LiveData<Boolean> = _stepUpdateResult

    // 3. 로딩 상태 변수
    private val _isLoading = MutableLiveData<Boolean>()
    val isLoading: LiveData<Boolean> = _isLoading

    //  userId(String) -> mbrNum(Int)으로 수정
    fun loadDailySteps(mbrNum: Int) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val result = repository.getDailyStepStat(mbrNum)
                _stepData.value = result
            } catch (e: Exception) {
                _stepData.value = null
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun loadWeeklySteps(mbrNum: Int) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val result = repository.getWeeklyStepStat(mbrNum)
                _weeklyStatData.value = result
            } catch (e: Exception) {
                e.printStackTrace()
                _weeklyStatData.value = null
            } finally {
                _isLoading.value = false
            }
        }
    }

    fun loadMonthlySteps(mbrNum: Int) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val result = repository.getMonthlyStepStat(mbrNum)
                _monthlyStatData.value = result
            } catch (e: Exception) {
                e.printStackTrace()
                _monthlyStatData.value = null
            } finally {
                _isLoading.value = false
            }
        }
    }

    // 로컬의 걸음 수 데이터를 서버로 전송 (POST)
    fun uploadSteps(mbrNum: Int, steps: Int, distance: Double, calories: Double) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val response = repository.updateStepsToServer(mbrNum, steps, distance, calories)
                _stepUpdateResult.value = response.success
            } catch (e: Exception) {
                e.printStackTrace()
                _stepUpdateResult.value = false
            } finally {
                _isLoading.value = false
            }
        }
    }
}