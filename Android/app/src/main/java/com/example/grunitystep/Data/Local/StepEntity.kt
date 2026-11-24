package com.example.grunitystep.Data.Local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "step_table")
data class StepEntity(
    @PrimaryKey val date: String,
    val count: Int,
    val todaySteps: Int = 0       // 실제 계산된 오늘 걸음 수
)