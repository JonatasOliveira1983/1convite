package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.local.StudentProfileEntity
import com.example.ui.theme.BurnishedGold
import com.example.ui.theme.ParchmentBackground
import com.example.ui.theme.SanctuaryNavy

@Composable
fun CertificateScreen(
    completedCount: Int,
    profile: StudentProfileEntity,
    formattedDate: String,
    onSaveName: (String) -> Unit,
    onExportPdf: () -> Unit,
    onShareImage: () -> Unit,
    onContinueStudies: () -> Unit,
    modifier: Modifier = Modifier
) {
    val isUnlocked = completedCount >= 28
    var nameDraft by rememberSaveable { mutableStateOf(profile.fullName) }

    LaunchedEffect(profile.fullName) {
        if (nameDraft.isBlank() && profile.fullName.isNotBlank()) {
            nameDraft = profile.fullName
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
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item(key = "cert_header") {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = stringResource(R.string.certificate_title),
                        style = MaterialTheme.typography.headlineLarge,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(
                        text = stringResource(R.string.certificate_subtitle),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            // Progress Status Card
            item(key = "cert_progress") {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = if (isUnlocked) {
                            MaterialTheme.colorScheme.tertiaryContainer
                        } else {
                            MaterialTheme.colorScheme.surface
                        }
                    ),
                    border = BorderStroke(
                        1.dp,
                        if (isUnlocked) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.outlineVariant
                    )
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(
                                imageVector = if (isUnlocked) Icons.Filled.Verified else Icons.Filled.Lock,
                                contentDescription = null,
                                tint = if (isUnlocked) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.secondary,
                                modifier = Modifier.size(26.dp)
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = if (isUnlocked) {
                                        "Certificado 28/28 Liberado!"
                                    } else {
                                        "Progresso: $completedCount de 28 estudos concluídos"
                                    },
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Text(
                                    text = if (isUnlocked) {
                                        "Você concluiu toda a trilha de Gênesis ao Apocalipse. Baixe em PDF ou compartilhe como imagem!"
                                    } else {
                                        "Faltam ${28 - completedCount} estudos para liberar automaticamente o download do seu certificado — siga no seu ritmo, sem pressa."
                                    },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        LinearProgressIndicator(
                            progress = { (completedCount / 28f).coerceIn(0f, 1f) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(RoundedCornerShape(50)),
                            color = if (isUnlocked) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.secondary
                        )

                        if (!isUnlocked) {
                            OutlinedButton(
                                onClick = onContinueStudies,
                                modifier = Modifier.testTag("certificate_continue_studies_button"),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("Continuar minha trilha")
                                Spacer(Modifier.width(6.dp))
                                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(16.dp))
                            }
                        }
                    }
                }
            }

            // Student Full Name Form
            item(key = "cert_name_form") {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = stringResource(R.string.certificate_name_label),
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            OutlinedTextField(
                                value = nameDraft,
                                onValueChange = { nameDraft = it },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("certificate_name_input"),
                                placeholder = { Text("Ex: Maria Clara de Oliveira") },
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedContainerColor = MaterialTheme.colorScheme.background,
                                    unfocusedContainerColor = MaterialTheme.colorScheme.background
                                )
                            )
                            Button(
                                onClick = { onSaveName(nameDraft) },
                                modifier = Modifier
                                    .height(54.dp)
                                    .testTag("certificate_save_name_button"),
                                shape = RoundedCornerShape(14.dp)
                            ) {
                                Icon(Icons.Filled.Save, contentDescription = "Salvar nome")
                            }
                        }
                    }
                }
            }

            // Live Ceremonial Certificate Preview
            item(key = "cert_preview") {
                CeremonialCertificatePreview(
                    studentName = nameDraft.ifBlank { profile.fullName.ifBlank { "Seu Nome Completo" } },
                    completionDate = formattedDate,
                    isUnlocked = isUnlocked
                )
            }

            // Export Actions
            item(key = "cert_actions") {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onExportPdf,
                        enabled = isUnlocked,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .testTag("certificate_export_pdf_button"),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = MaterialTheme.colorScheme.primary
                        )
                    ) {
                        Icon(Icons.Filled.Download, contentDescription = null, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(stringResource(R.string.certificate_export_pdf))
                    }

                    OutlinedButton(
                        onClick = onShareImage,
                        enabled = isUnlocked,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .testTag("certificate_share_png_button"),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Icon(Icons.Filled.Share, contentDescription = null, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(stringResource(R.string.certificate_share_image))
                    }
                }
            }

            item { Spacer(Modifier.height(12.dp)) }
        }
    }
}

@Composable
private fun CeremonialCertificatePreview(
    studentName: String,
    completionDate: String,
    isUnlocked: Boolean
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = ParchmentBackground),
        border = BorderStroke(2.5.dp, SanctuaryNavy),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(10.dp)
        ) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = ParchmentBackground,
                border = BorderStroke(1.2.dp, BurnishedGold)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.img_certificate_banner_1795851887494),
                        contentDescription = stringResource(R.string.cd_certificate_ornament),
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(110.dp)
                            .clip(RoundedCornerShape(10.dp))
                    )

                    Text(
                        text = "CERTIFICADO DE CONCLUSÃO",
                        style = MaterialTheme.typography.labelMedium,
                        color = BurnishedGold,
                        fontWeight = FontWeight.Bold
                    )

                    Text(
                        text = "I.D.E. — Boas Notícias",
                        style = MaterialTheme.typography.headlineSmall,
                        color = SanctuaryNavy,
                        textAlign = TextAlign.Center
                    )

                    Text(
                        text = "Certificamos que",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF535D6C)
                    )

                    Text(
                        text = studentName,
                        style = MaterialTheme.typography.headlineMedium.copy(fontStyle = FontStyle.Italic),
                        color = SanctuaryNavy,
                        textAlign = TextAlign.Center
                    )

                    HorizontalDivider(
                        modifier = Modifier.width(200.dp),
                        thickness = 1.dp,
                        color = BurnishedGold
                    )

                    Text(
                        text = "concluiu a trilha completa de 28 estudos bíblicos de Gênesis ao Apocalipse — Identidade · Destino · Eternidade — celebrando a Graça de Cristo e a esperança do Reino Eterno.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF1A212C),
                        textAlign = TextAlign.Center
                    )

                    Spacer(Modifier.height(4.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = completionDate,
                                style = MaterialTheme.typography.labelSmall,
                                color = SanctuaryNavy,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "Data",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFF535D6C)
                            )
                        }

                        Surface(
                            shape = CircleShape,
                            color = if (isUnlocked) BurnishedGold else Color(0xFFBDB4A5),
                            modifier = Modifier.size(54.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        text = "28/28",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = Color.White,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Text(
                                        text = "I.D.E.",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = Color.White
                                    )
                                }
                            }
                        }

                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = "Projeto 1Convite",
                                style = MaterialTheme.typography.labelSmall,
                                color = SanctuaryNavy,
                                fontWeight = FontWeight.Bold
                            )
                            Text(
                                text = "1convite.com.br",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFF535D6C)
                            )
                        }
                    }
                }
            }
        }
    }
}
