package com.example.service

import android.content.Context
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import com.example.data.model.DialogueLine
import com.example.data.model.PodcastSpeaker
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.Locale

data class PodcastPlaybackState(
    val lessonNumber: Int = 1,
    val currentLineIndex: Int = 0,
    val totalLines: Int = 0,
    val isPlaying: Boolean = false,
    val playbackSpeed: Float = 1.0f,
    val ttsReady: Boolean = false,
    val usingVisualFallback: Boolean = false
)

class PodcastTtsPlayer(
    context: Context,
    private val onPositionChanged: (lessonNumber: Int, lineIndex: Int, speed: Float) -> Unit
) : TextToSpeech.OnInitListener {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var tts: TextToSpeech? = null
    private var currentScript: List<DialogueLine> = emptyList()
    private var fallbackJob: Job? = null

    private val _state = MutableStateFlow(PodcastPlaybackState())
    val state: StateFlow<PodcastPlaybackState> = _state.asStateFlow()

    init {
        try {
            tts = TextToSpeech(context.applicationContext, this)
        } catch (_: Exception) {
            _state.update { it.copy(ttsReady = false, usingVisualFallback = true) }
        }
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val engine = tts
            val ptBr = Locale("pt", "BR")
            val langResult = engine?.setLanguage(ptBr)
            val available = langResult != TextToSpeech.LANG_MISSING_DATA &&
                langResult != TextToSpeech.LANG_NOT_SUPPORTED

            engine?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) = Unit

                override fun onDone(utteranceId: String?) {
                    scope.launch {
                        if (!_state.value.isPlaying) return@launch
                        val expectedId = "ide_${_state.value.lessonNumber}_${_state.value.currentLineIndex}"
                        if (utteranceId == expectedId) {
                            advanceToNextLine()
                        }
                    }
                }

                @Deprecated("Deprecated in Java")
                override fun onError(utteranceId: String?) {
                    scope.launch {
                        if (_state.value.isPlaying) {
                            _state.update { it.copy(usingVisualFallback = true) }
                            startFallbackReader(_state.value.currentLineIndex)
                        }
                    }
                }
            })

            _state.update {
                it.copy(
                    ttsReady = available,
                    usingVisualFallback = !available
                )
            }
        } else {
            _state.update { it.copy(ttsReady = false, usingVisualFallback = true) }
        }
    }

    fun loadEpisode(
        lessonNumber: Int,
        script: List<DialogueLine>,
        savedLineIndex: Int,
        savedSpeed: Float
    ) {
        val current = _state.value
        if (current.lessonNumber == lessonNumber && currentScript == script) {
            return
        }
        stopInternal()
        currentScript = script
        val safeIndex = savedLineIndex.coerceIn(0, (script.size - 1).coerceAtLeast(0))
        _state.update {
            it.copy(
                lessonNumber = lessonNumber,
                currentLineIndex = safeIndex,
                totalLines = script.size,
                isPlaying = false,
                playbackSpeed = savedSpeed
            )
        }
    }

    fun togglePlayPause() {
        if (currentScript.isEmpty()) return
        if (_state.value.isPlaying) {
            pause()
        } else {
            playFrom(_state.value.currentLineIndex)
        }
    }

    fun playFrom(lineIndex: Int) {
        if (currentScript.isEmpty()) return
        val safeIndex = lineIndex.coerceIn(0, currentScript.lastIndex)
        stopInternal()
        _state.update {
            it.copy(
                currentLineIndex = safeIndex,
                isPlaying = true
            )
        }
        onPositionChanged(_state.value.lessonNumber, safeIndex, _state.value.playbackSpeed)
        speakCurrentLine(safeIndex)
    }

    fun pause() {
        stopInternal()
        _state.update { it.copy(isPlaying = false) }
        onPositionChanged(_state.value.lessonNumber, _state.value.currentLineIndex, _state.value.playbackSpeed)
    }

    fun nextLine() {
        if (currentScript.isEmpty()) return
        val next = (_state.value.currentLineIndex + 1).coerceAtMost(currentScript.lastIndex)
        if (_state.value.isPlaying) {
            playFrom(next)
        } else {
            _state.update { it.copy(currentLineIndex = next) }
            onPositionChanged(_state.value.lessonNumber, next, _state.value.playbackSpeed)
        }
    }

    fun previousLine() {
        if (currentScript.isEmpty()) return
        val prev = (_state.value.currentLineIndex - 1).coerceAtLeast(0)
        if (_state.value.isPlaying) {
            playFrom(prev)
        } else {
            _state.update { it.copy(currentLineIndex = prev) }
            onPositionChanged(_state.value.lessonNumber, prev, _state.value.playbackSpeed)
        }
    }

    fun setSpeed(speed: Float) {
        _state.update { it.copy(playbackSpeed = speed) }
        onPositionChanged(_state.value.lessonNumber, _state.value.currentLineIndex, speed)
        if (_state.value.isPlaying) {
            playFrom(_state.value.currentLineIndex)
        }
    }

    private fun speakCurrentLine(index: Int) {
        val line = currentScript.getOrNull(index) ?: return
        val speed = _state.value.playbackSpeed
        if (_state.value.ttsReady && !_state.value.usingVisualFallback) {
            val engine = tts
            if (engine != null) {
                val pitch = when (line.speaker) {
                    PodcastSpeaker.HOST_1 -> 0.94f
                    PodcastSpeaker.HOST_2 -> 1.09f
                }
                engine.setPitch(pitch)
                engine.setSpeechRate(speed)
                val utteranceId = "ide_${_state.value.lessonNumber}_$index"
                val result = engine.speak(line.text, TextToSpeech.QUEUE_FLUSH, null, utteranceId)
                if (result == TextToSpeech.SUCCESS) {
                    return
                }
            }
        }
        startFallbackReader(index)
    }

    private fun startFallbackReader(index: Int) {
        fallbackJob?.cancel()
        val line = currentScript.getOrNull(index) ?: return
        val words = line.text.split(" ").size.coerceAtLeast(6)
        val durationMs = ((words * 360L) / _state.value.playbackSpeed).toLong().coerceIn(2200L, 18000L)
        fallbackJob = scope.launch {
            delay(durationMs)
            if (_state.value.isPlaying) {
                advanceToNextLine()
            }
        }
    }

    private fun advanceToNextLine() {
        val next = _state.value.currentLineIndex + 1
        if (next < currentScript.size) {
            playFrom(next)
        } else {
            stopInternal()
            _state.update { it.copy(isPlaying = false, currentLineIndex = 0) }
            onPositionChanged(_state.value.lessonNumber, 0, _state.value.playbackSpeed)
        }
    }

    private fun stopInternal() {
        fallbackJob?.cancel()
        fallbackJob = null
        try {
            tts?.stop()
        } catch (_: Exception) {
            // Safe cleanup
        }
    }

    fun release() {
        stopInternal()
        try {
            tts?.shutdown()
        } catch (_: Exception) {
            // Safe cleanup
        }
        tts = null
    }
}
