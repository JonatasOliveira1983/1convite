package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AutoStories
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.outlined.EditNote
import androidx.compose.material.icons.outlined.RadioButtonUnchecked
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.curriculum.IdeCurriculum
import com.example.data.model.LessonStatus
import com.example.data.model.LessonWithProgress
import com.example.data.model.StudyBlock
import com.example.ui.theme.BurnishedGoldBright
import com.example.ui.theme.SanctuaryNavy
import com.example.ui.theme.SanctuaryNavyDark

@Composable
fun TrailScreen(
    lessons: List<LessonWithProgress>,
    lastOpenedLesson: Int,
    onLessonClick: (Int) -> Unit,
    onOpenBaptismClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    var selectedBlock by rememberSaveable { mutableIntStateOf(0) } // 0 = All
    var searchQuery by rememberSaveable { mutableStateOf("") }
    var showSearch by rememberSaveable { mutableStateOf(false) }

    val completedCount = remember(lessons) { lessons.count { it.status == LessonStatus.CONCLUIDA } }
    val progressFraction = completedCount / 28f

    val nextSuggestedLesson = remember(lessons, lastOpenedLesson) {
        lessons.firstOrNull { it.lesson.lessonNumber == lastOpenedLesson && it.status != LessonStatus.CONCLUIDA }
            ?: lessons.firstOrNull { it.status == LessonStatus.EM_ANDAMENTO }
            ?: lessons.firstOrNull { it.status == LessonStatus.NAO_INICIADA }
            ?: lessons.first()
    }

    val filteredLessons = remember(lessons, selectedBlock, searchQuery) {
        lessons.filter { item ->
            val matchesBlock = selectedBlock == 0 || item.lesson.blockNumber == selectedBlock
            val q = searchQuery.trim()
            val matchesSearch = q.isEmpty() ||
                item.lesson.title.contains(q, ignoreCase = true) ||
                item.lesson.summary.contains(q, ignoreCase = true) ||
                item.lesson.bibleReferences.any { it.contains(q, ignoreCase = true) } ||
                item.lesson.lessonNumber.toString() == q
            matchesBlock && matchesSearch
        }
    }

    val blocksToShow = remember(selectedBlock, filteredLessons) {
        val activeBlocks = filteredLessons.map { it.lesson.blockNumber }.toSet()
        IdeCurriculum.blocks.filter { block ->
            (selectedBlock == 0 || block.blockNumber == selectedBlock) && block.blockNumber in activeBlocks
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.TopCenter
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .widthIn(max = 760.dp),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Hero Editorial Banner
            item(key = "hero_banner") {
                HeroJourneyCard(
                    completedCount = completedCount,
                    progressFraction = progressFraction,
                    nextLesson = nextSuggestedLesson,
                    showSearch = showSearch,
                    onToggleSearch = {
                        showSearch = !showSearch
                        if (!showSearch) searchQuery = ""
                    },
                    onContinueClick = { onLessonClick(nextSuggestedLesson.lesson.lessonNumber) }
                )
            }

            // Expandable Search Field
            item(key = "search_bar") {
                AnimatedVisibility(visible = showSearch) {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("trail_search_input"),
                        placeholder = { Text("Buscar por tema, livro bíblico ou aula (1–28)...") },
                        leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                        trailingIcon = {
                            if (searchQuery.isNotEmpty()) {
                                IconButton(onClick = { searchQuery = "" }) {
                                    Icon(Icons.Filled.Close, contentDescription = "Limpar busca")
                                }
                            }
                        },
                        singleLine = true,
                        shape = RoundedCornerShape(16.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = MaterialTheme.colorScheme.surface,
                            unfocusedContainerColor = MaterialTheme.colorScheme.surface
                        )
                    )
                }
            }

            // Block Filter Row
            item(key = "block_filters") {
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    contentPadding = PaddingValues(vertical = 2.dp)
                ) {
                    item {
                        FilterChip(
                            selected = selectedBlock == 0,
                            onClick = { selectedBlock = 0 },
                            modifier = Modifier.testTag("filter_block_all"),
                            label = { Text(stringResource(R.string.all_blocks_filter)) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = MaterialTheme.colorScheme.primary,
                                selectedLabelColor = MaterialTheme.colorScheme.onPrimary
                            )
                        )
                    }
                    items(IdeCurriculum.blocks, key = { it.blockNumber }) { block ->
                        val blockDone = lessons.count {
                            it.lesson.blockNumber == block.blockNumber && it.status == LessonStatus.CONCLUIDA
                        }
                        FilterChip(
                            selected = selectedBlock == block.blockNumber,
                            onClick = { selectedBlock = block.blockNumber },
                            modifier = Modifier.testTag("filter_block_${block.blockNumber}"),
                            label = { Text("Bloco ${block.blockNumber} ($blockDone/7)") },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = MaterialTheme.colorScheme.primary,
                                selectedLabelColor = MaterialTheme.colorScheme.onPrimary
                            )
                        )
                    }
                }
            }

            // Empty search result guard
            if (blocksToShow.isEmpty()) {
                item(key = "empty_search") {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                    ) {
                        Column(
                            modifier = Modifier.padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Icon(
                                imageVector = Icons.Filled.MenuBook,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.secondary,
                                modifier = Modifier.size(36.dp)
                            )
                            Spacer(Modifier.height(8.dp))
                            Text(
                                "Nenhum estudo encontrado para \"$searchQuery\".",
                                style = MaterialTheme.typography.titleMedium
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(
                                "Tente pesquisar por Gênesis, Graça, Batismo, Espírito ou Apocalipse.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // Grouped 4 Blocks x 7 Lessons
            blocksToShow.forEach { block ->
                val blockLessons = filteredLessons.filter { it.lesson.blockNumber == block.blockNumber }
                val blockCompleted = lessons.count {
                    it.lesson.blockNumber == block.blockNumber && it.status == LessonStatus.CONCLUIDA
                }
                item(key = "block_header_${block.blockNumber}") {
                    BlockHeaderSection(block = block, completedInBlock = blockCompleted)
                }
                items(blockLessons, key = { "lesson_${it.lesson.lessonNumber}" }) { item ->
                    LessonCard(
                        item = item,
                        onClick = { onLessonClick(item.lesson.lessonNumber) }
                    )
                }
            }

            // Gentle permanent Baptism & 1Convite Banner at bottom of trail
            item(key = "trail_footer_appeal") {
                TrailGraceBanner(onOpenBaptismClick = onOpenBaptismClick)
            }

            item { Spacer(Modifier.height(12.dp)) }
        }
    }
}

@Composable
private fun HeroJourneyCard(
    completedCount: Int,
    progressFraction: Float,
    nextLesson: LessonWithProgress,
    showSearch: Boolean,
    onToggleSearch: () -> Unit,
    onContinueClick: () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(24.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
    ) {
        Box(modifier = Modifier.fillMaxWidth()) {
            Image(
                painter = painterResource(id = R.drawable.img_hero_kingdom_1795851883437),
                contentDescription = stringResource(R.string.cd_hero_banner),
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(268.dp)
            )
            Box(
                modifier = Modifier
                    .matchParentSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                SanctuaryNavyDark.copy(alpha = 0.72f),
                                SanctuaryNavy.copy(alpha = 0.88f),
                                SanctuaryNavyDark.copy(alpha = 0.96f)
                            )
                        )
                    )
            )
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        color = BurnishedGoldBright.copy(alpha = 0.2f),
                        shape = RoundedCornerShape(50),
                        border = BorderStroke(1.dp, BurnishedGoldBright.copy(alpha = 0.55f))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Headphones,
                                contentDescription = null,
                                tint = BurnishedGoldBright,
                                modifier = Modifier.size(14.dp)
                            )
                            Text(
                                text = "I.D.E. — Boas Notícias • 1Convite",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.White
                            )
                        }
                    }

                    IconButton(
                        onClick = onToggleSearch,
                        modifier = Modifier.testTag("toggle_search_button")
                    ) {
                        Icon(
                            imageVector = if (showSearch) Icons.Filled.Close else Icons.Filled.Search,
                            contentDescription = "Buscar estudos",
                            tint = Color.White
                        )
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = "Identidade · Destino · Eternidade",
                        style = MaterialTheme.typography.headlineMedium,
                        color = Color.White
                    )
                    Text(
                        text = stringResource(R.string.hero_tagline),
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.86f)
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Sua caminhada sem pressa",
                            style = MaterialTheme.typography.labelMedium,
                            color = BurnishedGoldBright
                        )
                        Text(
                            text = "$completedCount / 28 concluídos",
                            style = MaterialTheme.typography.labelMedium,
                            color = Color.White
                        )
                    }
                    LinearProgressIndicator(
                        progress = { progressFraction },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(7.dp)
                            .clip(RoundedCornerShape(50)),
                        color = BurnishedGoldBright,
                        trackColor = Color.White.copy(alpha = 0.22f)
                    )
                }

                Button(
                    onClick = onContinueClick,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                        .testTag("hero_continue_button"),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = BurnishedGoldBright,
                        contentColor = SanctuaryNavyDark
                    )
                ) {
                    Icon(
                        imageVector = Icons.Filled.PlayArrow,
                        contentDescription = null,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = if (completedCount == 0 && nextLesson.status == LessonStatus.NAO_INICIADA) {
                            stringResource(R.string.start_journey_label)
                        } else {
                            "Continuar Estudo %02d — %s".format(
                                nextLesson.lesson.lessonNumber,
                                nextLesson.lesson.title.substringBefore(":")
                            )
                        },
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        style = MaterialTheme.typography.labelLarge
                    )
                }
            }
        }
    }
}

