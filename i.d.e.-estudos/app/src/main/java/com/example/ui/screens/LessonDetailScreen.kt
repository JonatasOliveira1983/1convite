package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.BookmarkAdded
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FormatQuote
import androidx.compose.material.icons.filled.GraphicEq
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filled.SkipNext
import androidx.compose.material.icons.filled.SkipPrevious
import androidx.compose.material.icons.outlined.Lightbulb
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.model.DialogueLine
import com.example.data.model.LessonStatus
import com.example.data.model.LessonWithProgress
import com.example.data.model.PodcastSpeaker
import com.example.data.model.QuizQuestion
import com.example.service.PodcastPlaybackState
import com.example.ui.theme.BurnishedGoldBright
import com.example.ui.theme.SanctuaryNavy
import com.example.ui.theme.SanctuaryNavyDark

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LessonDetailScreen(
    item: LessonWithProgress,
    podcastState: PodcastPlaybackState,
    onBack: () -> Unit,
    onNavigateToLesson: (Int) -> Unit,
    onTogglePlayPause: () -> Unit,
    onPlayFromLine: (Int) -> Unit,
    onPrevLine: () -> Unit,
    onNextLine: () -> Unit,
    onSetSpeed: (Float) -> Unit,
    onAnswerQuiz: (questionIndex: Int, optionIndex: Int) -> Unit,
    onSaveReflection: (String) -> Unit,
    onExportPdf: () -> Unit,
    onOpenChurchLocator: () -> Unit,
    onCompleteLessonAndContinue: () -> Unit
) {
    val lesson = item.lesson
    var selectedTab by rememberSaveable(lesson.lessonNumber) { mutableIntStateOf(0) }
    var reflectionDraft by rememberSaveable(lesson.lessonNumber) { mutableStateOf(item.reflectionText) }

    LaunchedEffect(item.reflectionText) {
        if (reflectionDraft.isBlank() && item.reflectionText.isNotBlank()) {
            reflectionDraft = item.reflectionText
        }
    }

    val tabTitles = listOf(
        stringResource(R.string.tab_podcast),
        stringResource(R.string.tab_guide),
        stringResource(R.string.tab_quiz),
        stringResource(R.string.tab_appeal)
    )

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = "ESTUDO %02d • BLOCO %d".format(lesson.lessonNumber, lesson.blockNumber),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.secondary
                        )
                        Text(
                            text = lesson.title,
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                },
                navigationIcon = {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier.testTag("lesson_back_button")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = stringResource(R.string.cd_back)
                        )
                    }
                },
                actions = {
                    if (lesson.lessonNumber > 1) {
                        IconButton(
                            onClick = { onNavigateToLesson(lesson.lessonNumber - 1) },
                            modifier = Modifier.testTag("lesson_prev_button")
                        ) {
                            Icon(Icons.Filled.SkipPrevious, contentDescription = "Aula anterior")
                        }
                    }
                    if (lesson.lessonNumber < 28) {
                        IconButton(
                            onClick = { onNavigateToLesson(lesson.lessonNumber + 1) },
                            modifier = Modifier.testTag("lesson_next_button")
                        ) {
                            Icon(Icons.Filled.SkipNext, contentDescription = "Próxima aula")
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                )
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            ScrollableTabRow(
                selectedTabIndex = selectedTab,
                containerColor = MaterialTheme.colorScheme.background,
                edgePadding = 16.dp,
                divider = {}
            ) {
                tabTitles.forEachIndexed { index, title ->
                    Tab(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        modifier = Modifier.testTag("lesson_tab_$index"),
                        text = {
                            Text(
                                text = title,
                                style = MaterialTheme.typography.labelLarge
                            )
                        }
                    )
                }
            }

            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.TopCenter
            ) {
                when (selectedTab) {
                    0 -> PodcastTabContent(
                        item = item,
                        podcastState = podcastState,
                        onTogglePlayPause = onTogglePlayPause,
                        onPlayFromLine = onPlayFromLine,
                        onPrevLine = onPrevLine,
                        onNextLine = onNextLine,
                        onSetSpeed = onSetSpeed,
                        onNextTab = { selectedTab = 1 }
                    )
                    1 -> StudyGuideTabContent(
                        item = item,
                        onExportPdf = onExportPdf,
                        onNextTab = { selectedTab = 2 }
                    )
                    2 -> QuizAndJournalTabContent(
                        item = item,
                        reflectionDraft = reflectionDraft,
                        onReflectionChange = { reflectionDraft = it },
                        onAnswerQuiz = onAnswerQuiz,
                        onSaveReflection = { onSaveReflection(reflectionDraft) },
                        onNextTab = { selectedTab = 3 }
                    )
                    3 -> AppealTabContent(
                        item = item,
                        onOpenChurchLocator = onOpenChurchLocator,
                        onCompleteLessonAndContinue = onCompleteLessonAndContinue
                    )
                }
            }
        }
    }
}

