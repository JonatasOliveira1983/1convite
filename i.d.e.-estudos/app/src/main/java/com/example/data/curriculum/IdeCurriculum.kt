package com.example.data.curriculum

import com.example.data.model.StudyBlock
import com.example.data.model.StudyLesson

object IdeCurriculum {
    val blocks: List<StudyBlock> = listOf(
        StudyBlock(
            blockNumber = 1,
            title = "O Reino Original, a Queda e a Promessa pela Graça",
            subtitle = "Da criação perfeita e do descanso original até a libertação pela graça e o papel da Lei como tutor.",
            lessonRange = 1..7
        ),
        StudyBlock(
            blockNumber = 2,
            title = "O Reino em Israel, os Profetas e a Nova Aliança",
            subtitle = "A promessa do trono eterno, a crítica profética ao ritualismo vazio e o anúncio da Nova Aliança no coração.",
            lessonRange = 8..14
        ),
        StudyBlock(
            blockNumber = 3,
            title = "O Rei Jesus, a Obra Consumada e a Vida no Espírito",
            subtitle = "O cumprimento da Lei em Cristo, o fim da lógica de auditoria, o verdadeiro descanso e o Selo do Espírito Santo.",
            lessonRange = 15..21
        ),
        StudyBlock(
            blockNumber = 4,
            title = "A Igreja, o Batismo e a Consumação do Reino Eterno",
            subtitle = "O envio da Igreja, o passo livre do batismo, a segurança em Cristo, a volta do Rei e a eternidade.",
            lessonRange = 22..28
        )
    )

    val allLessons: List<StudyLesson> =
        block1Lessons + block2Lessons + block3Lessons + block4Lessons

    fun getLesson(lessonNumber: Int): StudyLesson =
        allLessons.firstOrNull { it.lessonNumber == lessonNumber } ?: allLessons.first()
}
