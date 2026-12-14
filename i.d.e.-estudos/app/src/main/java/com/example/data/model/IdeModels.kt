package com.example.data.model

enum class LessonStatus(val code: String) {
    NAO_INICIADA("nao_iniciada"),
    EM_ANDAMENTO("em_andamento"),
    CONCLUIDA("concluida");

    companion object {
        fun fromCode(code: String?): LessonStatus =
            entries.firstOrNull { it.code == code } ?: NAO_INICIADA
    }
}

enum class PodcastSpeaker(val label: String, val role: String) {
    HOST_1("Narrador 1", "Guia Histórico e Teológico"),
    HOST_2("Narrador 2", "Conexões Práticas e Graça")
}

data class DialogueLine(
    val speaker: PodcastSpeaker,
    val text: String
)

data class StudyPillar(
    val title: String,
    val body: String
)

data class MeditationVerse(
    val text: String,
    val reference: String
)

data class QuizQuestion(
    val question: String,
    val options: List<String>,
    val correctIndex: Int,
    val feedback: String
)

data class StudyBlock(
    val blockNumber: Int,
    val title: String,
    val subtitle: String,
    val lessonRange: IntRange
)

data class StudyLesson(
    val lessonNumber: Int,
    val blockNumber: Int,
    val blockTitle: String,
    val title: String,
    val summary: String,
    val bibleReferences: List<String>,
    val podcastScript: List<DialogueLine>,
    val overview: String,
    val pillars: List<StudyPillar>,
    val meditationVerses: List<MeditationVerse>,
    val practicalStep: String,
    val quiz: List<QuizQuestion>,
    val reflectionPrompt: String,
    val appealHeadline: String = "Não existe nenhum impedimento entre você e Deus hoje.",
    val appealBody: String
)

data class LessonWithProgress(
    val lesson: StudyLesson,
    val status: LessonStatus = LessonStatus.NAO_INICIADA,
    val podcastLineIndex: Int = 0,
    val playbackSpeed: Float = 1.0f,
    val selectedQuizAnswers: List<Int> = listOf(-1, -1, -1),
    val reflectionText: String = "",
    val updatedAtMillis: Long = 0L,
    val completedAtMillis: Long = 0L
) {
    val quizAnsweredCount: Int
        get() = selectedQuizAnswers.count { it >= 0 }

    val quizCorrectCount: Int
        get() = lesson.quiz.indices.count { i ->
            selectedQuizAnswers.getOrNull(i) == lesson.quiz[i].correctIndex
        }
}

data class ChristianChurch(
    val id: String,
    val name: String,
    val denominationOrNote: String,
    val address: String,
    val latitude: Double,
    val longitude: Double,
    val distanceKm: Double,
    val nextBaptismInfo: String,
    val pastoralContact: String,
    val isMarcoZero: Boolean = false
)
