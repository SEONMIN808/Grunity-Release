package com.example.grunitystep.Data.Local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

@Dao
interface StepDao {
    @Query("SELECT * FROM step_table WHERE date = :date")
    fun getStepByDate(date: String): StepEntity?

    @Insert(onConflict = OnConflictStrategy.Companion.REPLACE)
    fun insert(step: StepEntity)
}