@Composable
private fun PodcastTabContent(
    item: LessonWithProgress,
    podcastState: PodcastPlaybackState,
    onTogglePlayPause: () -> Unit,
    onPlayFromLine: (Int) -> Unit,
    onPrevLine: () -> Unit,
    onNextLine: () -> Unit,
    onSetSpeed: (Float) -> Unit,
    onNextTab: () -> Unit
) {
    val lesson = item.lesson
    val activeLine = if (podcastState.lessonNumber == lesson.lessonNumber) {
        podcastState.currentLineIndex
    } else {
        item.podcastLineIndex
    }
    val isPlayingThis = podcastState.lessonNumber == lesson.lessonNumber && podcastState.isPlaying
    val currentSpeed = if (podcastState.lessonNumber == lesson.lessonNumber) {
        podcastState.playbackSpeed
    } else {
        item.playbackSpeed
    }
    val currentSpeaker = lesson.podcastScript.getOrNull(activeLine)?.speaker ?: PodcastSpeaker.HOST_1

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .widthIn(max = 760.dp),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Rich Podcast Audio Player Card
        item(key = "podcast_player_card") {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = SanctuaryNavy)
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.img_podcast_cover_1795851883839),
                            contentDescription = stringResource(R.string.cd_podcast_cover),
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(78.dp)
                                .clip(RoundedCornerShape(14.dp))
                        )
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(
                                text = "PODCAST I.D.E. — BOAS NOTÍCIAS",
                                style = MaterialTheme.typography.labelSmall,
                                color = BurnishedGoldBright
                            )
                            Text(
                                text = "Episódio %02d: %s".format(lesson.lessonNumber, lesson.title),
                                style = MaterialTheme.typography.titleMedium,
                                color = Color.White,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis
                            )
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.GraphicEq,
                                    contentDescription = null,
                                    tint = BurnishedGoldBright,
                                    modifier = Modifier.size(15.dp)
                                )
                                Text(
                                    text = "${currentSpeaker.label} • ${currentSpeaker.role}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color.White.copy(alpha = 0.8f)
                                )
                            }
                        }
                    }

                    // Progress Bar across dialogue turns
                    val total = lesson.podcastScript.size.coerceAtLeast(1)
                    val progress = ((activeLine + 1).toFloat() / total.toFloat()).coerceIn(0f, 1f)
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        LinearProgressIndicator(
                            progress = { progress },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(6.dp)
                                .clip(RoundedCornerShape(50)),
                            color = BurnishedGoldBright,
                            trackColor = Color.White.copy(alpha = 0.2f)
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "Trecho ${activeLine + 1} de $total",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.White.copy(alpha = 0.75f)
                            )
                            Text(
                                text = if (activeLine > 0) "Ponto salvo automaticamente" else "2 Narradores • Áudio e Roteiro",
                                style = MaterialTheme.typography.labelSmall,
                                color = BurnishedGoldBright
                            )
                        }
                    }

                    // Playback Controls + Speed Pills
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            IconButton(
                                onClick = onPrevLine,
                                modifier = Modifier.testTag("podcast_prev_button")
                            ) {
                                Icon(
                                    Icons.Filled.SkipPrevious,
                                    contentDescription = stringResource(R.string.cd_prev_line),
                                    tint = Color.White
                                )
                            }
                            FilledIconButton(
                                onClick = onTogglePlayPause,
                                modifier = Modifier
                                    .size(54.dp)
                                    .testTag("podcast_play_pause_button"),
                                colors = IconButtonDefaults.filledIconButtonColors(
                                    containerColor = BurnishedGoldBright,
                                    contentColor = SanctuaryNavyDark
                                )
                            ) {
                                Icon(
                                    imageVector = if (isPlayingThis) Icons.Filled.Pause else Icons.Filled.PlayArrow,
                                    contentDescription = stringResource(R.string.cd_play_pause),
                                    modifier = Modifier.size(30.dp)
                                )
                            }
                            IconButton(
                                onClick = onNextLine,
                                modifier = Modifier.testTag("podcast_next_button")
                            ) {
                                Icon(
                                    Icons.Filled.SkipNext,
                                    contentDescription = stringResource(R.string.cd_next_line),
                                    tint = Color.White
                                )
                            }
                        }

                        // Speed Controls (1x, 1.25x, 1.5x)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(1.0f to "1x", 1.25f to "1.25x", 1.5f to "1.5x").forEach { (speed, label) ->
                                val selected = currentSpeed == speed
                                Surface(
                                    onClick = { onSetSpeed(speed) },
                                    modifier = Modifier.testTag("speed_${label.replace(".", "_")}"),
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (selected) BurnishedGoldBright else Color.White.copy(alpha = 0.14f)
                                ) {
                                    Text(
                                        text = label,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (selected) SanctuaryNavyDark else Color.White,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        item(key = "transcript_heading") {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Roteiro Interativo (2 Narradores)",
                    style = MaterialTheme.typography.headlineSmall
                )
                Text(
                    text = "Toque para ouvir",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.secondary
                )
            }
        }

        itemsIndexed(lesson.podcastScript, key = { idx, _ -> "line_$idx" }) { index, line ->
            TranscriptBubble(
                line = line,
                isActive = index == activeLine,
                onClick = { onPlayFromLine(index) }
            )
        }

        item(key = "podcast_next_tab_btn") {
            Button(
                onClick = onNextTab,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .padding(top = 4.dp)
                    .testTag("go_to_guide_button"),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Filled.MenuBook, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text("Avançar para o Guia de Estudos & PDF")
            }
        }
    }
}

