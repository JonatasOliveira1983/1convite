package com.example.service

import com.example.data.model.ChristianChurch
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.net.URLEncoder
import java.util.concurrent.TimeUnit
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

data class ChurchSearchResult(
    val originLabel: String,
    val originLat: Double,
    val originLon: Double,
    val churches: List<ChristianChurch>,
    val isLiveOsmResults: Boolean
)

class ChurchLocatorService {

    companion object {
        // Marco Zero do Projeto 1Convite / I.D.E.
        const val MARCO_ZERO_LAT = -23.7042
        const val MARCO_ZERO_LON = -46.7628

        val marcoZeroChurch = ChristianChurch(
            id = "marco_zero_iasd_parque_claudia",
            name = "IASD Parque Cláudia",
            denominationOrNote = "Marco Zero do Projeto I.D.E. • Comunidade Cristã",
            address = "Parque Cláudia — Zona Sul de São Paulo, SP",
            latitude = MARCO_ZERO_LAT,
            longitude = MARCO_ZERO_LON,
            distanceKm = 0.0,
            nextBaptismInfo = "Celebrações batismais mensais • Agendamento pastoral aberto",
            pastoralContact = "1convite.com.br • Recepção Pastoral Parque Cláudia",
            isMarcoZero = true
        )

        private val curatedSouthZoneChurches = listOf(
            marcoZeroChurch,
            ChristianChurch(
                id = "curated_jardim_angela",
                name = "Comunidade Cristã do Jardim Ângela",
                denominationOrNote = "Igreja Cristã — Evangelho da Graça",
                address = "Estrada do M'Boi Mirim — Zona Sul, São Paulo, SP",
                latitude = -23.6948,
                longitude = -46.7714,
                distanceKm = 1.4,
                nextBaptismInfo = "Próximas datas aos sábados e domingos • Consultar secretaria",
                pastoralContact = "Secretaria Pastoral Local • 1Convite"
            ),
            ChristianChurch(
                id = "curated_capao_redondo",
                name = "Igreja Cristã da Graça — Capão Redondo",
                denominationOrNote = "Comunidade Cristã Evangélica",
                address = "Av. Comendador Sant'Anna — Capão Redondo, São Paulo, SP",
                latitude = -23.6695,
                longitude = -46.7796,
                distanceKm = 4.2,
                nextBaptismInfo = "Batismos abertos mensalmente • Sem pré-requisitos burocráticos",
                pastoralContact = "Acolhimento Batismal • Zona Sul SP"
            ),
            ChristianChurch(
                id = "curated_santo_amaro",
                name = "Igreja Cristã Central de Santo Amaro",
                denominationOrNote = "Comunidade Cristã Histórica",
                address = "Largo Treze de Maio — Santo Amaro, São Paulo, SP",
                latitude = -23.6524,
                longitude = -46.7098,
                distanceKm = 7.9,
                nextBaptismInfo = "Consulte calendário quinzenal de batismos",
                pastoralContact = "Coordenação Pastoral Santo Amaro"
            )
        )
    }

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(12, TimeUnit.SECONDS)
        .build()

    fun getDefaultMarcoZeroList(): ChurchSearchResult {
        return ChurchSearchResult(
            originLabel = "Marco Zero: Parque Cláudia — Zona Sul de São Paulo, SP",
            originLat = MARCO_ZERO_LAT,
            originLon = MARCO_ZERO_LON,
            churches = curatedSouthZoneChurches,
            isLiveOsmResults = false
        )
    }

    suspend fun searchByCep(rawCep: String, radiusKm: Int): Result<ChurchSearchResult> =
        withContext(Dispatchers.IO) {
            runCatching {
                val digits = rawCep.filter { it.isDigit() }
                require(digits.length == 8) { "Informe um CEP válido com 8 dígitos." }

                val viaCepReq = Request.Builder()
                    .url("https://viacep.com.br/ws/$digits/json/")
                    .header("User-Agent", "IDEEstudosAndroid/1.0 (1convite.com.br)")
                    .build()
                val viaCepBody = client.newCall(viaCepReq).execute().use { resp ->
                    if (!resp.isSuccessful) error("Não foi possível consultar o CEP agora.")
                    resp.body?.string().orEmpty()
                }
                val viaCepJson = JSONObject(viaCepBody)
                if (viaCepJson.optBoolean("erro", false)) {
                    error("CEP não encontrado. Verifique os números digitados.")
                }

                val logradouro = viaCepJson.optString("logradouro")
                val bairro = viaCepJson.optString("bairro")
                val localidade = viaCepJson.optString("localidade")
                val uf = viaCepJson.optString("uf")
                val readableOrigin = listOf(bairro, localidade, uf).filter { it.isNotBlank() }.joinToString(", ")

                val queryText = listOf(logradouro, bairro, localidade, uf, "Brasil")
                    .filter { it.isNotBlank() }
                    .joinToString(", ")
                val encoded = URLEncoder.encode(queryText, "UTF-8")
                val nomReq = Request.Builder()
                    .url("https://nominatim.openstreetmap.org/search?q=$encoded&format=json&limit=1")
                    .header("User-Agent", "IDEEstudosAndroid/1.0 (1convite.com.br)")
                    .build()
                val nomBody = client.newCall(nomReq).execute().use { resp ->
                    if (!resp.isSuccessful) error("Não foi possível localizar as coordenadas do CEP.")
                    resp.body?.string().orEmpty()
                }
                val nomArray = org.json.JSONArray(nomBody)
                if (nomArray.length() == 0) {
                    error("Não encontramos coordenadas para $readableOrigin.")
                }
                val first = nomArray.getJSONObject(0)
                val lat = first.getString("lat").toDouble()
                val lon = first.getString("lon").toDouble()

                queryNearbyChristianChurches(
                    lat = lat,
                    lon = lon,
                    radiusKm = radiusKm,
                    originLabel = "CEP ${digits.substring(0, 5)}-${digits.substring(5)} ($readableOrigin)"
                )
            }
        }

