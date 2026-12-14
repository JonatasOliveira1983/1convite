package com.example.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "lesson_progress")
data class LessonProgressEntity(
    @PrimaryKey val lessonNumber: Int,
    val statusCode: String = "nao_iniciada",
    val podcastLineIndex: Int = 0,
    val playbackSpeed: Float = 1.0f,
    val quizAnswersCsv: String = "-1,-1,-1",
    val reflectionText: String = "",
    val updatedAtMillis: Long = 0L,
    val completedAtMillis: Long = 0L
)

@Entity(tableName = "student_profile")
data class StudentProfileEntity(
    @PrimaryKey val id: Int = 1,
    val fullName: String = "",
    val lastOpenedLesson: Int = 1,
    val certificateIssuedAtMillis: Long = 0L
)

@Entity(tableName = "baptism_requests")
data class BaptismRequestEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    val churchName: String,
    val churchAddress: String,
    val studentName: String,
    val studentPhone: String,
    val preferredPeriod: String,
    val lessonOrigin: Int,
    val createdAtMillis: Long = System.currentTimeMillis()
)
