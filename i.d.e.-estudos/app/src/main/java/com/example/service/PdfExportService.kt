package com.example.service

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import androidx.core.content.FileProvider
import com.example.data.model.StudyLesson
import java.io.File
import java.io.FileOutputStream

object PdfExportService {

    private const val COLOR_NAVY = 0xFF162A45.toInt()
    private const val COLOR_GOLD = 0xFFB47E27.toInt()
    private const val COLOR_OLIVE = 0xFF35634B.toInt()
    private const val COLOR_PARCHMENT = 0xFFFBF8F3.toInt()
    private const val COLOR_CARD = 0xFFF2EBDD.toInt()
    private const val COLOR_INK = 0xFF1E242E.toInt()
    private const val COLOR_MUTED = 0xFF556070.toInt()

    fun exportStudyGuidePdf(
        context: Context,
        lesson: StudyLesson,
        reflectionText: String
    ): Result<File> = runCatching {
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val file = File(dir, "IDE_Estudo_%02d_Guia.pdf".format(lesson.lessonNumber))

        val document = PdfDocument()
        val pageWidth = 595
        val pageHeight = 842
        val margin = 42f
        val contentWidth = (pageWidth - margin * 2).toInt()

        var pageNumber = 1
        var page = document.startPage(PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create())
        var canvas = page.canvas
        var y = 0f

        fun drawPageChrome(c: Canvas, isFirst: Boolean) {
            c.drawColor(COLOR_PARCHMENT)
            val borderPaint = Paint().apply {
                color = COLOR_GOLD
                style = Paint.Style.STROKE
                strokeWidth = 1.5f
            }
            c.drawRect(22f, 22f, pageWidth - 22f, pageHeight - 22f, borderPaint)

            if (isFirst) {
                val headerPaint = Paint().apply { color = COLOR_NAVY }
                c.drawRect(22f, 22f, pageWidth - 22f, 128f, headerPaint)
                val goldRule = Paint().apply { color = COLOR_GOLD }
                c.drawRect(22f, 124f, pageWidth - 22f, 128f, goldRule)

                val tagPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = 0xFFE5B664.toInt()
                    textSize = 10f
                    typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
                }
                c.drawText("I.D.E. — BOAS NOTÍCIAS  •  ECOSSISTEMA 1CONVITE", margin, 50f, tagPaint)

                val titlePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.WHITE
                    textSize = 16.5f
                    typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
                }
                val headerTitle = "Estudo %02d — %s".format(lesson.lessonNumber, lesson.title)
                val titleLayout = StaticLayout.Builder.obtain(headerTitle, 0, headerTitle.length, titlePaint, contentWidth)
                    .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                    .build()
                c.save()
                c.translate(margin, 60f)
                titleLayout.draw(c)
                c.restore()
            }