    suspend fun searchByCoordinates(
        lat: Double,
        lon: Double,
        radiusKm: Int,
        originLabel: String = "Sua localização atual (GPS)"
    ): Result<ChurchSearchResult> = withContext(Dispatchers.IO) {
        runCatching {
            queryNearbyChristianChurches(lat, lon, radiusKm, originLabel)
        }
    }

    private fun queryNearbyChristianChurches(
        lat: Double,
        lon: Double,
        radiusKm: Int,
        originLabel: String
    ): ChurchSearchResult {
        val radiusMeters = radiusKm * 1000
        val overpassQuery = """
            [out:json][timeout:12];
            (
              node["amenity"="place_of_worship"]["religion"="christian"](around:$radiusMeters,$lat,$lon);
              way["amenity"="place_of_worship"]["religion"="christian"](around:$radiusMeters,$lat,$lon);
            );
            out center 25;
        """.trimIndent()

        val found = mutableListOf<ChristianChurch>()
        var liveSuccess = false

        try {
            val body = ("data=" + URLEncoder.encode(overpassQuery, "UTF-8"))
                .toRequestBody("application/x-www-form-urlencoded".toMediaType())
            val req = Request.Builder()
                .url("https://overpass-api.de/api/interpreter")
                .header("User-Agent", "IDEEstudosAndroid/1.0 (1convite.com.br)")
                .post(body)
                .build()

            client.newCall(req).execute().use { resp ->
                if (resp.isSuccessful) {
                    val jsonStr = resp.body?.string().orEmpty()
                    val elements = JSONObject(jsonStr).optJSONArray("elements")
                    if (elements != null) {
                        liveSuccess = true
                        for (i in 0 until elements.length()) {
                            val el = elements.getJSONObject(i)
                            val tags = el.optJSONObject("tags") ?: continue
                            val name = tags.optString("name").trim()
                            if (name.isBlank()) continue
                            val center = el.optJSONObject("center")
                            val cLat = el.optDouble("lat", center?.optDouble("lat", Double.NaN) ?: Double.NaN)
                            val cLon = el.optDouble("lon", center?.optDouble("lon", Double.NaN) ?: Double.NaN)
                            if (cLat.isNaN() || cLon.isNaN()) continue

                            val denom = tags.optString("denomination")
                                .replace("_", " ")
                                .replaceFirstChar { it.uppercase() }
                                .ifBlank { "Comunidade Cristã" }
                            val street = tags.optString("addr:street")
                            val number = tags.optString("addr:housenumber")
                            val suburb = tags.optString("addr:suburb")
                            val city = tags.optString("addr:city")
                            val address = listOf(
                                listOf(street, number).filter { it.isNotBlank() }.joinToString(", "),
                                suburb,
                                city
                            ).filter { it.isNotBlank() }.joinToString(" • ")
                                .ifBlank { "Região próxima a $originLabel" }

                            val phone = tags.optString("phone")
                                .ifBlank { tags.optString("contact:phone") }
                                .ifBlank { "Contato via recepção local / 1Convite" }

                            val dist = haversineKm(lat, lon, cLat, cLon)
                            found.add(
                                ChristianChurch(
                                    id = "osm_${el.optLong("id")}",
                                    name = name,
                                    denominationOrNote = denom,
                                    address = address,
                                    latitude = cLat,
                                    longitude = cLon,
                                    distanceKm = dist,
                                    nextBaptismInfo = "Consultar próximas datas de batismo diretamente com a comunidade",
                                    pastoralContact = phone
                                )
                            )
                        }
                    }
                }
            }
        } catch (_: Exception) {
            liveSuccess = false
        }

        // Always keep Marco Zero included with exact distance from user's origin
        val marcoWithDistance = marcoZeroChurch.copy(
            distanceKm = haversineKm(lat, lon, MARCO_ZERO_LAT, MARCO_ZERO_LON)
        )

        val combined = if (found.isNotEmpty()) {
            val sortedLive = found.distinctBy { it.name.lowercase() }.sortedBy { it.distanceKm }.take(14)
            listOf(marcoWithDistance) + sortedLive.filterNot { it.name.contains("Parque Cláudia", ignoreCase = true) }
        } else {
            curatedSouthZoneChurches.map { church ->
                church.copy(distanceKm = haversineKm(lat, lon, church.latitude, church.longitude))
            }.sortedBy { if (it.isMarcoZero) -1.0 else it.distanceKm }
        }

        return ChurchSearchResult(
            originLabel = originLabel,
            originLat = lat,
            originLon = lon,
            churches = combined,
            isLiveOsmResults = liveSuccess && found.isNotEmpty()
        )
    }

    private fun haversineKm(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val earthRadius = 6371.0
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2).pow(2) +
            cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2).pow(2)
        val c = 2 * atan2(sqrt(a), sqrt(1 - a))
        return earthRadius * c
    }
}
