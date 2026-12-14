package com.example.ui

import android.app.Application
import android.content.Context
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.curriculum.IdeCurriculum
import com.example.data.local.BaptismRequestEntity
import com.example.data.local.IdeDatabase
import com.example.data.local.StudentProfileEntity
import com.example.data.model.ChristianChurch
import com.example.data.model.LessonStatus
import com.example.data.model.LessonWithProgress
import com.example.data.repository.IdeRepository
import com.example.service.ChurchLocatorService
import com.example.service.ChurchSearchResult
import com.example.service.PdfExportService
import com.example.service.PodcastPlaybackState
import com.example.service.PodcastTtsPlayer
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class ChurchLocatorUiState(
    val cepInput: String = "",
    val radiusKm: Int = 10,
    val isLoading: Boolean = false,
    val errorMessage: String? = null,
    val searchResult: ChurchSearchResult = ChurchLocatorService().getDefaultMarcoZeroList()
)

class IdeViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: IdeRepository =
        IdeRepository(IdeDatabase.getInstance(application).ideDao())

    private val churchLocatorService = ChurchLocatorService()

    private val podcastPlayer = PodcastTtsPlayer(
        context = application,
        onPositionChanged = { lessonNumber, lineIndex, speed ->
            viewModelScope.launch {
                repository.savePodcastPosition(lessonNumber, lineIndex, speed)
            }
        }
    )

    val lessons: StateFlow<List<LessonWithProgress>> = repository.lessonsWithProgress
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = IdeCurriculum.allLessons.map { LessonWithProgress(it) }
        )

    val studentProfile: StateFlow<StudentProfileEntity> = repository.studentProfile
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = StudentProfileEntity()
        )

    val baptismRequests: StateFlow<List<BaptismRequestEntity>> = repository.baptismRequests
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = emptyList()
        )

    val completedCount: StateFlow<Int> = lessons
        .map { list -> list.count { it.status == LessonStatus.CONCLUIDA } }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), 0)

    val podcastState: StateFlow<PodcastPlaybackState> = podcastPlayer.state

    private val _locatorState = MutableStateFlow(ChurchLocatorUiState())
    val locatorState: StateFlow<ChurchLocatorUiState> = _locatorState.asStateFlow()

    private val _snackbarEvents = MutableSharedFlow<String>(extraBufferCapacity = 4)
    val snackbarEvents: SharedFlow<String> = _snackbarEvents.asSharedFlow()

    fun openLesson(lessonNumber: Int) {
        val currentItem = lessons.value.firstOrNull { it.lesson.lessonNumber == lessonNumber }
            ?: LessonWithProgress(IdeCurriculum.getLesson(lessonNumber))
        podcastPlayer.loadEpisode(
            lessonNumber = lessonNumber,
            script = currentItem.lesson.podcastScript,
            savedLineIndex = currentItem.podcastLineIndex,
            savedSpeed = currentItem.playbackSpeed
        )
        viewModelScope.launch {
            repository.markLessonOpened(lessonNumber)
        }
    }

    fun togglePodcastPlayPause() = podcastPlayer.togglePlayPause()

    fun playPodcastFromLine(lineIndex: Int) = podcastPlayer.playFrom(lineIndex)

    fun nextPodcastLine() = podcastPlayer.nextLine()

    fun previousPodcastLine() = podcastPlayer.previousLine()

    fun pausePodcast() = podcastPlayer.pause()

    fun setPodcastSpeed(speed: Float) = podcastPlayer.setSpeed(speed)

    fun answerQuiz(lessonNumber: Int, questionIndex: Int, optionIndex: Int) {
        viewModelScope.launch {
            repository.saveQuizAnswer(lessonNumber, questionIndex, optionIndex)
        }
    }

    fun saveReflection(lessonNumber: Int, text: String) {
        viewModelScope.launch {
            repository.saveReflection(lessonNumber, text)
            _snackbarEvents.tryEmit("Reflexão salva no seu Diário pessoal.")
        }
    }

    fun markLessonCompleted(lessonNumber: Int, completed: Boolean = true) {
        viewModelScope.launch {
            repository.setLessonCompleted(lessonNumber, completed)
            if (completed) {
                val newCount = lessons.value.count {
                    it.lesson.lessonNumber == lessonNumber || it.status == LessonStatus.CONCLUIDA
                }
                if (newCount >= 28) {
                    repository.recordCertificateIssued()
                    _snackbarEvents.tryEmit("Parabéns! Todos os 28 estudos concluídos — seu Certificado I.D.E. foi liberado!")
                } else {
                    _snackbarEvents.tryEmit("Aula %02d concluída! Continue no seu ritmo.".format(lessonNumber))
                }
            }
        }
    }

    fun updateStudentFullName(name: String) {
        viewModelScope.launch {
            repository.updateStudentFullName(name)
            _snackbarEvents.tryEmit("Nome salvo para o Certificado I.D.E.")
        }
    }

    fun exportLessonPdf(context: Context, item: LessonWithProgress) {
        viewModelScope.launch {
            val result = PdfExportService.exportStudyGuidePdf(
                context = context,
                lesson = item.lesson,
                reflectionText = item.reflectionText
            )
            result.onSuccess { file ->
                PdfExportService.shareFile(
                    context = context,
                    file = file,
                    mimeType = "application/pdf",
                    chooserTitle = "Guia de Estudos — Aula %02d".format(item.lesson.lessonNumber)
                )
            }.onFailure {
                _snackbarEvents.tryEmit("Não foi possível gerar o PDF agora. Tente novamente.")
            }
        }
    }

    fun exportCertificatePdf(context: Context) {
        viewModelScope.launch {
            val profile = studentProfile.value
            val dateText = formatCertificateDate(profile.certificateIssuedAtMillis)
            val result = PdfExportService.exportCertificatePdf(
                context = context,
                studentName = profile.fullName,
                completionDate = dateText
            )
            result.onSuccess { file ->
                PdfExportService.shareFile(
                    context = context,
                    file = file,
                    mimeType = "application/pdf",
                    chooserTitle = "Certificado de Conclusão I.D.E. (PDF)"
                )
            }.onFailure {
                _snackbarEvents.tryEmit("Não foi possível gerar o PDF do certificado.")
            }
        }
    }

    fun exportCertificateImage(context: Context) {
        viewModelScope.launch {
            val profile = studentProfile.value
            val dateText = formatCertificateDate(profile.certificateIssuedAtMillis)
            val result = PdfExportService.exportCertificatePng(
                context = context,
                studentName = profile.fullName,
                completionDate = dateText
            )
            result.onSuccess { file ->
                PdfExportService.shareFile(
                    context = context,
                    file = file,
                    mimeType = "image/png",
                    chooserTitle = "Compartilhar Certificado I.D.E."
                )
            }.onFailure {
                _snackbarEvents.tryEmit("Não foi possível gerar a imagem do certificado.")
            }
        }
    }

    fun updateCepInput(value: String) {
        val cleaned = value.filter { it.isDigit() || it == '-' }.take(9)
        _locatorState.update { it.copy(cepInput = cleaned, errorMessage = null) }
    }

    fun setSearchRadius(radiusKm: Int) {
        _locatorState.update { it.copy(radiusKm = radiusKm) }
    }

    fun searchChurchesByCep() {
        val cep = _locatorState.value.cepInput
        val radius = _locatorState.value.radiusKm
        viewModelScope.launch {
            _locatorState.update { it.copy(isLoading = true, errorMessage = null) }
            val result = churchLocatorService.searchByCep(cep, radius)
            result.onSuccess { searchResult ->
                _locatorState.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = null,
                        searchResult = searchResult
                    )
                }
            }.onFailure { err ->
                _locatorState.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = err.message ?: "Erro ao buscar igrejas pelo CEP."
                    )
                }
            }
        }
    }

    fun searchChurchesByGps(lat: Double, lon: Double) {
        val radius = _locatorState.value.radiusKm
        viewModelScope.launch {
            _locatorState.update { it.copy(isLoading = true, errorMessage = null) }
            val result = churchLocatorService.searchByCoordinates(lat, lon, radius)
            result.onSuccess { searchResult ->
                _locatorState.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = null,
                        searchResult = searchResult
                    )
                }
            }.onFailure { err ->
                _locatorState.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = err.message ?: "Não foi possível consultar igrejas próximas."
                    )
                }
            }
        }
    }

    fun resetToMarcoZero() {
        _locatorState.update {
            it.copy(
                isLoading = false,
                errorMessage = null,
                searchResult = churchLocatorService.getDefaultMarcoZeroList()
            )
        }
    }

    fun submitBaptismRequest(
        church: ChristianChurch,
        studentName: String,
        studentPhone: String,
        preferredPeriod: String,
        lessonOrigin: Int
    ) {
        viewModelScope.launch {
            repository.saveBaptismRequest(
                churchName = church.name,
                churchAddress = church.address,
                studentName = studentName,
                studentPhone = studentPhone,
                preferredPeriod = preferredPeriod,
                lessonOrigin = lessonOrigin
            )
            if (studentName.isNotBlank() && studentProfile.value.fullName.isBlank()) {
                repository.updateStudentFullName(studentName)
            }
            _snackbarEvents.tryEmit("Solicitação de contato batismal registrada para ${church.name}.")
        }
    }

    fun deleteBaptismRequest(id: Long) {
        viewModelScope.launch {
            repository.deleteBaptismRequest(id)
        }
    }

    fun formatCertificateDate(millis: Long): String {
        val effective = if (millis > 0L) millis else System.currentTimeMillis()
        val formatter = SimpleDateFormat("dd 'de' MMMM 'de' yyyy", Locale("pt", "BR"))
        return formatter.format(Date(effective))
    }

    override fun onCleared() {
        podcastPlayer.release()
        super.onCleared()
    }
}