@Composable
private fun TranscriptBubble(
    line: DialogueLine,
    isActive: Boolean,
    onClick: () -> Unit
) {
    val isHost1 = line.speaker == PodcastSpeaker.HOST_1
    val containerColor = when {
        isActive -> MaterialTheme.colorScheme.secondaryContainer
        isHost1 -> MaterialTheme.colorScheme.surface
        else -> MaterialTheme.colorScheme.surfaceContainerLow
    }
    val border = if (isActive) {
        BorderStroke(1.5.dp, MaterialTheme.colorScheme.secondary)
    } else {
        BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = containerColor),
        border = border
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(50),
                    color = if (isHost1) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.tertiary
                ) {
                    Text(
                        text = line.speaker.label,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                        style = MaterialTheme.typography.labelSmall,
                        color = Color.White
                    )
                }
                if (isActive) {
                    Icon(
                        imageVector = Icons.Filled.Headphones,
                        contentDescription = "Trecho atual",
                        tint = MaterialTheme.colorScheme.secondary,
                        modifier = Modifier.size(15.dp)
                    )
                    Text(
                        text = "Em destaque",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.secondary
                    )
                }
            }
            Text(
                text = line.text,
                style = MaterialTheme.typography.bodyLarge,
                color = MaterialTheme.colorScheme.onSurface
            )
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun StudyGuideTabContent(
    item: LessonWithProgress,
    onExportPdf: () -> Unit,
    onNextTab: () -> Unit
) {
    val lesson = item.lesson
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .widthIn(max = 760.dp),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Export PDF Action Card
        item(key = "pdf_export_card") {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "Guia de Estudos — Aula %02d".format(lesson.lessonNumber),
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.onPrimaryContainer
                    )
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        lesson.bibleReferences.forEach { ref ->
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = MaterialTheme.colorScheme.surface
                            ) {
                                Text(
                                    text = ref,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    }
                    Button(
                        onClick = onExportPdf,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("export_guide_pdf_button"),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(
                            Icons.Filled.Download,
                            contentDescription = stringResource(R.string.cd_export_pdf),
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(stringResource(R.string.export_guide_pdf))
                    }
                }
            }
        }

        // Overview
        item(key = "overview") {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text("1. Visão Geral da Aula", style = MaterialTheme.typography.headlineSmall)
                    Text(
                        text = lesson.overview,
                        style = MaterialTheme.typography.bodyLarge,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }

        // Pillars
        item(key = "pillars_heading") {
            Text(
                text = "2. Pilares Bíblicos desta Lição",
                style = MaterialTheme.typography.headlineSmall,
                modifier = Modifier.padding(top = 4.dp)
            )
        }

        itemsIndexed(lesson.pillars, key = { idx, _ -> "pillar_$idx" }) { idx, pillar ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.secondaryContainer),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "${idx + 1}",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSecondaryContainer
                        )
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = pillar.title,
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = pillar.body,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }

        // Meditation Verses
        item(key = "verses_heading") {
            Text(
                text = "3. Versículos para Meditação na Semana",
                style = MaterialTheme.typography.headlineSmall,
                modifier = Modifier.padding(top = 4.dp)
            )
        }

        itemsIndexed(lesson.meditationVerses, key = { idx, _ -> "verse_$idx" }) { _, verse ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.45f)),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.secondary.copy(alpha = 0.4f))
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Filled.FormatQuote,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.secondary,
                        modifier = Modifier.size(24.dp)
                    )
                    Text(
                        text = "\"${verse.text}\"",
                        style = MaterialTheme.typography.headlineSmall.copy(fontStyle = FontStyle.Italic),
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "— ${verse.reference}",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.secondary
                    )
                }
            }
        }

        // Practical Step
        item(key = "practical_step") {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer.copy(alpha = 0.65f))
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Lightbulb,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onTertiaryContainer,
                        modifier = Modifier.size(24.dp)
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = "4. Passo Prático de Fé",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onTertiaryContainer
                        )
                        Text(
                            text = lesson.practicalStep,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onTertiaryContainer
                        )
                    }
                }
            }
        }

        item(key = "guide_next_tab_btn") {
            Button(
                onClick = onNextTab,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .testTag("go_to_quiz_button"),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(Icons.Filled.Quiz, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text("Ir para Quiz & Diário de Reflexão")
            }
        }
    }
}

