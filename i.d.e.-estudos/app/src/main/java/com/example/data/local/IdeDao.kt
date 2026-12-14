package com.example.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface IdeDao {
    @Query("SELECT * FROM lesson_progress ORDER BY lessonNumber ASC")
    fun observeAllProgress(): Flow<List<LessonProgressEntity>>

    @Query("SELECT * FROM lesson_progress WHERE lessonNumber = :lessonNumber LIMIT 1")
    suspend fun getProgress(lessonNumber: Int): LessonProgressEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProgress(entity: LessonProgressEntity)

    @Query("SELECT * FROM student_profile WHERE id = 1 LIMIT 1")
    fun observeProfile(): Flow<StudentProfileEntity?>

    @Query("SELECT * FROM student_profile WHERE id = 1 LIMIT 1")
    suspend fun getProfile(): StudentProfileEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProfile(profile: StudentProfileEntity)

    @Query("SELECT * FROM baptism_requests ORDER BY createdAtMillis DESC")
    fun observeBaptismRequests(): Flow<List<BaptismRequestEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertBaptismRequest(request: BaptismRequestEntity)

    @Query("DELETE FROM baptism_requests WHERE id = :id")
    suspend fun deleteBaptismRequest(id: Long)
}
