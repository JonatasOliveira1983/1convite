package com.example.data.curriculum

import com.example.data.model.DialogueLine
import com.example.data.model.MeditationVerse
import com.example.data.model.PodcastSpeaker
import com.example.data.model.QuizQuestion
import com.example.data.model.StudyLesson
import com.example.data.model.StudyPillar

private const val BLOCK_3_TITLE = "O Rei Jesus, a Obra Consumada e a Vida no Espírito"

private const val DEFAULT_APPEAL_BODY =
    "A obra de Cristo foi consumada na cruz — o véu rasgou e o acesso ao Pai está completamente aberto. Não existe nenhum impedimento nem etapa pendente para você ser salvo hoje. Creia de todo o coração e seja batizado (Marcos 16:15–16)."

val block3Lessons: List<StudyLesson> = listOf(
    StudyLesson(
        lessonNumber = 15,
        blockNumber = 3,
        blockTitle = BLOCK_3_TITLE,
        title = "Cristo, o Cumprimento e o Fim da Lei para Justiça",
        summary = "Como Jesus cumpre a Lei em nosso lugar, torna-Se o alvo/termo da Lei para quem crê e resume a vida nova no amor que procede do Espírito.",
        bibleReferences = listOf("Mateus 5:17–20", "Romanos 10:4", "Romanos 13:8–10"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo ao Bloco 3 do I.D.E. — Boas Notícias! Na Aula 15 vamos esclarecer um texto muito citado: Mateus 5:17 junto com Romanos 10:4."),
            DialogueLine(PodcastSpeaker.HOST_2, "Jesus disse: \"Não vim para revogar a lei ou os profetas; não vim para revogar, vim para cumprir.\" E Paulo escreve em Romanos 10:4: \"Porque o fim da lei é Cristo, para justiça de todo aquele que crê.\""),
            DialogueLine(PodcastSpeaker.HOST_1, "A palavra grega para \"fim\" ali é \"telos\", que significa tanto o alvo/propósito final quanto o término. Jesus não jogou a Lei fora desprezando a justiça de Deus — Ele a cumpriu perfeitamente em nossa carne e levou até o fim toda a sua exigência em nosso favor!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Então quem crê em Jesus não precisa mais tentar usar a Lei como caminho para ficar justo diante de Deus, porque Cristo já é a nossa justiça!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E isso nos leva a viver de qualquer jeito? De forma alguma! Romanos 13:8–10 mostra que o amor é o cumprimento da lei. Quem ama a Deus e ao próximo pelo Espírito vive muito acima de uma lista fria de proibições."),
            DialogueLine(PodcastSpeaker.HOST_2, "Cristo é o alvo alcançado! Nele encontramos justiça completa e um coração capacitado para amar de verdade.")
        ),
        overview = "Jesus não ignorou a santidade de Deus; Ele cumpriu integralmente a Lei em nosso lugar (Mateus 5:17) e tornou-Se o termo e propósito final da Lei para justiça de todo aquele que crê (Romanos 10:4), inaugurando a ética superior do amor no Espírito.",
        pillars = listOf(
            StudyPillar("Jesus Cumpriu a Lei em Nosso Lugar", "Somente Cristo viveu obediência perfeita; Sua justiça é creditada a todos os que confiam n'Ele."),
            StudyPillar("Cristo é o Telos (Alvo e Termo) da Lei", "Romanos 10:4 encerra a tentativa humana de conquistar justiça própria pela Lei."),
            StudyPillar("O Amor é o Cumprimento Vivo", "Em Romanos 13:8–10, a vida nova em Cristo se expressa em amor genuíno ao próximo, fruto do Espírito.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Porque o fim da lei é Cristo, para justiça de todo aquele que crê.", "Romanos 10:4"),
            MeditationVerse("O amor não pratica o mal contra o próximo; de sorte que o cumprimento da lei é o amor.", "Romanos 13:10")
        ),
        practicalStep = "Troque hoje qualquer tentativa de provar justiça própria por um gesto intencional de amor prático a alguém que precisa de cuidado.",
        quiz = listOf(
            QuizQuestion(
                "O que significa Romanos 10:4 ao dizer que \"o fim da lei é Cristo, para justiça de todo aquele que crê\"?",
                listOf("Que Deus deixou de se importar com o amor.", "Que Cristo cumpriu a Lei e é o alvo e termo dela como meio de justiça para quem crê.", "Que só quem cumpre toda a Lei sem errar pode crer."),
                1,
                "Exato! Em Cristo encerra-se a corrida por justiça própria; Ele é a nossa justiça."
            ),
            QuizQuestion(
                "Como Jesus cumpriu Mateus 5:17?",
                listOf("Vivendo perfeitamente a justiça de Deus e cumprindo em Si as Escrituras em nosso favor.", "Aumentando o peso das obrigações sobre o povo.", "Ignorando os profetas."),
                0,
                "Isso mesmo! Jesus levou a Lei e os Profetas ao seu pleno cumprimento."
            ),
            QuizQuestion(
                "Segundo Romanos 13:10, qual é o cumprimento vivo da Lei na nova vida?",
                listOf("O medo de punição.", "O amor.", "A competição entre religiosos."),
                1,
                "Perfeito! O amor que vem do Espírito resume toda a vida nova em Cristo."
            )
        ),
        reflectionPrompt = "Como a verdade de que Cristo é o fim da Lei para justiça traz descanso para quem se sentia sempre insuficiente diante de Deus?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 16,
        blockNumber = 3,
        blockTitle = BLOCK_3_TITLE,
        title = "Está Consumado: A Cruz, o Véu Rasgado e a Graça Plena",
        summary = "O cancelamento da cédula de dívida contra nós na cruz, o acesso direto ao Pai e a certeza de que a obra de redenção foi concluída.",
        bibleReferences = listOf("João 19:30", "Mateus 27:50–51", "Colossenses 2:13–15"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 16 do I.D.E. — Boas Notícias! Hoje paramos diante da palavra mais poderosa já pronunciada na história humana: \"Está consumado!\" — Tetelestai!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Na língua grega da época de Jesus, \"Tetelestai\" era o carimbo colocado sobre uma nota de dívida quando ela era 100% paga! Nada restante, saldo zerado!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E olha o que aconteceu no instante exato em que Jesus bradou isso (Mateus 27:51): o véu grosso do templo rasgou-se de alto a baixo! De cima para baixo — foi o próprio Pai quem rasgou a barreira para abrir acesso direto à Sua presença!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E Colossenses 2:14 completa esse quadro maravilhoso: Deus cancelou o escrito de dívida que era contra nós, removendo-o inteiramente e encravando-o na cruz!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Percebe o peso disso? Se a dívida foi pregada na cruz e a obra foi consumada, ninguém pode cobrar de novo uma conta que Jesus já pagou até o último centavo."),
            DialogueLine(PodcastSpeaker.HOST_2, "A cruz não foi um começo incompleto — foi uma obra terminada! Hoje o véu está rasgado e o Pai convida você a entrar com confiança e paz.")
        ),
        overview = "Na cruz, Jesus declarou \"Está consumado\" (Tetelestai — pago por completo). No mesmo momento, o véu do templo rasgou-se de alto a baixo e a cédula de dívida contra nós foi cancelada (Colossenses 2:14), garantindo acesso pleno e direto ao Pai.",
        pillars = listOf(
            StudyPillar("Tetelestai: Dívida Integralmente Paga", "João 19:30 revela que a obra da redenção foi concluída na cruz, sem saldo pendente."),
            StudyPillar("O Véu Rasgado de Alto a Baixo", "Deus mesmo removeu a separação do antigo sistema (Mateus 27:51), restaurando acesso livre à Sua presença."),
            StudyPillar("Cédula de Dívida Encravada na Cruz", "Colossenses 2:13–15 proclama perdão total de todas as transgressões e triunfo definitivo sobre as potestades acusadoras.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Quando, pois, Jesus tomou o vinagre, disse: Está consumado! E, inclinando a cabeça, rendeu o espírito.", "João 19:30"),
            MeditationVerse("Tendo cancelado o escrito de dívida, que era contra nós e que constava de ordenanças, o qual nos era prejudicial, removeu-o inteiramente, encravando-o na cruz.", "Colossenses 2:14")
        ),
        practicalStep = "Escreva em sua mente a palavra \"PAGO\" sobre toda acusação que ainda tenta roubar sua paz e agradeça a Jesus pela obra consumada na cruz.",
        quiz = listOf(
            QuizQuestion(
                "Qual era o significado comercial da palavra grega \"Tetelestai\" (\"Está consumado\") em João 19:30?",
                listOf("Apenas a primeira etapa começou.", "Dívida totalmente paga, obra completamente concluída.", "Pagamento adiado para o futuro."),
                1,
                "Exato! Jesus declarou que o preço da nossa redenção foi pago integralmente."
            ),
            QuizQuestion(
                "O que simbolizou o véu do templo rasgar-se de alto a baixo em Mateus 27:51?",
                listOf("Que o próprio Deus abriu acesso direto à Sua presença por meio de Cristo.", "Que era preciso construir uma parede mais grossa.", "Um evento sem relação com a cruz."),
                0,
                "Isso mesmo! Não há mais cortina separando os filhos do Pai."
            ),
            QuizQuestion(
                "O que Deus fez com o escrito de dívida contra nós segundo Colossenses 2:14?",
                listOf("Guardou em um cofre para cobrar depois.", "Cancelou e removeu inteiramente, encravando-o na cruz.", "Dividiu em parcelas mensais."),
                1,
                "Perfeito! Nossa dívida foi cancelada de vez na cruz."
            )
        ),
        reflectionPrompt = "O que muda em sua oração hoje saber que o véu foi rasgado de alto a baixo e que você pode se aproximar de Deus sem medo?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 17,
        blockNumber = 3,
        blockTitle = BLOCK_3_TITLE,
        title = "O Sumo Sacerdote no Santuário Celestial: Obra Completa, Sem \"Exame Tardio\"",
        summary = "A entrada definitiva de Cristo no santuário celestial uma só vez e o fato de Ele ter se assentado à direita de Deus — sem segunda etapa de expiação ou juízo investigativo sobre os salvos.",
        bibleReferences = listOf("Hebreus 9:11–14, 24–28", "Hebreus 10:11–18"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 17 do I.D.E. — Boas Notícias! Hoje abrimos Hebreus capítulos 9 e 10 para olhar o que Jesus fez imediatamente após a Sua ascensão ao céu."),
            DialogueLine(PodcastSpeaker.HOST_2, "No antigo tabernáculo, os sacerdotes nunca podiam se sentar! Nem havia cadeira lá dentro, porque o trabalho deles jamais acabava — sacrifício após sacrifício, ano após ano."),
            DialogueLine(PodcastSpeaker.HOST_1, "Agora olha o contraste arrebatador de Hebreus 10:12: \"Jesus, porém, tendo oferecido, para sempre, um único sacrifício pelos pecados, assentou-se à destra de Deus!\" Ele se ASSENTOU porque a obra de expiação estava pronta!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E Hebreus 9:12 e 24 mostram que Cristo entrou diretamente no verdadeiro Santo dos Santos — no próprio céu, na presença de Deus — uma vez por todas, já na Sua ascensão, tendo obtido eterna redenção!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Isso liberta o coração de qualquer pavor de uma \"segunda etapa de expiação\" ou de um \"exame investigativo tardio\" pairando sobre os salvos para decidir se o sacrifício da cruz foi suficiente. Hebreus 10:14 crava a certeza: \"Com uma única oferta, aperfeiçoou para sempre quantos estão sendo santificados.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "E quando Ele voltar (Hebreus 9:28), não será para lidar de novo com o pecado, mas para trazer salvação plena aos que o aguardam! Que paz profunda saber que nosso Sumo Sacerdote já se assentou vitorioso!")
        ),
        overview = "Hebreus 9 e 10 demonstram que Jesus entrou diretamente no santuário celestial uma só vez com o Seu próprio sangue, obteve eterna redenção e assentou-Se à direita de Deus — encerrando definitivamente a expiação, sem segunda etapa pendente ou auditoria tardia sobre os que creem.",
        pillars = listOf(
            StudyPillar("Entrada Única e Definitiva no Céu", "Cristo entrou no próprio céu diante de Deus uma vez por todas após a cruz e a ressurreição (Hebreus 9:12, 24)."),
            StudyPillar("Ele Assentou-Se à Direita de Deus", "Diferente dos sacerdotes antigos que trabalhavam sem parar, Jesus assentou-Se porque a expiação foi completamente concluída (Hebreus 10:11–12)."),
            StudyPillar("Sem Segunda Etapa ou Exame Tardio", "Hebreus 10:14–18 garante que onde há remissão definitiva dos pecados, já não há mais oferta nem pendência de expiação.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Jesus, porém, tendo oferecido, para sempre, um único sacrifício pelos pecados, assentou-se à destra de Deus.", "Hebreus 10:12"),
            MeditationVerse("Porque, com uma única oferta, aperfeiçoou para sempre quantos estão sendo santificados.", "Hebreus 10:14")
        ),
        practicalStep = "Descanse hoje na certeza de Hebreus 10:12: o seu Sumo Sacerdote está assentado à direita do Pai intercedendo como Advogado fiel, não como auditor esperando para reprovar você.",
        quiz = listOf(
            QuizQuestion(
                "Por que Hebreus 10:12 destaca que Jesus \"assentou-se à destra de Deus\"?",
                listOf("Porque Ele pausou uma obra incompleta.", "Porque o Seu único sacrifício concluiu de forma definitiva a obra de expiação.", "Porque Ele deixou de interceder por nós."),
                1,
                "Exato! Assentar-se significa obra plenamente realizada, sem etapas restantes de expiação."
            ),
            QuizQuestion(
                "Segundo Hebreus 9:12 e 24, onde e quantas vezes Cristo entrou com o Seu sangue?",
                listOf("No próprio céu, uma vez por todas, tendo obtido eterna redenção.", "Em etapas separadas por séculos.", "Somente no templo terreno de Jerusalém."),
                0,
                "Isso mesmo! Jesus entrou diretamente na presença de Deus uma vez por todas."
            ),
            QuizQuestion(
                "Com que propósito Jesus aparecerá na segunda vez, conforme Hebreus 9:28?",
                listOf("Para julgar se a cruz valeu a pena.", "Sem relação com o pecado, para salvação aos que o aguardam.", "Para oferecer outro sacrifício."),
                1,
                "Perfeito! A segunda vinda é pura esperança e consumação da salvação para os salvos."
            )
        ),
        reflectionPrompt = "Que alívio espiritual traz ao seu coração saber que a expiação foi finalizada uma vez por todas e que Cristo já se assentou à direita de Deus?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 18,
        blockNumber = 3,
        blockTitle = BLOCK_3_TITLE,
        title = "O Verdadeiro Descanso: Sombra vs. Realidade em Cristo",
        summary = "Diferenciando sombras e datas cerimoniais do descanso real da alma em Jesus, onde paramos de tentar comprar salvação por esforço próprio.",
        bibleReferences = listOf("Colossenses 2:16–17", "Hebreus 4:1–11", "Mateus 11:28–30"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 18 do I.D.E. — Boas Notícias! Lembra da Aula 1, quando vimos o descanso de Deus no sétimo dia da criação? Hoje chegamos ao cumprimento pleno daquela sombra!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Em Colossenses 2:16–17, Paulo fala com clareza cristalina: \"Ninguém, pois, vos julgue por causa de comida e bebida, ou dia de festa, ou lua nova, ou sábados, porque tudo isso tem sido sombra das coisas que haviam de vir; porém o corpo é de Cristo.\""),
            DialogueLine(PodcastSpeaker.HOST_1, "A sombra sempre aponta para a Pessoa real! Quando a Pessoa chega, você não abraça a sombra no chão — você abraça a Pessoa! E quem é o verdadeiro descanso? Ouça o convite do próprio Jesus em Mateus 11:28: \"Vinde a mim todos os que estais cansados e sobrecarregados, e eu vos aliviarei... e achareis descanso para a vossa alma.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "E Hebreus capítulo 4 explica como entramos hoje nesse descanso de Deus: não marcando um ponto no calendário por medo, mas crendo em Jesus! \"Nós, porém, que cremos, entramos no descanso\" (Hebreus 4:3)."),
            DialogueLine(PodcastSpeaker.HOST_1, "Versículo 10 resume tudo: quem entra no descanso de Cristo repousa das suas próprias obras — para de tentar comprar salvação por performance religiosa!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Que descanso real! Um descanso que não dura apenas 24 horas por semana, mas envolve todos os dias da sua vida nos braços de Jesus.")
        ),
        overview = "As datas cerimoniais e o descanso antigo eram sombras proféticas cuja realidade plena é a Pessoa de Cristo (Colossenses 2:16–17). Em Jesus encontramos o verdadeiro repouso da alma (Mateus 11:28–30; Hebreus 4:3–10), cessando o esforço de tentar merecer salvação.",
        pillars = listOf(
            StudyPillar("Sombra vs. Corpo (Realidade)", "Colossenses 2:16–17 ensina que festas, luas novas e sábados eram sombras apontando para Cristo, que é a realidade."),
            StudyPillar("O Descanso é uma Pessoa", "Jesus não nos convida a um fardo de regras, mas a Si mesmo: \"Vinde a mim... e achareis descanso para a vossa alma\" (Mateus 11:28–29)."),
            StudyPillar("Entramos no Descanso pela Fé", "Hebreus 4:3 e 10 mostram que crer em Cristo nos faz repousar das nossas próprias obras de auto-justificação.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Ninguém, pois, vos julgue por causa de comida e bebida, ou dia de festa, ou lua nova, ou sábados, porque tudo isso tem sido sombra das coisas que haviam de vir; porém o corpo é de Cristo.", "Colossenses 2:16–17"),
            MeditationVerse("Vinde a mim, todos os que estais cansados e sobrecarregados, e eu vos aliviarei... e achareis descanso para a vossa alma.", "Mateus 11:28–29")
        ),
        practicalStep = "Entregue hoje a Jesus qualquer cansaço religioso ou culpa de desempenho, aceitando o jugo suave e o descanso real da alma que Ele oferece.",
        quiz = listOf(
            QuizQuestion(
                "Como Colossenses 2:16–17 define festas, luas novas e sábados em relação a Cristo?",
                listOf("Como sombras das coisas que haviam de vir, sendo Cristo a realidade (o corpo).", "Como o requisito final para ganhar salvação.", "Como o substituto do sacrifício de Jesus."),
                0,
                "Exato! Todas essas ordenanças eram sombras apontando para a realidade plena em Cristo."
            ),
            QuizQuestion(
                "Segundo Hebreus 4:3, quem entra no descanso de Deus?",
                listOf("Quem acumula mais obras religiosas.", "Nós, que cremos.", "Apenas os sacerdotes antigos."),
                1,
                "Isso mesmo! Entramos no descanso verdadeiro pela fé em Cristo."
            ),
            QuizQuestion(
                "O que Jesus promete em Mateus 11:28–29 a todos os cansados e sobrecarregados?",
                listOf("Mais exigências pesadas.", "Alívio e descanso para a alma n'Ele.", "Uma prova difícil antes de aceitá-los."),
                1,
                "Perfeito! Jesus é o verdadeiro descanso da nossa alma."
            )
        ),
        reflectionPrompt = "O que significa na prática descansar das suas próprias obras e abraçar Jesus como o verdadeiro descanso da sua alma todos os dias?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 19,
        blockNumber = 3,
        blockTitle = BLOCK_3_TITLE,
        title = "O Selo de Deus: O Espírito Santo na Nova Aliança",
        summary = "Por que o Selo de Deus na Nova Aliança é a Pessoa do Espírito Santo que habita e sela o crente — e não um dia da semana.",
        bibleReferences = listOf("Efésios 1:13–14", "Efésios 4:30", "2 Coríntios 1:22"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 19 do I.D.E. — Boas Notícias! Hoje vamos abrir o Novo Testamento para deixar a própria Bíblia definir o que é o Selo de Deus na Nova Aliança."),
            DialogueLine(PodcastSpeaker.HOST_2, "Muita gente já ficou aflita ouvindo teorias complicadas dizendo que o selo de Deus seria um dia específico do calendário ou uma marca futura misteriosa. Mas o que diz Efésios 1:13?"),
            DialogueLine(PodcastSpeaker.HOST_1, "Leia conosco com total clareza: \"Em quem também vós, depois que ouvistes a palavra da verdade, o evangelho da vossa salvação, tendo nele também crido, fostes selados com o Santo Espírito da promessa!\""),
            DialogueLine(PodcastSpeaker.HOST_2, "É impossível ser mais direto do que isso! O Selo de Deus na Nova Aliança não é um dia da semana — é uma Pessoa: o próprio Espírito Santo!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E olha Efésios 4:30 e 2 Coríntios 1:22: Deus nos selou e pôs em nosso coração o Espírito como garantia (penhor) da nossa herança até o dia da redenção! Na antiguidade, o selo real marcava propriedade, autenticidade e proteção segura."),
            DialogueLine(PodcastSpeaker.HOST_2, "Se você creu no Evangelho de Jesus, você já pertence ao Rei e é selado pelo Espírito Santo! Não viva no medo de perder um sinal externo — viva na alegria de quem carrega o Espírito vivo de Deus!")
        ),
        overview = "A Escritura define expressamente o Selo de Deus na Nova Aliança: não é um dia da semana nem uma observância cerimonial, mas a Pessoa do Espírito Santo, dado como marca de propriedade e garantia da nossa herança eterna no momento em que cremos no Evangelho.",
        pillars = listOf(
            StudyPillar("O Selo é a Pessoa do Espírito Santo", "Efésios 1:13–14 e 2 Coríntios 1:22 identificam claramente o Espírito Santo como o selo e o penhor de Deus sobre os salvos."),
            StudyPillar("Selados ao Crer no Evangelho", "Recebemos o selo quando ouvimos e cremos na Palavra da verdade — não após passar por provas legais futuras."),
            StudyPillar("Propriedade, Segurança e Garantia", "Efésios 4:30 mostra que somos selados para o dia da redenção, confirmando que pertencemos seguramente a Cristo.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Tendo nele também crido, fostes selados com o Santo Espírito da promessa; o qual é o penhor da nossa herança.", "Efésios 1:13–14"),
            MeditationVerse("O qual também nos selou e nos deu o penhor do Espírito em nosso coração.", "2 Coríntios 1:22")
        ),
        practicalStep = "Agradeça ao Espírito Santo hoje por habitar em você como o verdadeiro Selo de propriedade e garantia do amor fiel de Deus.",
        quiz = listOf(
            QuizQuestion(
                "Segundo Efésios 1:13 e 2 Coríntios 1:22, quem ou o que é o Selo de Deus na Nova Aliança?",
                listOf("Um dia da semana no calendário.", "A Pessoa do Espírito Santo que habita no crente.", "Um documento físico de uma instituição."),
                1,
                "Exato! O Novo Testamento afirma explicitamente que somos selados com o Espírito Santo da promessa."
            ),
            QuizQuestion(
                "Quando o crente é selado pelo Espírito segundo Efésios 1:13?",
                listOf("Depois que ouve o Evangelho e crê em Cristo.", "Apenas se atingir perfeição sem falhas.", "Somente no fim dos tempos."),
                0,
                "Isso mesmo! Ao crer nas Boas Notícias, Deus sela o Seu filho com o Espírito."
            ),
            QuizQuestion(
                "O que significa o Espírito Santo ser o \"penhor\" (garantia) da nossa herança (Efésios 1:14)?",
                listOf("Que nossa salvação é incerta.", "Que Deus já deu o adiantamento real e seguro da nossa eternidade com Ele.", "Que precisamos pagar um resgate adicional."),
                1,
                "Perfeito! O Espírito é a garantia viva de que o Pai cumprirá toda a herança prometida."
            )
        ),
        reflectionPrompt = "Como saber que o Selo de Deus é a presença viva do Espírito Santo em você traz segurança e paz diante de ensinamentos baseados no medo?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 20,
        blockNumber = 3,
        blockTitle = BLOCK_3_TITLE,
        title = "Andar no Espírito: O Fruto Que Substitui a Cobrança Externa",
        summary = "Como o Espírito Santo guia a nova natureza em Cristo, produzindo fruto real em vez de nos manter presos a uma lista de regras.",
        bibleReferences = listOf("Gálatas 5:16–25", "Romanos 8:1–17"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 20 do I.D.E. — Boas Notícias! Hoje vamos descobrir como funciona na prática a vida cristã guiada pelo Espírito em Gálatas 5 e Romanos 8."),
            DialogueLine(PodcastSpeaker.HOST_2, "Sabe qual é a diferença entre uma árvore de plástico cheia de frutas coladas com fita adesiva e uma árvore viva com raízes na água?"),
            DialogueLine(PodcastSpeaker.HOST_1, "Na árvore viva, o fruto nasce naturalmente da seiva interior! É exatamente isso que Paulo chama em Gálatas 5:22–23 de \"fruto do Espírito\": amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão e domínio próprio."),
            DialogueLine(PodcastSpeaker.HOST_2, "E olha o detalhe de Gálatas 5:18: \"Mas, se sois guiados pelo Espírito, não estais sob a lei.\" E versículo 23 completa: \"Contra estas coisas não há lei!\""),
            DialogueLine(PodcastSpeaker.HOST_1, "A cobrança externa tenta colar comportamento bom por fora enquanto o coração continua cansado. Já andar no Espírito transforma os nossos desejos por dentro, porque Romanos 8:14 declara: \"Todos os que são guiados pelo Espírito de Deus são filhos de Deus.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "Não tente fabricar santidade na força do medo. Caminhe em comunhão com o Espírito Santo e deixe o caráter de Jesus florescer naturalmente em você.")
        ),
        overview = "A vida cristã autêntica não é produzida por vigilância legalista, mas pela condução do Espírito Santo (Gálatas 5:16–25; Romanos 8:1–17), que gera o fruto orgânico do caráter de Cristo de dentro para fora.",
        pillars = listOf(
            StudyPillar("Fruto Orgânico vs. Cobrança Externa", "Fruto não nasce por pressão externa; nasce da vida do Espírito fluindo no discípulo unido a Cristo."),
            StudyPillar("Guiados pelo Espírito, Não Sob a Lei", "Gálatas 5:18 ensina que a direção do Espírito supera o regime de regras e gera verdadeira maturidade."),
            StudyPillar("Espírito de Adoção, Não de Medo", "Romanos 8:15 afirma que não recebemos espírito de escravidão para viver outra vez atemorizados, mas o Espírito de filhos amados.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Mas o fruto do Espírito é: amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão, domínio próprio. Contra estas coisas não há lei.", "Gálatas 5:22–23"),
            MeditationVerse("Pois todos os que são guiados pelo Espírito de Deus são filhos de Deus.", "Romanos 8:14")
        ),
        practicalStep = "Escolha hoje uma qualidade do fruto do Espírito (como paz, paciência ou bondade) e peça ao Espírito Santo que a expresse através de você em seus relacionamentos.",
        quiz = listOf(
            QuizQuestion(
                "Como nasce o caráter cristão verdadeiro segundo Gálatas 5:22–23?",
                listOf("Como fruto produzido pelo Espírito Santo em quem anda com Ele.", "Apenas por pressão e cobrança externa.", "Por medo de ser excluído."),
                0,
                "Exato! É fruto orgânico da vida do Espírito em nós."
            ),
            QuizQuestion(
                "O que Romanos 8:15 declara sobre o Espírito que recebemos?",
                listOf("É um espírito de medo para nos vigiar.", "Não é espírito de escravidão para viver atemorizados, mas espírito de adoção de filhos.", "Só age em momentos de perfeição."),
                1,
                "Isso mesmo! O Espírito nos dá segurança de filhos, nunca pavor de escravos."
            ),
            QuizQuestion(
                "Segundo Gálatas 5:18, qual é a posição de quem é guiado pelo Espírito?",
                listOf("Não está sob a lei.", "Continua debaixo de condenação.", "Precisa voltar aos rituais antigos."),
                0,
                "Perfeito! A vida no Espírito nos conduz em liberdade e amor."
            )
        ),
        reflectionPrompt = "Qual aspecto do fruto do Espírito (amor, alegria, paz, paciência, bondade, mansidão...) você mais deseja ver florescendo nesta fase da sua vida?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 21,
        blockNumber = 3,
        blockTitle = BLOCK_3_TITLE,
        title = "A Nova Identidade: Filhos, Embaixadores e Generosidade Livre",
        summary = "Viver o Reino como justiça, paz e alegria no Espírito Santo — incluindo a contribuição movida pela gratidão e alegria, nunca por obrigação legalista ou medo.",
        bibleReferences = listOf("2 Coríntios 5:17–21", "2 Coríntios 9:6–8", "Romanos 14:17"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Chegamos ao encerramento do Bloco 3 — Aula 21 do I.D.E. — Boas Notícias! Hoje celebramos quem somos em Cristo e como o Reino se manifesta no nosso estilo de vida."),
            DialogueLine(PodcastSpeaker.HOST_2, "2 Coríntios 5:17 abre com um anúncio de recomeço total: \"Se alguém está em Cristo, é nova criatura; as coisas antigas já passaram; eis que se fizeram novas.\" E o versículo 20 nos dá uma missão nobre: somos embaixadores em nome de Cristo!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E qual é a atmosfera desse Reino? Romanos 14:17 define com simplicidade: \"Porque o reino de Deus não é comida nem bebida, mas justiça, e paz, e alegria no Espírito Santo.\" Não gira em torno de tabus alimentares ou listas de proibições, mas da beleza de uma vida reconciliada!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E isso alcança até a maneira como lidamos com dinheiro e generosidade! Veja 2 Coríntios 9:7: na Nova Aliança, cada um contribua \"segundo tiver proposto no coração, não com tristeza ou por necessidade; porque Deus ama a quem dá com alegria\"!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Sem chantagem espiritual, sem medo de maldição, sem obrigação legalista! Quem entendeu a graça generosa de Jesus transborda generosidade livre para abençoar pessoas e espalhar as Boas Notícias."),
            DialogueLine(PodcastSpeaker.HOST_2, "Você é nova criatura, filho amado e embaixador da reconciliação. No Bloco 4 vamos viver a alegria da Igreja, o passo livre do batismo e a esperança da eternidade!")
        ),
        overview = "Em Cristo somos novas criaturas e embaixadores da reconciliação (2 Coríntios 5:17–20). O Reino de Deus consiste em justiça, paz e alegria no Espírito Santo (Romanos 14:17), refletido inclusive em uma generosidade livre e alegre, jamais coagida por medo ou legalismo (2 Coríntios 9:7).",
        pillars = listOf(
            StudyPillar("Nova Criatura e Embaixador de Cristo", "Nosso passado não define nosso futuro; em Cristo representamos a mensagem de paz e reconciliação de Deus."),
            StudyPillar("Justiça, Paz e Alegria no Espírito", "Romanos 14:17 desloca o foco de regras externas sobre comida e bebida para a essência espiritual do Reino."),
            StudyPillar("Generosidade Livre e Alegre", "Na Nova Aliança (2 Coríntios 9:7), a contribuição nasce da gratidão espontânea no coração, nunca de obrigação legalista ou ameaça.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Porque o reino de Deus não é comida nem bebida, mas justiça, e paz, e alegria no Espírito Santo.", "Romanos 14:17"),
            MeditationVerse("Cada um contribua segundo tiver proposto no coração, não com tristeza ou por necessidade; porque Deus ama a quem dá com alegria.", "2 Coríntios 9:7")
        ),
        practicalStep = "Abençoe alguém hoje de forma livre e alegre — seja com uma palavra de reconciliação, tempo ou recurso — celebrando a generosidade de Deus com você.",
        quiz = listOf(
            QuizQuestion(
                "Em que consiste o Reino de Deus segundo Romanos 14:17?",
                listOf("Em regras rígidas de comida e bebida.", "Em justiça, paz e alegria no Espírito Santo.", "Em tradições externas."),
                1,
                "Exato! O Reino é vida plena de justiça, paz e alegria no Espírito."
            ),
            QuizQuestion(
                "Qual é o princípio da contribuição na Nova Aliança em 2 Coríntios 9:7?",
                listOf("Contribuir por medo de castigo ou obrigação legalista.", "Contribuir segundo o propósito do coração, com liberdade e alegria.", "Só contribuir se tiver garantias financeiras em troca."),
                1,
                "Isso mesmo! A generosidade cristã flui da gratidão livre e alegre."
            ),
            QuizQuestion(
                "Como 2 Coríntios 5:20 define a missão dos que estão em Cristo?",
                listOf("Juízes severos do mundo.", "Embaixadores em nome de Cristo, anunciando a reconciliação com Deus.", "Espectadores isolados."),
                1,
                "Perfeito! Levamos a todos o convite amoroso de reconciliação com Deus."
            )
        ),
        reflectionPrompt = "Ao concluir o Bloco 3, o que significa para você viver hoje como embaixador da paz e da graça de Cristo onde você estuda, trabalha e convive?",
        appealBody = DEFAULT_APPEAL_BODY
    )
)
