package com.example.data.curriculum

import com.example.data.model.DialogueLine
import com.example.data.model.MeditationVerse
import com.example.data.model.PodcastSpeaker
import com.example.data.model.QuizQuestion
import com.example.data.model.StudyLesson
import com.example.data.model.StudyPillar

private const val BLOCK_4_TITLE = "A Igreja, o Batismo e a Consumação do Reino Eterno"

private const val DEFAULT_APPEAL_BODY =
    "Não há nenhum impedimento para a sua salvação hoje. O Rei está voltando para buscar Seus filhos amados em esperança e alegria. Creia de todo o coração e dê o passo simples, livre e público do batismo (Marcos 16:15–16)."

val block4Lessons: List<StudyLesson> = listOf(
    StudyLesson(
        lessonNumber = 22,
        blockNumber = 4,
        blockTitle = BLOCK_4_TITLE,
        title = "O Espírito Santo e o Nascimento da Igreja do Reino",
        summary = "O poder do Espírito impulsionando a proclamação das Boas Notícias e formando um povo unido em Cristo.",
        bibleReferences = listOf("Atos 1:8", "Atos 2:1–4, 37–41", "1 Pedro 2:9"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo ao Bloco 4 do I.D.E. — Boas Notícias! Na Aula 22 testemunhamos o Pentecostes em Atos capítulo 2: o nascimento vibrante da Igreja impulsionada pelo Espírito Santo."),
            DialogueLine(PodcastSpeaker.HOST_2, "Antes da ascensão, Jesus não disse: \"Construam paredes para se proteger do mundo.\" Ele disse em Atos 1:8: \"Recebereis poder ao descer sobre vós o Espírito Santo, e sereis minhas testemunhas até aos confins da terra!\""),
            DialogueLine(PodcastSpeaker.HOST_1, "Quando o Espírito desce em Atos 2, pessoas de todas as nações ouvem as maravilhas de Deus na própria língua. E quando a multidão pergunta \"Que faremos?\", Pedro responde com simplicidade: arrependam-se, sejam batizados em nome de Jesus e receberão o dom do Espírito! Quase três mil pessoas se batizam no mesmo dia!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E 1 Pedro 2:9 descreve a beleza desse povo: não é um prédio de tijolos, mas pessoas vivas — \"geração eleita, sacerdócio real, nação santa\" — chamadas para proclamar as virtudes d'Aquele que nos trouxe das trevas para a Sua maravilhosa luz!"),
            DialogueLine(PodcastSpeaker.HOST_1, "A Igreja do Reino existe para acolher, amar, partir o pão em comunhão e espalhar Boas Notícias sem exclusivismo nem barreiras."),
            DialogueLine(PodcastSpeaker.HOST_2, "Você não precisa caminhar sozinho! Cristo formou uma família espiritual para celebrar a graça junto com você.")
        ),
        overview = "No Pentecostes, o Espírito Santo capacita a Igreja como testemunha das Boas Notícias para todas as nações (Atos 1:8; 2:1–41). A Igreja é a família viva formada por todos os que pertencem a Cristo — um sacerdócio real que proclama Sua luz (1 Pedro 2:9).",
        pillars = listOf(
            StudyPillar("Capacitados pelo Espírito para Testemunhar", "Atos 1:8 mostra que a missão da Igreja flui do poder do Espírito Santo, não de estratégia humana."),
            StudyPillar("Acolhimento Imediato nas Boas Notícias", "Em Atos 2:38–41, quem creu na mensagem da graça foi recebido e batizado com alegria naquele mesmo dia."),
            StudyPillar("Sacerdócio Real — Todos Têm Acesso", "1 Pedro 2:9 lembra que todo discípulo em Cristo pertence à família real e anuncia a graça de Deus.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Mas recebereis poder, ao descer sobre vós o Espírito Santo, e sereis minhas testemunhas... até aos confins da terra.", "Atos 1:8"),
            MeditationVerse("Vós, porém, sois raça eleita, sacerdócio real, nação santa, povo de propriedade exclusiva de Deus, a fim de proclamardes as virtudes daquele que vos chamou das trevas para a sua maravilhosa luz.", "1 Pedro 2:9")
        ),
        practicalStep = "Aproxime-se de uma comunidade cristã acolhedora onde Jesus é proclamado como Salvador e Rei, e compartilhe com alguém uma boa notícia que você aprendeu nesta jornada.",
        quiz = listOf(
            QuizQuestion(
                "Qual foi o papel do Espírito Santo no nascimento da Igreja em Atos 1:8 e 2:1–4?",
                listOf("Isolar os discípulos em silêncio.", "Capacitar a Igreja com poder para testemunhar as Boas Notícias a todas as nações.", "Criar uma nova lista de rituais."),
                1,
                "Exato! O Espírito impulsiona a proclamação alegre do Evangelho ao mundo inteiro."
            ),
            QuizQuestion(
                "Como 1 Pedro 2:9 descreve o povo de Deus em Cristo?",
                listOf("Raça eleita, sacerdócio real, chamado para proclamar a maravilhosa luz de Deus.", "Um prédio físico exclusivo de uma cidade.", "Um grupo restrito a sacerdotes antigos."),
                0,
                "Isso mesmo! A Igreja é o povo vivo e unido de Cristo."
            ),
            QuizQuestion(
                "Quanto tempo esperaram os quase três mil convertidos em Atos 2:41 para serem batizados?",
                listOf("Vários anos de provas.", "Foram batizados naquele mesmo dia ao receberem a Palavra.", "Nunca foram batizados."),
                1,
                "Perfeito! A resposta à graça em Atos foi imediata, simples e jubilosa."
            )
        ),
        reflectionPrompt = "O que mais atrai seu coração na visão bíblica da Igreja como uma família acolhedora que proclama a luz de Cristo?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 23,
        blockNumber = 4,
        blockTitle = BLOCK_4_TITLE,
        title = "Crer e Ser Batizado: Sem Impedimentos, Sem Barreiras",
        summary = "O batismo cristão como resposta simples, pública e livre à graça de Deus — sem exigências prévias inventadas por homens.",
        bibleReferences = listOf("Marcos 16:15–16", "Atos 8:35–38", "Atos 10:44–48"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 23 do I.D.E. — Boas Notícias! Hoje tocamos no coração prático do nosso chamado: o passo simples, livre e imediato do batismo cristão."),
            DialogueLine(PodcastSpeaker.HOST_2, "Eu amo a história de Filipe e o eunuco etíope em Atos capítulo 8! Filipe lhe anunciou Jesus partindo justamente de Isaías 53. Assim que chegaram a um lugar com água, o etíope perguntou: \"Eis aqui água; que impede que seja eu batizado?\""),
            DialogueLine(PodcastSpeaker.HOST_1, "E qual foi a única condição apresentada na Escritura? Crer de todo o coração que Jesus Cristo é o Filho de Deus! Não houve meses de burocracia, não houve lista de exigências inventadas por homens, não houve barreira de perfeição prévia."),
            DialogueLine(PodcastSpeaker.HOST_2, "E na casa de Cornélio, em Atos 10:47, Pedro faz a mesma pergunta cheia de graça: \"Porventura, pode alguém recusar a água, para que não sejam batizados estes que, assim como nós, receberam o Espírito Santo?\""),
            DialogueLine(PodcastSpeaker.HOST_1, "Jesus resumiu o convite de forma cristalina em Marcos 16:15–16: \"Ide por todo o mundo e pregai o evangelho a toda criatura. Quem crer e for batizado será salvo.\" O batismo não compra a salvação — ele é o abraço público e livre de quem creu na graça!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Se você crê de todo o coração em Jesus, não há nenhum impedimento! Aqui mesmo no app você pode tocar no botão abaixo e encontrar uma igreja cristã perto de você para dar esse passo.")
        ),
        overview = "No Novo Testamento, o batismo é a resposta simples, imediata e pública de quem crê em Jesus (Marcos 16:15–16; Atos 8:35–38; 10:44–48). Deus não impõe barreiras burocráticas nem exige perfeição humana prévia: basta crer de todo o coração e ser batizado.",
        pillars = listOf(
            StudyPillar("A Simplicidade do Convite de Jesus", "Marcos 16:16 apresenta o caminho sem complicações humanas: crer no Evangelho e ser batizado."),
            StudyPillar("Que Impede Que Eu Seja Batizado?", "Em Atos 8:36–38, diante da fé sincera em Jesus, nenhuma barreira humana impediu o batismo do etíope."),
            StudyPillar("Portas Abertas Para Todos", "Na casa de Cornélio (Atos 10:47), Deus confirmou que nenhuma tradição humana pode recusar a água a quem recebeu a graça.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Quem crer e for batizado será salvo.", "Marcos 16:16"),
            MeditationVerse("Eis aqui água; que impede que seja eu batizado?", "Atos 8:36")
        ),
        practicalStep = "Se você ainda não foi batizado e crê em Jesus como seu Salvador e Rei, use hoje mesmo o localizador de igrejas do app para verificar as próximas datas de batismo perto de você.",
        quiz = listOf(
            QuizQuestion(
                "Em Atos 8:36–38, o que impediu o etíope de ser batizado após ouvir sobre Jesus?",
                listOf("Ele precisou aguardar um ano de provas.", "Nada! Ele creu em Jesus e foi batizado ali mesmo.", "Faltou aprovação de um conselho humano."),
                1,
                "Exato! Não existe impedimento humano quando há fé sincera em Cristo."
            ),
            QuizQuestion(
                "Qual pergunta Pedro fez na casa de Cornélio em Atos 10:47?",
                listOf("\"Pode alguém recusar a água para que não sejam batizados estes que receberam o Espírito Santo?\"", "\"Quantas regras eles decoraram?\"", "\"Eles já são perfeitos?\""),
                0,
                "Isso mesmo! A graça derruba barreiras e acolhe todos os que creem."
            ),
            QuizQuestion(
                "Qual é o significado do batismo em relação à graça de Deus?",
                listOf("É um pagamento para merecer amor.", "É a resposta simples, livre e pública de quem creu na salvação já conquistada por Jesus.", "É um ritual exclusivo para poucos."),
                1,
                "Perfeito! O batismo celebra publicamente nossa fé em Cristo."
            )
        ),
        reflectionPrompt = "Existe algum receio ou mito que até hoje impediu você de dar o passo do batismo? Como os relatos de Atos 8 e 10 falam ao seu coração?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 24,
        blockNumber = 4,
        blockTitle = BLOCK_4_TITLE,
        title = "Sepultados e Ressuscitados com Cristo",
        summary = "O simbolismo profundo do batismo: morrer para a velha vida de condenação e nascer para caminhar em novidade de vida.",
        bibleReferences = listOf("Romanos 6:1–11", "Colossenses 2:11–12"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 24 do I.D.E. — Boas Notícias! Na aula passada vimos a liberdade do batismo; hoje Romanos 6 e Colossenses 2 nos mostram a beleza simbólica de mergulhar nas águas."),
            DialogueLine(PodcastSpeaker.HOST_2, "Quando descemos às águas do batismo, estamos encenando o próprio Evangelho! É como um funeral alegre da velha vida de culpa e condenação — fomos sepultados com Cristo na morte!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E ao sairmos das águas, celebramos a ressurreição! Romanos 6:4 diz: \"Assim como Cristo foi ressuscitado dentre os mortos pela glória do Pai, assim também andemos nós em novidade de vida.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "Colossenses 2:12 mostra que essa união com Cristo acontece \"mediante a fé no poder de Deus que o ressuscitou\". Não é a água física que tem mágica, mas o poder de Deus operando na fé de quem se une a Jesus!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Por isso Paulo conclui em Romanos 6:11: considere-se morto para o domínio do pecado e vivo para Deus em Cristo Jesus! Seu velho passado ficou sepultado para trás."),
            DialogueLine(PodcastSpeaker.HOST_2, "Que marco inesquecível de recomeço! Nas águas do batismo você declara ao céu e à terra: \"Minha história agora está unida à ressurreição de Jesus!\"")
        ),
        overview = "O batismo simboliza nossa união vital com a morte e a ressurreição de Jesus (Romanos 6:1–11; Colossenses 2:12). Nas águas sepultamos o domínio da velha vida de condenação e nos levantamos pela fé para caminhar em novidade de vida.",
        pillars = listOf(
            StudyPillar("Sepultados com Cristo", "O mergulho nas águas representa o encerramento da velha identidade marcada pela culpa e pelo domínio do pecado."),
            StudyPillar("Ressuscitados em Novidade de Vida", "Levantar das águas proclama que a mesma vida ressurreta de Cristo agora pulsa em nós (Romanos 6:4)."),
            StudyPillar("União Mediante a Fé no Poder de Deus", "Colossenses 2:12 afirma que somos ressuscitados com Cristo mediante a fé na obra poderosa de Deus.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Fomos, pois, sepultados com ele na morte pelo batismo; para que, como Cristo foi ressuscitado dentre os mortos pela glória do Pai, assim também andemos nós em novidade de vida.", "Romanos 6:4"),
            MeditationVerse("Tendo sido sepultados, juntamente com ele, no batismo, no qual igualmente fostes ressuscitados mediante a fé no poder de Deus.", "Colossenses 2:12")
        ),
        practicalStep = "Declare hoje em oração: \"Senhor, em Cristo a minha velha culpa está sepultada e eu escolho caminhar em novidade de vida.\"",
        quiz = listOf(
            QuizQuestion(
                "O que simbolizam a imersão e a emersão nas águas do batismo segundo Romanos 6:4?",
                listOf("Apenas um costume cultural antigo.", "Ser sepultado com Cristo para a velha vida e ressuscitado para andar em novidade de vida.", "Uma promessa de que nunca enfrentaremos lutas."),
                1,
                "Exato! O batismo retrata de forma viva a morte e a ressurreição de Jesus em nós."
            ),
            QuizQuestion(
                "Por qual meio somos ressuscitados espiritualmente com Cristo segundo Colossenses 2:12?",
                listOf("Mediante a fé no poder de Deus que o ressuscitou.", "Por mágica da água.", "Por esforço próprio isolado."),
                0,
                "Isso mesmo! É a fé no poder de Deus que torna o batismo tão profundo."
            ),
            QuizQuestion(
                "Como Romanos 6:11 nos convida a enxergar nossa nova identidade?",
                listOf("Sempre condenados pelo passado.", "Mortos para o pecado, mas vivos para Deus em Cristo Jesus.", "Em dúvida constante."),
                1,
                "Perfeito! Em Cristo vivemos como pessoas reconciliadas e vivas para Deus."
            )
        ),
        reflectionPrompt = "O que você gostaria de deixar definitivamente sepultado para trás ao caminhar na novidade de vida que Jesus oferece?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 25,
        blockNumber = 4,
        blockTitle = BLOCK_4_TITLE,
        title = "Nenhuma Condenação: Segurança e Permanência no Amor de Deus",
        summary = "A paz de quem sabe que já passou da morte para a vida e está seguro nas mãos do Bom Pastor.",
        bibleReferences = listOf("Romanos 8:1–2, 28–39", "João 5:24", "João 10:27–29"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 25 do I.D.E. — Boas Notícias! Hoje abrimos o capítulo mais reconfortante de toda a Bíblia: Romanos 8, junto com as palavras de segurança do próprio Jesus no Evangelho de João."),
            DialogueLine(PodcastSpeaker.HOST_2, "Muita gente passa anos vivendo na montanha-russa da insegurança: \"Hoje acho que estou salvo; amanhã tropecei, acho que perdi tudo.\" Mas ouça o que Jesus garantiu em João 5:24!"),
            DialogueLine(PodcastSpeaker.HOST_1, "\"Quem ouve a minha palavra e crê naquele que me enviou tem a vida eterna, não entra em juízo, mas PASSOU da morte para a vida.\" Tempo verbal presente e perfeito: já tem, já passou!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E em João 10:28–29 o Bom Pastor diz: \"Eu lhes dou a vida eterna; jamais perecerão, e ninguém as arrebatará da minha mão.\" Estamos seguros nas mãos do Filho e do Pai!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Por isso Romanos 8 começa declarando \"nenhuma condenação há para os que estão em Cristo Jesus\" e termina cantando vitória: nem morte, nem vida, nem presente, nem futuro, nem qualquer criatura poderá nos separar do amor de Deus em Cristo!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Respire fundo e descanse nessa certeza! Você não está segurando Deus com dedos cansados — é Deus quem segura você com mãos eternas.")
        ),
        overview = "A salvação em Cristo traz paz real e segurança presente. Quem crê já passou da morte para a vida (João 5:24), está protegido nas mãos do Bom Pastor (João 10:28–29) e vive sob a garantia eterna de que nada nos separará do amor de Deus (Romanos 8:1, 38–39).",
        pillars = listOf(
            StudyPillar("Nenhuma Condenação em Cristo", "Romanos 8:1 proclama absolvição completa e definitiva para quem está unido a Jesus."),
            StudyPillar("Vida Eterna Já Presente", "Em João 5:24, Jesus assegura que quem crê não entra em juízo condenatório, mas já passou da morte para a vida."),
            StudyPillar("Seguros nas Mãos do Bom Pastor", "João 10:28–29 e Romanos 8:38–39 garantem que nenhuma força criada pode arrancar os filhos das mãos do Pai.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Agora, pois, já nenhuma condenação há para os que estão em Cristo Jesus.", "Romanos 8:1"),
            MeditationVerse("Quem ouve a minha palavra e crê naquele que me enviou tem a vida eterna, não entra em juízo, mas passou da morte para a vida.", "João 5:24")
        ),
        practicalStep = "Leia Romanos 8:31–39 em voz alta hoje e guarde no coração a certeza de que absolutamente nada pode separar você do amor de Deus em Cristo.",
        quiz = listOf(
            QuizQuestion(
                "Qual é a situação de quem ouve a palavra de Jesus e crê, segundo João 5:24?",
                listOf("Precisa esperar até o fim do mundo para saber se tem vida eterna.", "Já tem a vida eterna, não entra em juízo e passou da morte para a vida.", "Vive sob ameaça constante de condenação."),
                1,
                "Exato! Jesus garante segurança presente: já passou da morte para a vida."
            ),
            QuizQuestion(
                "O que Romanos 8:1 declara sobre quem está em Cristo Jesus?",
                listOf("Que há pouca condenação.", "Que agora já nenhuma condenação há.", "Que a condenação volta a cada erro."),
                1,
                "Isso mesmo! Nenhuma condenação há para os que estão em Cristo."
            ),
            QuizQuestion(
                "Quem pode arrebatar as ovelhas das mãos de Jesus e do Pai (João 10:28–29)?",
                listOf("Ninguém.", "Qualquer circunstância difícil.", "Apenas acusadores antigos."),
                0,
                "Perfeito! Nossa permanência está firmada no poder fiel do Bom Pastor."
            )
        ),
        reflectionPrompt = "Como a certeza de Romanos 8:1 e João 5:24 muda a sua paz emocional e a alegria de servir a Deus todos os dias?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 26,
        blockNumber = 4,
        blockTitle = BLOCK_4_TITLE,
        title = "A Volta Gloriosa do Rei: Esperança, Não Pavor",
        summary = "A segunda vinda de Jesus aguardada com esperança e confiança pela Igreja, não com angústia ou dúvida sobre o próprio destino.",
        bibleReferences = listOf("1 Tessalonicenses 4:13–18", "Tito 2:11–14", "Atos 1:11"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 26 do I.D.E. — Boas Notícias! Hoje olhamos para o horizonte com os olhos brilhando: a promessa da volta gloriosa do Rei Jesus."),
            DialogueLine(PodcastSpeaker.HOST_2, "Infelizmente, muita gente cresceu ouvindo falar da volta de Jesus em tom de terror e pânico, quase querendo que Ele demorasse mais um pouco! Mas na Bíblia é exatamente o oposto!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Olhe como Tito 2:13 chama a segunda vinda de Cristo: \"a bendita esperança\"! E em 1 Tessalonicenses 4:18, depois de descrever o encontro glorioso com Jesus e a ressurreição dos que partiram em Cristo, Paulo diz: \"Consolai-vos, pois, uns aos outros com estas palavras!\""),
            DialogueLine(PodcastSpeaker.HOST_2, "Palavras de consolo, não de pavor! Em Atos 1:11, os anjos asseguram que esse mesmo Jesus amoroso que subiu aos céus voltará do mesmo modo, visivelmente, para buscar Sua família."),
            DialogueLine(PodcastSpeaker.HOST_1, "Quem está em Cristo não espera um juiz desconhecido e irado — espera o Noivo, o Salvador, o Irmão mais velho que deu a vida por nós!"),
            DialogueLine(PodcastSpeaker.HOST_2, "A Igreja primitiva terminava suas orações dizendo \"Maranata — Ora, vem, Senhor Jesus!\". Essa mesma esperança serena e alegre é sua hoje.")
        ),
        overview = "A segunda vinda de Jesus é a \"bendita esperança\" da Igreja (Tito 2:13), motivo de consolo mútuo e alegria (1 Tessalonicenses 4:13–18), jamais de pânico ou dúvida sobre a salvação de quem pertence a Cristo.",
        pillars = listOf(
            StudyPillar("A Bendita Esperança", "Tito 2:11–14 une a graça salvadora que já se manifestou à alegre expectativa da volta gloriosa do nosso Salvador."),
            StudyPillar("Reencontro e Consolo Eterno", "1 Tessalonicenses 4:13–18 promete a ressurreição dos que dormem em Jesus e o encontro eterno com o Senhor."),
            StudyPillar("O Mesmo Jesus Voltará", "Atos 1:11 confirma que quem volta é o mesmo Jesus cheio de graça, ternura e fidelidade que caminhou entre nós.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Aguardando a bendita esperança e a manifestação da glória do nosso grande Deus e Salvador Cristo Jesus.", "Tito 2:13"),
            MeditationVerse("E, assim, estaremos para sempre com o Senhor. Consolai-vos, pois, uns aos outros com estas palavras.", "1 Tessalonicenses 4:17–18")
        ),
        practicalStep = "Troque qualquer temor sobre o futuro pela oração cheia de esperança da Igreja: \"Vem, Senhor Jesus, em paz e alegria.\"",
        quiz = listOf(
            QuizQuestion(
                "Como Tito 2:13 chama a segunda vinda de Jesus?",
                listOf("A grande ameaça.", "A bendita esperança.", "O dia da incerteza."),
                1,
                "Exato! Para quem conhece a graça, a volta de Jesus é a bendita esperança."
            ),
            QuizQuestion(
                "Qual efeito as palavras sobre a volta de Jesus devem produzir entre os cristãos (1 Tessalonicenses 4:18)?",
                listOf("Pânico e angústia.", "Consolo mútuo e esperança.", "Competição espiritual."),
                1,
                "Isso mesmo! A promessa de estarmos para sempre com o Senhor é fonte de profundo consolo."
            ),
            QuizQuestion(
                "Quem retornará segundo o anúncio de Atos 1:11?",
                listOf("O mesmo Jesus amoroso que subiu aos céus.", "Um estranho sem compaixão.", "Apenas uma ideia simbólica."),
                0,
                "Perfeito! É o mesmo Salvador que nos amou e Se entregou por nós."
            )
        ),
        reflectionPrompt = "Quando você pensa na volta de Jesus hoje, sente mais temor ou alegria? Como Tito 2:13 renova a sua esperança?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 27,
        blockNumber = 4,
        blockTitle = BLOCK_4_TITLE,
        title = "A Justiça Final de Deus e o Fim Definitivo do Mal",
        summary = "O triunfo final de Cristo sobre a morte, o pecado e toda oposição, estabelecendo justiça definitiva.",
        bibleReferences = listOf("Apocalipse 20:11–15", "1 Coríntios 15:24–28, 50–57"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 27 do I.D.E. — Boas Notícias! Estamos quase completando nossa travessia de Gênesis ao Apocalipse. Hoje olhamos para o triunfo definitivo de Cristo sobre todo o mal e sobre a própria morte."),
            DialogueLine(PodcastSpeaker.HOST_2, "Quando vemos tanta injustiça, dor e despedidas neste mundo, o coração humano clama: \"Será que o mal vai vencer para sempre?\""),
            DialogueLine(PodcastSpeaker.HOST_1, "E a resposta retumbante de 1 Coríntios 15:26 e 54 é NÃO! \"O último inimigo a ser destruído é a morte... Tragada foi a morte pela vitória!\" Cristo esmagou a cabeça da serpente na cruz e na ressurreição, e no final dos tempos Ele encerrará de vez a história do mal."),
            DialogueLine(PodcastSpeaker.HOST_2, "E no julgamento final de Apocalipse 20:11–15, há um detalhe cheio de paz para os salvos: o Livro da Vida! Quem creu em Jesus tem seu nome escrito no Livro da Vida do Cordeiro!"),
            DialogueLine(PodcastSpeaker.HOST_1, "A justiça final de Deus não é crueldade — é a boa notícia de que o mal, a opressão e a morte têm prazo de validade, e nunca mais voltarão a ferir a criação."),
            DialogueLine(PodcastSpeaker.HOST_2, "Graças a Deus, que nos dá a vitória por intermédio de nosso Senhor Jesus Cristo! Prepare o coração: na Aula 28 entraremos na eternidade dos Novos Céus e Nova Terra.")
        ),
        overview = "A história não caminha para o caos, mas para a vitória definitiva de Cristo sobre o mal, a injustiça e a morte (1 Coríntios 15:24–57; Apocalipse 20:11–15). Para os que têm o nome no Livro da Vida do Cordeiro, a justiça final de Deus é a garantia eterna de paz.",
        pillars = listOf(
            StudyPillar("A Morte Será Destruída Para Sempre", "1 Coríntios 15:26 e 54–57 anunciam o triunfo definitivo da ressurreição sobre o último inimigo."),
            StudyPillar("O Mal Tem Data de Validade", "Deus estabelece justiça perfeita, removendo definitivamente o pecado e toda opressão do universo."),
            StudyPillar("Seguros no Livro da Vida do Cordeiro", "Em Apocalipse 20:15, a salvação repousa na graça do Cordeiro, cujos filhos estão inscritos no Livro da Vida.")
        ),
        meditationVerses = listOf(
            MeditationVerse("O último inimigo a ser destruído é a morte.", "1 Coríntios 15:26"),
            MeditationVerse("Graças a Deus, que nos dá a vitória por intermédio de nosso Senhor Jesus Cristo.", "1 Coríntios 15:57")
        ),
        practicalStep = "Agradeça hoje a Jesus porque nenhuma dor, injustiça ou luto desta terra terá a última palavra — a vitória final pertence a Ele.",
        quiz = listOf(
            QuizQuestion(
                "Qual é o último inimigo a ser destruído por Cristo segundo 1 Coríntios 15:26?",
                listOf("A morte.", "A alegria.", "O conhecimento."),
                0,
                "Exato! A morte será completamente tragada pela vitória de Cristo."
            ),
            QuizQuestion(
                "Por intermédio de quem recebemos a vitória definitiva (1 Coríntios 15:57)?",
                listOf("De nossos próprios méritos.", "De nosso Senhor Jesus Cristo.", "Da sorte."),
                1,
                "Isso mesmo! A vitória é dádiva de Deus por meio de Jesus Cristo."
            ),
            QuizQuestion(
                "O que garante a paz dos salvos diante da justiça final de Deus em Apocalipse 20?",
                listOf("Ter o nome inscrito no Livro da Vida do Cordeiro pela fé.", "Nunca ter cometido nenhum erro na vida.", "Esconder-se de Deus."),
                0,
                "Perfeito! O Livro da Vida do Cordeiro assegura a nossa redenção."
            )
        ),
        reflectionPrompt = "Que consolo traz ao seu coração saber que a morte e o mal terão um fim definitivo no triunfo de Jesus?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 28,
        blockNumber = 4,
        blockTitle = BLOCK_4_TITLE,
        title = "Novos Céus, Nova Terra e o Reino Eterno",
        summary = "A consumação de todas as coisas: Deus habitando para sempre com Seu povo, sem lágrimas, dor ou separação, em um Reino que jamais terá fim.",
        bibleReferences = listOf("Apocalipse 11:15", "Apocalipse 21:1–7", "Apocalipse 22:1–5"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Chegamos juntos à Aula 28 — a grande consumação do I.D.E. — Boas Notícias! De Gênesis 1 a Apocalipse 22, o círculo de amor de Deus se fecha de maneira gloriosa."),
            DialogueLine(PodcastSpeaker.HOST_2, "Lembra da Aula 1, quando vimos o Éden como o lugar onde o Céu e a Terra se tocavam e Deus habitava com a humanidade? Agora ouça Apocalipse 21:3: \"Eis o tabernáculo de Deus com os homens. Deus habitará com eles!\""),
            DialogueLine(PodcastSpeaker.HOST_1, "E olha a ternura do versículo 4: o próprio Deus lhes enxugará dos olhos toda lágrima! A morte já não existirá, já não haverá luto, nem pranto, nem dor, porque as primeiras coisas passaram!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Em Apocalipse 22, a árvore da vida volta a florescer junto ao rio cristalino que sai do trono de Deus e do Cordeiro, e finalmente veremos a face do nosso Rei sem nenhuma cortina, sem nenhuma culpa, sem nenhuma noite!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E ouça o cântico de Apocalipse 11:15: \"O reino do mundo se tornou de nosso Senhor e do seu Cristo, e ele reinará pelos séculos dos séculos!\" Essa é a sua Identidade (filho amado), o seu Destino (caminhar em graça com Cristo) e a sua Eternidade (habitar para sempre com o Rei)!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Parabéns por concluir esta jornada de 28 estudos! Se você ainda não deu o passo público do batismo, hoje é o dia perfeito para celebrar essa nova vida. E ao concluir esta aula, o seu Certificado I.D.E. — 1Convite estará liberado!")
        ),
        overview = "Apocalipse 21 e 22 coroam toda a história bíblica: Deus restaura plenamente o Reino original em Novos Céus e Nova Terra, habita para sempre com Seus filhos, enxuga toda lágrima e nos recebe face a face em um Reino eterno que jamais terá fim.",
        pillars = listOf(
            StudyPillar("Deus Habita Para Sempre Com Seu Povo", "O propósito original do Éden se cumpre em plenitude eterna: \"Eis o tabernáculo de Deus com os homens\" (Apocalipse 21:3)."),
            StudyPillar("O Fim Definitivo das Lágrimas e da Dor", "O próprio Pai enxuga toda lágrima; morte, luto e sofrimento pertencem para sempre ao passado (Apocalipse 21:4)."),
            StudyPillar("Face a Face no Reino Eterno", "Em Apocalipse 22:4–5 contemplaremos a face do Rei e reinaremos com Cristo pelos séculos dos séculos.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Eis o tabernáculo de Deus com os homens. Deus habitará com eles... E lhes enxugará dos olhos toda lágrima, e a morte já não existirá.", "Apocalipse 21:3–4"),
            MeditationVerse("O reino do mundo se tornou de nosso Senhor e do seu Cristo, e ele reinará pelos séculos dos séculos.", "Apocalipse 11:15")
        ),
        practicalStep = "Celebre a conclusão dos 28 estudos do I.D.E.! Agradeça a Deus pela sua Identidade, Destino e Eternidade em Cristo, dê o passo do batismo se ainda não deu, e compartilhe essa boa notícia com alguém querido.",
        quiz = listOf(
            QuizQuestion(
                "Como Apocalipse 21:3 conecta o final da Bíblia ao início em Gênesis 1–2?",
                listOf("Deus finalmente habita diretamente com a humanidade restaurada para sempre.", "O plano original do Éden foi esquecido.", "Haverá novos véus de separação."),
                0,
                "Exato! O desejo original de Deus de habitar face a face com Seus filhos se cumpre eternamente."
            ),
            QuizQuestion(
                "O que não existirá mais na Nova Terra segundo Apocalipse 21:4?",
                listOf("Comunhão e alegria.", "Morte, luto, pranto e dor.", "Música e louvor."),
                1,
                "Isso mesmo! O próprio Deus enxugará toda lágrima para sempre."
            ),
            QuizQuestion(
                "Quanto tempo durará o Reino de Cristo segundo Apocalipse 11:15?",
                listOf("Por um período temporário.", "Pelos séculos dos séculos — jamais terá fim.", "Apenas até outro império surgir."),
                1,
                "Perfeito! O Reino do nosso Rei Jesus é eterno — bem-vindo à eternidade!"
            )
        ),
        reflectionPrompt = "Ao completar os 28 estudos de Gênesis ao Apocalipse, como você resume hoje o que Jesus significa para a sua Identidade, o seu Destino e a sua Eternidade?",
        appealBody = "Você percorreu toda a história da Graça de Gênesis ao Apocalipse! Não existe nenhum impedimento entre você e Deus hoje. O sacrifício e a obra de Jesus já bastam. Creia de todo o coração e dê o passo público do batismo (Marcos 16:15–16), mergulhando nessa nova vida eterna!"
    )
)