@Composable
private fun QuizAndJournalTabContent(
    item: LessonWithProgress,
    reflectionDraft: String,
    onReflectionChange: (String) -> Unit,
    onAnswerQuiz: (questionIndex: Int, optionIndex: Int) -> Unit,
    onSaveReflection: () -> Unit,
    onNextTab: () -> Unit
) {
    val lesson = item.lesson

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .widthIn(max = 760.dp),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item(key = "quiz_header") {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Perguntas de Fixação", style = MaterialTheme.typography.headlineSmall)
                Surface(
                    color = MaterialTheme.colorScheme.tertiaryContainer,
                    shape = RoundedCornerShape(50)
                ) {
                    Text(
                        text = "${item.quizCorrectCount}/${lesson.quiz.size} acertos",
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onTertiaryContainer
                    )
                }
            }
        }

        itemsIndexed(lesson.quiz, key = { idx, _ -> "quiz_$idx" }) { qIndex, question ->
            QuizQuestionCard(
                questionNumber = qIndex + 1,
                question = question,
                selectedOption = item.selectedQuizAnswers.getOrElse(qIndex) { -1 },
                onSelectOption = { optIndex -> onAnswerQuiz(qIndex, optIndex) }
            )
        }

        // Reflection Journal Card
        item(key = "reflection_card") {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.secondary.copy(alpha = 0.5f))
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "Reflexão Pessoal — Diário do Aluno",
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(
                        text = lesson.reflectionPrompt,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    OutlinedTextField(
                        value = reflectionDraft,
                        onValueChange = onReflectionChange,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                            .testTag("reflection_input"),
                        placeholder = { Text("Escreva livremente o que falou mais forte ao seu coração...") },
                        shape = RoundedCornerShape(14.dp)
                    )
                    Button(
                        onClick = onSaveReflection,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("save_reflection_button"),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Filled.Save, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(stringResource(R.string.save_reflection))
                    }
                }
            }
        }

        item(key = "go_to_appeal_btn") {
            Button(
                onClick = onNextTab,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .testTag("go_to_appeal_button"),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = MaterialTheme.colorScheme.secondary,
                    contentColor = MaterialTheme.colorScheme.onSecondary
                )
            ) {
                Icon(Icons.Filled.Favorite, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text("Ir para o Apelo & Conclusão da Aula")
            }
        }
    }
}