@Composable
private fun BlockHeaderSection(
    block: StudyBlock,
    completedInBlock: Int
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 10.dp, bottom = 2.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "BLOCO ${block.blockNumber} • ESTUDOS ${block.lessonRange.first} A ${block.lessonRange.last}",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.secondary,
                fontWeight = FontWeight.Bold
            )
            Surface(
                color = if (completedInBlock == 7) {
                    MaterialTheme.colorScheme.tertiaryContainer
                } else {
                    MaterialTheme.colorScheme.surfaceContainerHigh
                },
                shape = RoundedCornerShape(50)
            ) {
                Text(
                    text = "$completedInBlock/7",
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp),
                    style = MaterialTheme.typography.labelSmall,
                    color = if (completedInBlock == 7) {
                        MaterialTheme.colorScheme.onTertiaryContainer
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    }
                )
            }
        }
        Text(
            text = block.title,
            style = MaterialTheme.typography.headlineSmall,
            color = MaterialTheme.colorScheme.onBackground
        )
        Text(
            text = block.subtitle,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun LessonCard(
    item: LessonWithProgress,
    onClick: () -> Unit
) {
    val lesson = item.lesson
    val isCompleted = item.status == LessonStatus.CONCLUIDA
    val isInProgress = item.status == LessonStatus.EM_ANDAMENTO

    val borderColor = when (item.status) {
        LessonStatus.CONCLUIDA -> MaterialTheme.colorScheme.tertiary.copy(alpha = 0.45f)
        LessonStatus.EM_ANDAMENTO -> MaterialTheme.colorScheme.secondary.copy(alpha = 0.55f)
        LessonStatus.NAO_INICIADA -> MaterialTheme.colorScheme.outlineVariant
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("lesson_card_${lesson.lessonNumber}")
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, borderColor),
        elevation = CardDefaults.cardElevation(defaultElevation = if (isInProgress) 2.dp else 0.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
            verticalAlignment = Alignment.Top
        ) {
            // Number Medallion
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(
                        when (item.status) {
                            LessonStatus.CONCLUIDA -> MaterialTheme.colorScheme.tertiary
                            LessonStatus.EM_ANDAMENTO -> MaterialTheme.colorScheme.secondary
                            LessonStatus.NAO_INICIADA -> MaterialTheme.colorScheme.primaryContainer
                        }
                    ),
                contentAlignment = Alignment.Center
            ) {
                if (isCompleted) {
                    Icon(
                        imageVector = Icons.Filled.CheckCircle,
                        contentDescription = stringResource(R.string.status_completed),
                        tint = MaterialTheme.colorScheme.onTertiary,
                        modifier = Modifier.size(22.dp)
                    )
                } else {
                    Text(
                        text = "%02d".format(lesson.lessonNumber),
                        style = MaterialTheme.typography.titleSmall,
                        color = if (isInProgress) {
                            MaterialTheme.colorScheme.onSecondary
                        } else {
                            MaterialTheme.colorScheme.onPrimaryContainer
                        }
                    )
                }
            }

            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StatusBadge(status = item.status)
                    Text(
                        text = lesson.bibleReferences.firstOrNull().orEmpty(),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.secondary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                Text(
                    text = lesson.title,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurface
                )

                Text(
                    text = lesson.summary,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )

                Row(
                    modifier = Modifier.padding(top = 2.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    MiniMetaTag(icon = Icons.Filled.Headphones, label = "Podcast")
                    MiniMetaTag(icon = Icons.Filled.AutoStories, label = "Guia PDF")
                    if (item.reflectionText.isNotBlank()) {
                        MiniMetaTag(icon = Icons.Outlined.EditNote, label = "No Diário")
                    }
                }
            }
        }
    }
}

