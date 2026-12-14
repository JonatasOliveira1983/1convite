package com.example.data.repository

import com.example.data.curriculum.IdeCurriculum
import com.example.data.local.BaptismRequestEntity
import com.example.data.local.IdeDao
import com.example.data.local.LessonProgressEntity
import com.example.data.local.StudentProfileEntity
import com.example.data.model.LessonStatus
import com.example.data.model.LessonWithProgress
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

class IdeRepository(private val dao: IdeDao) {

    val lessonsWithProgress: Flow<List<LessonWithProgress>> =
        dao.observeAllProgress().map { entities ->
            val byLesson = entities.associateBy { it.lessonNumber }
            IdeCurriculum.allLessons.map { lesson ->
                val saved = byLesson[lesson.lessonNumber]
                if (saved == null) {
                    LessonWithProgress(lesson = lesson)
                } else {
                    val parsedAnswers = saved.quizAnswersCsv
                        .split(",")
                        .mapNotNull { it.trim().toIntOrNull() }
                        .let { list ->
                            List(lesson.quiz.size) { index -> list.getOrElse(index) { -1 } }
                        }
                    LessonWithProgress(
                        lesson = lesson,
                        status = LessonStatus.fromCode(saved.statusCode),
                        podcastLineIndex = saved.podcastLineIndex.coerceIn(0, (lesson.podcastScript.size - 1).coerceAtLeast(0)),
                        playbackSpeed = saved.playbackSpeed.takeIf { it in listOf(1.0f, 1.25f, 1.5f) } ?: 1.0f,
                        selectedQuizAnswers = parsedAnswers,
                        reflectionText = saved.reflectionText,
                        updatedAtMillis = saved.updatedAtMillis,
                        completedAtMillis = saved.completedAtMillis
                    )
                }
            }
        }

    val studentProfile: Flow<StudentProfileEntity> =
        dao.observeProfile().map { it ?: StudentProfileEntity() }

    val baptismRequests: Flow<List<BaptismRequestEntity>> =
        dao.observeBaptismRequests()

    suspend fun markLessonOpened(lessonNumber: Int) {
        val now = System.currentTimeMillis()
        val currentProfile = dao.getProfile() ?: StudentProfileEntity()
        dao.upsertProfile(currentProfile.copy(lastOpenedLesson = lessonNumber))

        val current = dao.getProgress(lessonNumber)
        if (current == null || current.statusCode == LessonStatus.NAO_INICIADA.code) {
            dao.upsertProgress(
                (current ?: LessonProgressEntity(lessonNumber = lessonNumber)).copy(
                    statusCode = LessonStatus.EM_ANDAMENTO.code,
                    updatedAtMillis = now
                )
            )
        }
    }

    suspend fun savePodcastPosition(lessonNumber: Int, lineIndex: Int, speed: Float) {
        val now = System.currentTimeMillis()
        val current = dao.getProgress(lessonNumber) ?: LessonProgressEntity(lessonNumber = lessonNumber)
        val nextStatus = if (current.statusCode == LessonStatus.CONCLUIDA.code) {
            LessonStatus.CONCLUIDA.code
        } else {
            LessonStatus.EM_ANDAMENTO.code
        }
        dao.upsertProgress(
            current.copy(
                statusCode = nextStatus,
                podcastLineIndex = lineIndex.coerceAtLeast(0),
                playbackSpeed = speed,
                updatedAtMillis = now
            )
        )
    }

    suspend fun saveQuizAnswer(lessonNumber: Int, questionIndex: Int, optionIndex: Int) {
        val now = System.currentTimeMillis()
        val lesson = IdeCurriculum.getLesson(lessonNumber)
        val current = dao.getProgress(lessonNumber) ?: LessonProgressEntity(lessonNumber = lessonNumber)
        val mutableAnswers = current.quizAnswersCsv
            .split(",")
            .mapNotNull { it.trim().toIntOrNull() }
            .toMutableList()
        while (mutableAnswers.size < lesson.quiz.size) {
            mutableAnswers.add(-1)
        }
        if (questionIndex in mutableAnswers.indices) {
            mutableAnswers[questionIndex] = optionIndex
        }
        val nextStatus = if (current.statusCode == LessonStatus.CONCLUIDA.code) {
            LessonStatus.CONCLUIDA.code
        } else {
            LessonStatus.EM_ANDAMENTO.code
        }
        dao.upsertProgress(
            current.copy(
                statusCode = nextStatus,
                quizAnswersCsv = mutableAnswers.joinToString(","),
                updatedAtMillis = now
            )
        )
    }

    suspend fun saveReflection(lessonNumber: Int, text: String) {
        val now = System.currentTimeMillis()
        val current = dao.getProgress(lessonNumber) ?: LessonProgressEntity(lessonNumber = lessonNumber)
        val nextStatus = if (current.statusCode == LessonStatus.CONCLUIDA.code) {
            LessonStatus.CONCLUIDA.code
        } else {
            LessonStatus.EM_ANDAMENTO.code
        }
        dao.upsertProgress(
            current.copy(
                statusCode = nextStatus,
                reflectionText = text.trim(),
                updatedAtMillis = now
            )
        )
    }

    suspend fun setLessonCompleted(lessonNumber: Int, completed: Boolean) {
        val now = System.currentTimeMillis()
        val current = dao.getProgress(lessonNumber) ?: LessonProgressEntity(lessonNumber = lessonNumber)
        dao.upsertProgress(
            current.copy(
                statusCode = if (completed) LessonStatus.CONCLUIDA.code else LessonStatus.EM_ANDAMENTO.code,
                updatedAtMillis = now,
                completedAtMillis = if (completed) now else 0L
            )
        )
    }

    suspend fun updateStudentFullName(fullName: String) {
        val current = dao.getProfile() ?: StudentProfileEntity()
        dao.upsertProfile(
            current.copy(
                fullName = fullName.trim(),
                certificateIssuedAtMillis = if (current.certificateIssuedAtMillis == 0L) System.currentTimeMillis() else current.certificateIssuedAtMillis
            )
        )
    }

    suspend fun recordCertificateIssued() {
        val current = dao.getProfile() ?: StudentProfileEntity()
        if (current.certificateIssuedAtMillis == 0L) {
            dao.upsertProfile(current.copy(certificateIssuedAtMillis = System.currentTimeMillis()))
        }
    }

    suspend fun saveBaptismRequest(
        churchName: String,
        churchAddress: String,
        studentName: String,
        studentPhone: String,
        preferredPeriod: String,
        lessonOrigin: Int
    ) {
        dao.insertBaptismRequest(
            BaptismRequestEntity(
                churchName = churchName,
                churchAddress = churchAddress,
                studentName = studentName.trim(),
                studentPhone = studentPhone.trim(),
                preferredPeriod = preferredPeriod,
                lessonOrigin = lessonOrigin
            )
        )
    }

    suspend fun deleteBaptismRequest(id: Long) {
        dao.deleteBaptismRequest(id)
    }
}