@Composable
private fun QuizQuestionCard(
    questionNumber: Int,
    question: QuizQuestion,
    selectedOption: Int,
    onSelectOption: (Int) -> Unit
) {
    val letters = listOf("A", "B", "C", "D")
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = "Questão $questionNumber",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.secondary
            )
            Text(
                text = question.question,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onSurface
            )

            question.options.forEachIndexed { idx, optionText ->
                val isSelected = selectedOption == idx
                val isCorrect = idx == question.correctIndex
                val bg = when {
                    isSelected && isCorrect -> MaterialTheme.colorScheme.tertiaryContainer
                    isSelected && !isCorrect -> MaterialTheme.colorScheme.errorContainer
                    else -> MaterialTheme.colorScheme.surfaceContainerLow
                }
                val borderColor = when {
                    isSelected && isCorrect -> MaterialTheme.colorScheme.tertiary
                    isSelected && !isCorrect -> MaterialTheme.colorScheme.error
                    else -> MaterialTheme.colorScheme.outlineVariant
                }
                Surface(
                    onClick = { onSelectOption(idx) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("quiz_q${questionNumber}_opt$idx"),
                    shape = RoundedCornerShape(12.dp),
                    color = bg,
                    border = BorderStroke(1.dp, borderColor)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            shape = CircleShape,
                            color = if (isSelected) borderColor else MaterialTheme.colorScheme.surface,
                            modifier = Modifier.size(26.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = letters.getOrElse(idx) { "" },
                                    style = MaterialTheme.typography.labelMedium,
                                    color = if (isSelected) Color.White else MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }
                        Text(
                            text = optionText,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }

            if (selectedOption >= 0) {
                val answeredCorrectly = selectedOption == question.correctIndex
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = if (answeredCorrectly) {
                        MaterialTheme.colorScheme.tertiaryContainer.copy(alpha = 0.7f)
                    } else {
                        MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.7f)
                    }
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        Icon(
                            imageVector = Icons.Filled.CheckCircle,
                            contentDescription = null,
                            tint = if (answeredCorrectly) {
                                MaterialTheme.colorScheme.tertiary
                            } else {
                                MaterialTheme.colorScheme.secondary
                            },
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = if (answeredCorrectly) {
                                question.feedback
                            } else {
                                "Quase lá! Releia a base bíblica acima e tente outra alternativa — aqui você aprende sem pressa."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun AppealTabContent(
    item: LessonWithProgress,
    onOpenChurchLocator: () -> Unit,
    onCompleteLessonAndContinue: () -> Unit
) {
    val lesson = item.lesson
    val isCompleted = item.status == LessonStatus.CONCLUIDA

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .widthIn(max = 760.dp),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item(key = "appeal_card") {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(24.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
            ) {
                Column {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(175.dp)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.img_baptism_waters_1795851886309),
                            contentDescription = stringResource(R.string.cd_baptism_banner),
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        Box(
                            modifier = Modifier
                                .matchParentSize()
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color.Transparent, SanctuaryNavyDark.copy(alpha = 0.85f))
                                    )
                                )
                        )
                        Column(
                            modifier = Modifier
                                .align(Alignment.BottomStart)
                                .padding(18.dp)
                        ) {
                            Text(
                                text = "APELO DA AULA %02d • MARCOS 16:15–16".format(lesson.lessonNumber),
                                style = MaterialTheme.typography.labelSmall,
                                color = BurnishedGoldBright
                            )
                            Text(
                                text = lesson.appealHeadline,
                                style = MaterialTheme.typography.headlineSmall,
                                color = Color.White
                            )
                        }
                    }

                    Column(
                        modifier = Modifier.padding(20.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Text(
                            text = lesson.appealBody,
                            style = MaterialTheme.typography.bodyLarge,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surfaceContainerLow
                        ) {
                            Text(
                                text = "Deseja dar esse passo de fé? Encontre agora uma igreja cristã perto de você — qualquer comunidade cristã que professe Jesus como o Salvador do mundo e Rei de um Reino Eterno — e confira as próximas datas de batismo disponíveis.",
                                modifier = Modifier.padding(14.dp),
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Button(
                            onClick = onOpenChurchLocator,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(54.dp)
                                .testTag("appeal_baptism_cta_button"),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = MaterialTheme.colorScheme.primary,
                                contentColor = MaterialTheme.colorScheme.onPrimary
                            )
                        ) {
                            Icon(Icons.Filled.LocationOn, contentDescription = null, modifier = Modifier.size(20.dp))
                            Spacer(Modifier.width(8.dp))
                            Text(
                                text = stringResource(R.string.appeal_primary_cta),
                                style = MaterialTheme.typography.labelLarge
                            )
                        }

                        OutlinedButton(
                            onClick = onCompleteLessonAndContinue,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(52.dp)
                                .testTag("appeal_complete_lesson_button"),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(
                                1.5.dp,
                                if (isCompleted) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.secondary
                            )
                        ) {
                            Icon(
                                imageVector = if (isCompleted) Icons.Filled.BookmarkAdded else Icons.AutoMirrored.Filled.ArrowForward,
                                contentDescription = null,
                                tint = if (isCompleted) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.secondary,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(Modifier.width(8.dp))
                            Text(
                                text = when {
                                    lesson.lessonNumber == 28 && isCompleted -> stringResource(R.string.appeal_final_completed)
                                    isCompleted -> stringResource(R.string.appeal_completed_cta_fmt, lesson.lessonNumber)
                                    else -> stringResource(R.string.appeal_secondary_cta_fmt, lesson.lessonNumber)
                                },
                                color = if (isCompleted) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }
                }
            }
        }
    }
}