@Composable
private fun StatusBadge(status: LessonStatus) {
    val (label, bg, fg, icon) = when (status) {
        LessonStatus.CONCLUIDA -> Quadruple(
            stringResource(R.string.status_completed),
            MaterialTheme.colorScheme.tertiaryContainer,
            MaterialTheme.colorScheme.onTertiaryContainer,
            Icons.Filled.CheckCircle
        )
        LessonStatus.EM_ANDAMENTO -> Quadruple(
            stringResource(R.string.status_in_progress),
            MaterialTheme.colorScheme.secondaryContainer,
            MaterialTheme.colorScheme.onSecondaryContainer,
            Icons.Filled.Schedule
        )
        LessonStatus.NAO_INICIADA -> Quadruple(
            stringResource(R.string.status_not_started),
            MaterialTheme.colorScheme.surfaceContainerHigh,
            MaterialTheme.colorScheme.onSurfaceVariant,
            Icons.Outlined.RadioButtonUnchecked
        )
    }
    Surface(color = bg, shape = RoundedCornerShape(50)) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(12.dp))
            Text(text = label, style = MaterialTheme.typography.labelSmall, color = fg)
        }
    }
}

@Composable
private fun MiniMetaTag(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.size(13.dp)
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun TrailGraceBanner(onOpenBaptismClick: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 6.dp),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.2f))
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = "Deseja dar o passo do batismo?",
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.onPrimaryContainer
            )
            Text(
                text = "Não existe nenhum impedimento entre você e Deus hoje (Marcos 16:15–16). Encontre uma igreja cristã perto de você ou visite o Marco Zero em São Paulo.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.85f)
            )
            Button(
                onClick = onOpenBaptismClick,
                modifier = Modifier
                    .padding(top = 4.dp)
                    .testTag("trail_find_church_button"),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Buscar igreja cristã perto de mim")
                Spacer(Modifier.width(6.dp))
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(18.dp))
            }
        }
    }
}

private data class Quadruple<A, B, C, D>(val first: A, val second: B, val third: C, val fourth: D)