            val footerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = COLOR_MUTED
                textSize = 9f
                typeface = Typeface.SANS_SERIF
            }
            c.drawText(
                "I.D.E. (Identidade · Destino · Eternidade) • 1Convite • Página $pageNumber",
                margin,
                pageHeight - 32f,
                footerPaint
            )
        }

        fun ensureSpace(neededHeight: Float) {
            if (y + neededHeight > pageHeight - 54f) {
                document.finishPage(page)
                pageNumber++
                page = document.startPage(PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create())
                canvas = page.canvas
                drawPageChrome(canvas, false)
                y = 46f
            }
        }

        fun drawWrapped(
            text: String,
            size: Float,
            color: Int,
            bold: Boolean = false,
            serif: Boolean = false,
            italic: Boolean = false,
            indent: Float = 0f,
            spacingAfter: Float = 8f
        ) {
            val style = when {
                bold && italic -> Typeface.BOLD_ITALIC
                bold -> Typeface.BOLD
                italic -> Typeface.ITALIC
                else -> Typeface.NORMAL
            }
            val paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                this.color = color
                textSize = size
                typeface = Typeface.create(if (serif) Typeface.SERIF else Typeface.SANS_SERIF, style)
            }
            val width = (contentWidth - indent).toInt().coerceAtLeast(100)
            val layout = StaticLayout.Builder.obtain(text, 0, text.length, paint, width)
                .setLineSpacing(2.5f, 1.05f)
                .build()
            ensureSpace(layout.height + spacingAfter)
            canvas.save()
            canvas.translate(margin + indent, y)
            layout.draw(canvas)
            canvas.restore()
            y += layout.height + spacingAfter
        }

        drawPageChrome(canvas, true)
        y = 144f

        drawWrapped(
            "Bloco ${lesson.blockNumber}: ${lesson.blockTitle}",
            size = 10.5f,
            color = COLOR_GOLD,
            bold = true,
            spacingAfter = 4f
        )
        drawWrapped(
            "Base Bíblica: ${lesson.bibleReferences.joinToString("; ")}",
            size = 10f,
            color = COLOR_OLIVE,
            bold = true,
            spacingAfter = 14f
        )

        drawWrapped("1. Visão Geral da Aula", size = 13f, color = COLOR_NAVY, bold = true, serif = true, spacingAfter = 6f)
        drawWrapped(lesson.overview, size = 10.5f, color = COLOR_INK, spacingAfter = 14f)

        drawWrapped("2. Pilares Bíblicos desta Lição", size = 13f, color = COLOR_NAVY, bold = true, serif = true, spacingAfter = 8f)
        lesson.pillars.forEachIndexed { idx, pillar ->
            drawWrapped("${idx + 1}. ${pillar.title}", size = 11f, color = COLOR_NAVY, bold = true, spacingAfter = 3f)
            drawWrapped(pillar.body, size = 10.2f, color = COLOR_INK, indent = 12f, spacingAfter = 10f)
        }

        drawWrapped("3. Versículos para Meditação na Semana", size = 13f, color = COLOR_NAVY, bold = true, serif = true, spacingAfter = 8f)
        lesson.meditationVerses.forEach { verse ->
            drawWrapped("\"${verse.text}\"", size = 10.5f, color = COLOR_NAVY, serif = true, italic = true, indent = 10f, spacingAfter = 2f)
            drawWrapped("— ${verse.reference}", size = 9.5f, color = COLOR_GOLD, bold = true, indent = 10f, spacingAfter = 10f)
        }

        drawWrapped("4. Passo Prático de Fé", size = 13f, color = COLOR_NAVY, bold = true, serif = true, spacingAfter = 6f)
        drawWrapped(lesson.practicalStep, size = 10.5f, color = COLOR_INK, spacingAfter = 14f)

        if (reflectionText.isNotBlank()) {
            drawWrapped("5. Minha Reflexão Pessoal (Diário do Aluno)", size = 13f, color = COLOR_OLIVE, bold = true, serif = true, spacingAfter = 6f)
            drawWrapped(reflectionText, size = 10.2f, color = COLOR_INK, italic = true, indent = 8f, spacingAfter = 14f)
        }

        ensureSpace(78f)
        val boxPaint = Paint().apply { color = COLOR_CARD }
        canvas.drawRoundRect(RectF(margin, y, pageWidth - margin, y + 70f), 8f, 8f, boxPaint)
        y += 10f
        drawWrapped(
            "Convite da Graça (Marcos 16:15–16)",
            size = 10.5f,
            color = COLOR_NAVY,
            bold = true,
            indent = 10f,
            spacingAfter = 3f
        )
        drawWrapped(
            "Não existe nenhum impedimento entre você e Deus hoje. Basta crer de todo o coração e dar o passo público do batismo.",
            size = 9.5f,
            color = COLOR_INK,
            indent = 10f,
            spacingAfter = 4f
        )

        document.finishPage(page)
        FileOutputStream(file).use { out -> document.writeTo(out) }
        document.close()
        file
    }

    fun exportCertificatePdf(
        context: Context,
        studentName: String,
        completionDate: String
    ): Result<File> = runCatching {
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val file = File(dir, "Certificado_IDE_1Convite.pdf")

        val document = PdfDocument()
        val width = 842
        val height = 595
        val page = document.startPage(PdfDocument.PageInfo.Builder(width, height, 1).create())
        drawCertificateCanvas(page.canvas, width.toFloat(), height.toFloat(), studentName, completionDate)
        document.finishPage(page)

        FileOutputStream(file).use { out -> document.writeTo(out) }
        document.close()
        file
    }

    fun exportCertificatePng(
        context: Context,
        studentName: String,
        completionDate: String
    ): Result<File> = runCatching {
        val dir = File(context.cacheDir, "exports").apply { mkdirs() }
        val file = File(dir, "Certificado_IDE_1Convite.png")

        val width = 1684
        val height = 1190
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        canvas.scale(2f, 2f)
        drawCertificateCanvas(canvas, 842f, 595f, studentName, completionDate)

        FileOutputStream(file).use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        }
        bitmap.recycle()
        file
    }

    private fun drawCertificateCanvas(
        canvas: Canvas,
        w: Float,
        h: Float,
        studentName: String,
        completionDate: String
    ) {
        canvas.drawColor(COLOR_PARCHMENT)

        val outerBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_NAVY
            style = Paint.Style.STROKE
            strokeWidth = 6f
        }
        canvas.drawRect(24f, 24f, w - 24f, h - 24f, outerBorder)

        val innerBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_GOLD
            style = Paint.Style.STROKE
            strokeWidth = 2f
        }
        canvas.drawRect(36f, 36f, w - 36f, h - 36f, innerBorder)

        // Gold top emblem ribbon
        val badgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = COLOR_NAVY }
        canvas.drawRoundRect(RectF(w / 2f - 130f, 56f, w / 2f + 130f, 86f), 15f, 15f, badgePaint)

        val centerLabel = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = 0xFFE5B664.toInt()
            textSize = 11f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            letterSpacing = 0.14f
        }
        canvas.drawText("I.D.E. — BOAS NOTÍCIAS", w / 2f, 75f, centerLabel)

        val certTitle = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_NAVY
            textSize = 36f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
        }
        canvas.drawText("Certificado de Conclusão", w / 2f, 146f, certTitle)

        val subtitle = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_GOLD
            textSize = 13f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            letterSpacing = 0.12f
        }
        canvas.drawText("IDENTIDADE  •  DESTINO  •  ETERNIDADE", w / 2f, 174f, subtitle)

        val intro = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_MUTED
            textSize = 14f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.SANS_SERIF
        }
        canvas.drawText("Certificamos com alegria que", w / 2f, 224f, intro)

        val namePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_NAVY
            textSize = 32f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD_ITALIC)
        }
        val displayName = studentName.ifBlank { "Estudante do Reino" }
        canvas.drawText(displayName, w / 2f, 274f, namePaint)

        val goldLine = Paint().apply {
            color = COLOR_GOLD
            strokeWidth = 1.6f
        }
        canvas.drawLine(w / 2f - 210f, 290f, w / 2f + 210f, 290f, goldLine)

        val bodyPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_INK
            textSize = 14.5f
            typeface = Typeface.SANS_SERIF
        }
        val bodyText = "concluiu com êxito a trilha completa de 28 estudos bíblicos de Gênesis ao Apocalipse no módulo I.D.E. (Identidade · Destino · Eternidade) — Podcast I.D.E. — Boas Notícias, celebrando a Graça de Cristo e a esperança do Reino Eterno."
        val bodyLayout = StaticLayout.Builder.obtain(bodyText, 0, bodyText.length, bodyPaint, 620)
            .setAlignment(Layout.Alignment.ALIGN_CENTER)
            .setLineSpacing(4f, 1.15f)
            .build()
        canvas.save()
        canvas.translate((w - 620f) / 2f, 314f)
        bodyLayout.draw(canvas)
        canvas.restore()

        // Seal circle in bottom center
        val sealFill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = COLOR_GOLD }
        val sealRing = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_NAVY
            style = Paint.Style.STROKE
            strokeWidth = 2.5f
        }
        canvas.drawCircle(w / 2f, 476f, 44f, sealFill)
        canvas.drawCircle(w / 2f, 476f, 38f, sealRing)
        val sealText = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textSize = 14f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
        }
        canvas.drawText("28/28", w / 2f, 474f, sealText)
        val sealSub = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textSize = 9.5f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        canvas.drawText("SELO I.D.E.", w / 2f, 490f, sealSub)

        // Left & right signature lines
        val sigLine = Paint().apply {
            color = COLOR_NAVY
            strokeWidth = 1.2f
        }
        val sigLabel = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_NAVY
            textSize = 12f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        val sigSub = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = COLOR_MUTED
            textSize = 10.5f
            textAlign = Paint.Align.CENTER
            typeface = Typeface.SANS_SERIF
        }

        // Left: Date
        canvas.drawLine(90f, 488f, 310f, 488f, sigLine)
        canvas.drawText(completionDate, 200f, 478f, sigLabel)
        canvas.drawText("Data de Conclusão", 200f, 506f, sigSub)

        // Right: 1Convite signature
        canvas.drawLine(w - 310f, 488f, w - 90f, 488f, sigLine)
        canvas.drawText("Projeto 1Convite • I.D.E.", w - 200f, 478f, sigLabel)
        canvas.drawText("1convite.com.br • Boas Notícias", w - 200f, 506f, sigSub)
    }

    fun shareFile(context: Context, file: File, mimeType: String, chooserTitle: String) {
        val uri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            file
        )
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, chooserTitle))
    }
}
