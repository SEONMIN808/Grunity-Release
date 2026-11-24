package com.example.grunitystep.Data.Local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(entities = [StepEntity::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun stepDao(): StepDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        // 💡 현재 메모리에 캐싱된 DB의 회원번호를 기억할 변수
        private var cachedMbrNum: Int = -1

        fun getDatabase(context: Context, mbrNum: Int): AppDatabase {
            if (mbrNum == -1) {
                throw IllegalStateException("로그인된 회원 정보(mbrNum)가 없습니다. 유효한 회원번호로 DB를 호출해야 합니다.")
            }

            if (INSTANCE != null && cachedMbrNum != mbrNum) {
                INSTANCE = null
            }

            return INSTANCE ?: synchronized(this) {
                val dbName = "grunity_step_db_$mbrNum"

                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    dbName
                ).build()

                INSTANCE = instance
                cachedMbrNum = mbrNum
                instance
            }
        }
    }
}