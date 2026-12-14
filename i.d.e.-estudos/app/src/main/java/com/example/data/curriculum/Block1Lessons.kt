package com.example.data.curriculum

import com.example.data.model.DialogueLine
import com.example.data.model.MeditationVerse
import com.example.data.model.PodcastSpeaker
import com.example.data.model.QuizQuestion
import com.example.data.model.StudyLesson
import com.example.data.model.StudyPillar

private const val BLOCK_1_TITLE = "O Reino Original, a Queda e a Promessa pela Graça"

private const val DEFAULT_APPEAL_BODY =
    "O sacrifício e a obra de Jesus já bastam. Você não precisa se consertar primeiro, cumprir uma lista de exigências ou esperar estar perfeito para se achegar a Ele. Tudo o que Ele pede é que você creia de todo o coração e seja batizado (Marcos 16:15–16), mergulhando publicamente nessa nova vida."

val block1Lessons: List<StudyLesson> = listOf(
    StudyLesson(
        lessonNumber = 1,
        blockNumber = 1,
        blockTitle = BLOCK_1_TITLE,
        title = "O Reino Original: O Rei, o Jardim e a Imagem de Deus",
        summary = "Deus como Rei Criador, o Éden como o primeiro lugar de habitação com o homem e o sétimo dia original mostrando o descanso de uma obra já pronta.",
        bibleReferences = listOf(
            "Gênesis 1:1–31",
            "Gênesis 2:1–25",
            "Salmo 8:3–6",
            "Colossenses 1:15–17",
            "Hebreus 4:3, 10"
        ),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Seja muito bem-vindo ao I.D.E. — Boas Notícias. Eu sou o seu guia nesta jornada de Gênesis ao Apocalipse, e hoje nós começamos a primeira de vinte e oito aulas feitas para você estudar a Bíblia sem pressa, sem medo e com total clareza."),
            DialogueLine(PodcastSpeaker.HOST_2, "É uma alegria enorme abrir essa série com você. Muita gente abre a Bíblia achando que vai encontrar um manual frio de regras, uma lista de cobranças ou um livro feito para apontar o dedo para os nossos erros. Mas quando a gente volta lá para a primeira página, descobre uma história completamente diferente."),
            DialogueLine(PodcastSpeaker.HOST_1, "Exatamente. A Bíblia não começa no capítulo 3 de Gênesis, onde entra o pecado. Ela começa no capítulo 1. Antes de existir qualquer mandamento escrito em tábuas de pedra, antes de existir qualquer templo feito por mãos humanas ou qualquer lista de obrigações religiosas, existia um Rei, um Reino perfeito e um relacionamento de amor face a face."),
            DialogueLine(PodcastSpeaker.HOST_2, "E olha como o texto de Gênesis 1 abre a cortina da história: \"No princípio, criou Deus os céus e a terra.\" E logo no versículo 2, a gente vê o Espírito de Deus se movendo sobre as águas, trazendo ordem, vida e plenitude onde antes havia vazio."),
            DialogueLine(PodcastSpeaker.HOST_1, "Isso mostra algo poderoso logo de cara: Deus não cria o universo negociando com ninguém nem exigindo sacrifícios. Ele cria por transbordamento de amor e governa pela Sua Palavra. E o Novo Testamento, lá em Colossenses capítulo 1, versículo 16, tira qualquer dúvida sobre quem era essa Palavra criadora: todas as coisas foram criadas por meio de Jesus e para Ele. O Reino sempre esteve nas mãos do Filho."),
            DialogueLine(PodcastSpeaker.HOST_2, "Quer dizer que Jesus não é um \"plano B\" que surgiu só no Novo Testamento porque a humanidade deu errado?"),
            DialogueLine(PodcastSpeaker.HOST_1, "De jeito nenhum! Jesus é o Rei Criador desde o primeiro segundo da criação. E quando Deus prepara o Jardim do Éden, no capítulo 2 de Gênesis, Ele não está montando apenas um parque bonito. Na linguagem de toda a Bíblia, o Éden funciona como o primeiro santuário da terra — o ponto de encontro onde o Céu e a Terra se tocavam."),
            DialogueLine(PodcastSpeaker.HOST_2, "E ali não tinha cortina separando, não tinha ritual complexo de purificação, não tinha intermediário humano. Deus caminhava livremente com o ser humano na viração do dia. A presença de Deus era natural, acessível e constante."),
            DialogueLine(PodcastSpeaker.HOST_1, "E é dentro desse ambiente de intimidade que Deus faz a Sua obra-prima: Ele cria o ser humano à Sua imagem e semelhança. Repare no peso disso. Deus não criou empregados assustados tentando ganhar aprovação para não serem demitidos. Ele criou filhos e representantes reais para governar, cuidar e expandir a beleza do Éden por toda a terra."),
            DialogueLine(PodcastSpeaker.HOST_2, "Isso muda tudo na forma como a gente enxerga o nosso valor. A nossa identidade original não nasce do que a gente faz para Deus, mas de quem Deus nos fez ser: imagem e semelhança d'Ele. O cuidado com a criação era parceria e alegria com o Pai, nunca um fardo para tentar comprar o favor divino."),
            DialogueLine(PodcastSpeaker.HOST_1, "Agora presta atenção em um detalhe de Gênesis capítulo 2, versículos 2 e 3, que muita gente lê rápido e perde a beleza da Graça escondida ali: no sétimo dia, Deus descansou de toda a obra que havia feito. Deus descansou porque estava cansado?"),
            DialogueLine(PodcastSpeaker.HOST_2, "Claro que não! O Deus Todo-Poderoso não se cansa. Ele descansou porque a obra estava terminada, perfeita e consumada."),
            DialogueLine(PodcastSpeaker.HOST_1, "Agora faça as contas com a gente: Adão e Eva foram criados no sexto dia. O sétimo dia foi o primeiro dia inteiro de existência deles na terra. Percebe o que isso significa? Eles não trabalharam seis dias para \"merecer\" descansar no sétimo. O primeiro dia completo da vida humana começou dentro do descanso de Deus!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Uau... Eles entraram direto no descanso de uma obra que Deus já havia finalizado!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Essa é a primeira grande sombra da Graça na Bíblia. Primeiro Deus termina a obra inteira; depois o ser humano apenas entra e desfruta daquilo que já está pronto. Lá na frente, o livro de Hebreus, no capítulo 4, vai mostrar que esse descanso original apontava profeticamente para Jesus: quando cremos na obra consumada de Cristo na cruz, nós paramos de tentar nos salvar pelo nosso próprio esforço religioso e entramos no verdadeiro descanso de Deus."),
            DialogueLine(PodcastSpeaker.HOST_2, "Que começo extraordinário! Você foi criado para viver nessa intimidade, nessa identidade de filho e nesse descanso da obra pronta de Deus."),
            DialogueLine(PodcastSpeaker.HOST_1, "E se hoje você olha para a sua vida e sente que está longe demais desse jardim original — carregando culpas, medos ou a sensação de que precisa \"se consertar\" primeiro antes de procurar a Deus — ouça esta boa notícia com atenção: o Rei que criou você nunca desistiu de habitar com você."),
            DialogueLine(PodcastSpeaker.HOST_2, "Não existe nenhum impedimento, nenhuma lista de pré-requisitos e nenhuma barreira entre você e a salvação hoje. O que Jesus fez por você basta. Tudo o que Ele pede é que você creia de todo o coração e dê o passo público da fé através do batismo, mergulhando na nova vida que Ele já conquistou."),
            DialogueLine(PodcastSpeaker.HOST_1, "Aqui no aplicativo I.D.E., se o seu coração ardeu hoje e você quer dar esse passo de fé, você pode tocar no botão de decisão logo abaixo desta aula para encontrar uma igreja cristã perto de você — de qualquer comunidade cristã que professe Jesus como o Salvador do mundo e Rei de um Reino Eterno — e conferir as próximas datas de batismo."),
            DialogueLine(PodcastSpeaker.HOST_2, "Faça também as perguntas de reflexão da Aula 1, baixe o seu guia em PDF e, no seu tempo, sem pressa, nos vemos na Aula 2, onde vamos entender o que aconteceu quando o trono foi usurpado e como Deus respondeu com a primeira grande promessa do Salvador. Até lá!")
        ),
        overview = "A história bíblica não começa com a culpa humana nem com uma lista de exigências legais; ela começa com a graça da criação, com o governo amoroso de Deus e com o Seu desejo de habitar diretamente com a humanidade. Compreender o princípio revela a nossa verdadeira Identidade (filhos feitos à imagem de Deus), o nosso Destino (reinar em comunhão com Cristo) e o propósito da Eternidade (o Reino que não terá fim).",
        pillars = listOf(
            StudyPillar(
                "Cristo é o Rei Criador desde o Princípio",
                "Em Gênesis 1:1–3, Deus cria todas as coisas pela Sua Palavra enquanto o Espírito de Deus se move sobre a criação. Colossenses 1:16 confirma que todas as coisas foram criadas por meio de Jesus e para Ele. O Reino sempre pertenceu ao Filho."
            ),
            StudyPillar(
                "O Éden como Santuário de Comunhão Livre",
                "Antes de existir templo de pedra ou rituais de separação, o Jardim do Éden era o lugar onde Deus e o ser humano caminhavam juntos sem barreiras, medos ou intermediários (Gênesis 2:8–25; 3:8)."
            ),
            StudyPillar(
                "Identidade Antes de Performance",
                "O ser humano foi criado à imagem e semelhança de Deus (Gênesis 1:26–27). Nosso valor não é conquistado por desempenho religioso; ele nasce da filiação e do amor do Criador."
            ),
            StudyPillar(
                "O Descanso da Obra Consumada",
                "No sétimo dia, Deus descansou porque Sua obra estava completa (Gênesis 2:2–3). O primeiro dia inteiro de Adão e Eva começou dentro do descanso de uma obra já pronta por Deus — uma figura profética do descanso espiritual que encontramos hoje na obra consumada de Jesus na cruz (Hebreus 4:3, 10)."
            )
        ),
        meditationVerses = listOf(
            MeditationVerse(
                "Porque nele foram criadas todas as coisas que há nos céus e na terra, visíveis e invisíveis... tudo foi criado por ele e para ele.",
                "Colossenses 1:16"
            ),
            MeditationVerse(
                "Porque aquele que entrou no seu repouso, ele próprio repousou de suas obras, como Deus das suas.",
                "Hebreus 4:10"
            )
        ),
        practicalStep = "Tire 10 minutos hoje em silêncio, abra Gênesis capítulos 1 e 2 e agradeça a Deus porque a sua aceitação diante d'Ele não depende de você tentar \"terminar uma obra\", mas de descansar naquilo que Cristo já realizou por você.",
        quiz = listOf(
            QuizQuestion(
                question = "De acordo com Gênesis 1 e Colossenses 1:16, qual é o papel de Jesus na criação do mundo?",
                options = listOf(
                    "Ele só passou a atuar na história humana no Novo Testamento.",
                    "Ele é a Palavra criadora por meio de quem e para quem todas as coisas foram feitas.",
                    "Ele observou a criação à distância esperando a queda do homem."
                ),
                correctIndex = 1,
                feedback = "Exato! Jesus não é um \"plano B\". Ele é o Rei Criador desde o princípio, e o Reino sempre esteve em Suas mãos."
            ),
            QuizQuestion(
                question = "O que o Jardim do Éden representa na narrativa bíblica?",
                options = listOf(
                    "Apenas um pomar agrícola onde o homem precisava trabalhar duro para ser aceito por Deus.",
                    "O primeiro santuário de comunhão direta, onde Deus habitava com a humanidade sem barreiras ou rituais de separação.",
                    "Um lugar fechado onde Deus se escondia da humanidade."
                ),
                correctIndex = 1,
                feedback = "Isso mesmo! O desejo original de Deus sempre foi morar junto com Seus filhos em intimidade e paz."
            ),
            QuizQuestion(
                question = "O que o descanso de Deus no sétimo dia (Gênesis 2:2–3) nos ensina sobre a Graça?",
                options = listOf(
                    "Que o ser humano precisa acumular boas obras durante a semana para merecer o amor de Deus.",
                    "Que Deus ficou exausto após criar o universo.",
                    "Que Deus terminou a obra por completo e convidou o ser humano a desfrutar de algo que já estava pronto — apontando para o descanso em Cristo (Hebreus 4:10)."
                ),
                correctIndex = 2,
                feedback = "Perfeito! Na Graça, primeiro Deus consuma a obra; depois nós entramos no descanso d'Ele."
            )
        ),
        reflectionPrompt = "Você costuma enxergar seu relacionamento com Deus mais como o de um filho desfrutando da presença do Pai ou como o de alguém tentando cumprir metas religiosas para não ser reprovado? Escreva em poucas linhas o que falou mais forte ao seu coração nesta primeira aula.",
        appealBody = "O Rei que criou você à Sua imagem nunca desistiu de habitar com você. Você não precisa \"se consertar primeiro\", cumprir uma lista de exigências ou esperar estar perfeito para se achegar a Ele. O sacrifício e a obra de Jesus já bastam. Tudo o que Ele pede é que você creia de todo o coração e seja batizado (Marcos 16:15–16), mergulhando publicamente nessa nova vida."
    ),
    StudyLesson(
        lessonNumber = 2,
        blockNumber = 1,
        blockTitle = BLOCK_1_TITLE,
        title = "A Usurpação do Trono e a Primeira Promessa do Salvador",
        summary = "A entrada do pecado e da culpa, e como Deus já anuncia o Descendente que esmagaria a serpente antes de qualquer lei ou sacrifício humano.",
        bibleReferences = listOf("Gênesis 3:1–21", "Romanos 5:12–19", "1 João 3:8"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 2 do I.D.E. — Boas Notícias. Na primeira aula contemplamos o Jardim perfeito. Hoje olhamos de frente para o capítulo 3 de Gênesis: como a desconfiança entrou e como Deus reagiu imediatamente com Graça."),
            DialogueLine(PodcastSpeaker.HOST_2, "Repare na estratégia da serpente: ela não começou atacando uma regra isolada; ela plantou dúvida sobre o caráter bom de Deus. Fez o ser humano achar que Deus estava escondendo algo bom dele."),
            DialogueLine(PodcastSpeaker.HOST_1, "Quando Adão e Eva comeram do fruto, eles tentaram usurpar o trono e definir o bem e o mal por conta própria. E qual foi o efeito imediato? Medo, vergonha e a corrida para se esconder atrás de folhas de figueira."),
            DialogueLine(PodcastSpeaker.HOST_2, "Folhas de figueira são o retrato mais antigo do esforço religioso humano! A gente tenta costurar a própria aparência para disfarçar a culpa, mas isso nunca devolve a paz."),
            DialogueLine(PodcastSpeaker.HOST_1, "E é aí que acontece algo comovente: não é o homem quem sai procurando Deus; é Deus quem caminha no jardim perguntando \"Onde estás?\". E antes mesmo de expulsá-los do jardim, em Gênesis 3:15, Deus pronuncia o primeiro anúncio do Evangelho."),
            DialogueLine(PodcastSpeaker.HOST_2, "A promessa de que o Descendente da mulher esmagaria a cabeça da serpente! Antes de existir qualquer mandamento escrito em pedra ou qualquer templo, Deus já havia decretado a vitória de Jesus."),
            DialogueLine(PodcastSpeaker.HOST_1, "E logo no versículo 21, Deus tira as folhas frágeis que eles costuraram e os veste com túnicas de pele — um símbolo silencioso de que um inocente derramaria sangue para cobrir nossa vergonha. Romanos 5:19 fecha essa ponte: pela obediência de um só, Jesus, muitos são feitos justos."),
            DialogueLine(PodcastSpeaker.HOST_2, "Você não precisa mais se esconder atrás de desculpas ou aparências. O Salvador prometido lá no Éden já venceu. Basta crer de todo o coração e responder ao chamado do batismo!")
        ),
        overview = "Gênesis 3 explica a raiz da dor humana — a ruptura da confiança no Rei Criador — mas revela principalmente a iniciativa imediata da graça de Deus. Antes de qualquer esforço humano, o Pai busca o filho perdido, promete o Descendente vencedor (Gênesis 3:15) e providencia vestes de justiça.",
        pillars = listOf(
            StudyPillar("A Raiz do Pecado é a Desconfiança", "A queda começou quando a humanidade trocou a confiança na bondade de Deus pelo desejo de autonomia fora d'Ele."),
            StudyPillar("Folhas de Figueira vs. Vestes de Deus", "Nossos esforços para esconder a culpa são frágeis; é o próprio Deus quem providencia a cobertura definitiva (Gênesis 3:7, 21)."),
            StudyPillar("O Protoevangelho em Gênesis 3:15", "Deus anuncia que o Descendente da mulher esmagaria a cabeça da serpente — a primeira promessa da cruz e da ressurreição de Cristo."),
            StudyPillar("Do Primeiro Adão ao Último Adão", "Romanos 5:12–19 mostra que onde abundou o pecado pela queda de Adão, superabundou a graça pela obediência de Jesus.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Porei inimizade entre ti e a mulher, entre a tua descendência e o seu descendente. Este te ferirá a cabeça, e tu lhe ferirás o calcanhar.", "Gênesis 3:15"),
            MeditationVerse("Porque, como, pela desobediência de um só homem, muitos se tornaram pecadores, assim também, por meio da obediência de um só, muitos se tornarão justos.", "Romanos 5:19")
        ),
        practicalStep = "Entregue hoje a Deus uma culpa antiga que você tentou esconder com suas próprias forças e declare em oração que você confia nas vestes de justiça que Jesus oferece.",
        quiz = listOf(
            QuizQuestion(
                "Qual foi a primeira reação de Deus após a queda em Gênesis 3?",
                listOf("Abandonar a humanidade até que ela se tornasse perfeita.", "Ir ao encontro do ser humano e anunciar a promessa do Salvador (Gênesis 3:15).", "Entregar imediatamente uma lista de 600 rituais."),
                1,
                "Exato! A graça sempre toma a iniciativa: Deus busca o homem e anuncia a vitória do Descendente."
            ),
            QuizQuestion(
                "O que representam as folhas de figueira costuradas por Adão e Eva?",
                listOf("A tentativa humana insuficiente de cobrir a própria culpa por esforço próprio.", "O plano definitivo de Deus para a salvação.", "Um símbolo da Nova Aliança."),
                0,
                "Isso mesmo! Esforços humanos nunca removem a vergonha; só a provisão de Deus nos cobre de verdade."
            ),
            QuizQuestion(
                "Segundo Romanos 5:19, como nos tornamos justos diante de Deus?",
                listOf("Pela soma de nossos acertos diários.", "Por meio da obediência de um só: Jesus Cristo.", "Evitando errar durante toda a vida."),
                1,
                "Perfeito! A nossa justiça vem da obediência perfeita de Cristo em nosso favor."
            )
        ),
        reflectionPrompt = "Em quais momentos você ainda tenta usar \"folhas de figueira\" para parecer aceitável diante de Deus? Como a promessa de Gênesis 3:15 traz alívio para o seu coração?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 3,
        blockNumber = 1,
        blockTitle = BLOCK_1_TITLE,
        title = "Justiça pela Fé Antes da Lei: Abraão, o Pai da Fé",
        summary = "Abraão é contado como justo pela fé séculos antes de existir qualquer mandamento gravado em pedra ou obrigação ritual.",
        bibleReferences = listOf("Gênesis 12:1–3", "Gênesis 15:1–6", "Romanos 4:1–16", "Gálatas 3:6–9"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Olá! Estamos na Aula 3 do I.D.E. — Boas Notícias. Hoje vamos olhar para o céu estrelado com Abraão e descobrir uma das verdades mais libertadoras de toda a Escritura."),
            DialogueLine(PodcastSpeaker.HOST_2, "Muita gente imagina que no Antigo Testamento as pessoas eram salvas cumprindo a Lei, e só no Novo Testamento veio a fé. Mas Paulo desmonta essa ideia usando justamente Abraão!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Veja a cronologia: Abraão viveu mais de quatrocentos anos antes de Moisés receber os Dez Mandamentos no Sinai. E lá em Gênesis 15:6 está escrito: \"Abraão creu no Senhor, e isso lhe foi imputado para justiça.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "Sem tábuas de pedra, sem templo, sem circuncisão ainda! Abraão simplesmente confiou na promessa de um Deus fiel, e Deus o declarou justo gratuitamente."),
            DialogueLine(PodcastSpeaker.HOST_1, "Em Romanos 4, Paulo usa a linguagem contábil: quem trabalha recebe salário como obrigação; mas quem crê recebe justiça como presente — graça pura. E Gálatas 3:8 diz que Deus já anunciava o Evangelho a Abraão quando prometeu abençoar todas as famílias da terra nele."),
            DialogueLine(PodcastSpeaker.HOST_2, "Isso significa que a família da fé sempre foi aberta a todos os povos. Se você crê em Jesus hoje, você é herdeiro da mesma promessa feita a Abraão — sem precisar carregar fardos legais para provar seu valor.")
        ),
        overview = "Séculos antes do Monte Sinai, Deus estabelece o padrão eterno de como o ser humano é reconciliado com Ele: pela fé na Sua promessa. Abraão não conquistou justiça por desempenho ritual; ele creu no Senhor e recebeu justiça como dádiva.",
        pillars = listOf(
            StudyPillar("A Fé Veio Antes da Lei", "Abraão foi justificado mais de 430 anos antes de existir a Lei mosaica, provando que a salvação sempre foi pela graça mediante a fé."),
            StudyPillar("Promessa Universal para Todas as Famílias", "Em Gênesis 12:3 Deus já revela Seu plano missionário global: abençoar todas as nações em Cristo, o Descendente de Abraão."),
            StudyPillar("Presente, Não Salário", "Romanos 4:4–5 contrasta salário (mérito) com dádiva (graça). Deus justifica o que confia n'Ele, não o que tenta pagar uma dívida.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Ele creu no Senhor, e isso lhe foi imputado para justiça.", "Gênesis 15:6"),
            MeditationVerse("Sabei, pois, que os da fé é que são filhos de Abraão.", "Gálatas 3:7")
        ),
        practicalStep = "Olhe para o céu esta noite como Abraão fez e agradeça a Deus porque Suas promessas em Cristo dependem da fidelidade d'Ele, não da perfeição do seu histórico.",
        quiz = listOf(
            QuizQuestion(
                "Como Abraão foi considerado justo diante de Deus em Gênesis 15:6?",
                listOf("Cumprindo todos os mandamentos do Monte Sinai.", "Crendo na promessa do Senhor.", "Construindo o templo de Jerusalém."),
                1,
                "Exato! Abraão creu no Senhor séculos antes da Lei do Sinai, e a fé lhe foi contada como justiça."
            ),
            QuizQuestion(
                "Qual contraste Paulo faz em Romanos 4 para explicar a graça?",
                listOf("Salário ganho por obras versus dádiva recebida pela fé.", "Riqueza material versus pobreza.", "Velhice versus juventude."),
                0,
                "Muito bem! A salvação não é salário que você conquista, mas presente que Deus dá a quem crê."
            ),
            QuizQuestion(
                "Segundo Gálatas 3:7, quem são os verdadeiros filhos de Abraão?",
                listOf("Apenas quem segue rituais antigos.", "Os que são da fé em Cristo.", "Quem nunca cometeu erros."),
                1,
                "Perfeito! Todos os que creem em Jesus fazem parte da família da promessa."
            )
        ),
        reflectionPrompt = "Como saber que Abraão foi justificado pela fé antes de qualquer lei escrita muda a maneira como você mede a sua própria aceitação diante de Deus?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 4,
        blockNumber = 1,
        blockTitle = BLOCK_1_TITLE,
        title = "A Aliança de Promessa vs. A Aliança de Esforço",
        summary = "O contraste entre depender da promessa incondicional de Deus e tentar viver sob a lógica do \"faça isso para viver\".",
        bibleReferences = listOf("Gênesis 15:7–21", "Gálatas 3:15–18", "Gálatas 4:21–31"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 4 do I.D.E. — Boas Notícias! Hoje vamos testemunhar uma das cenas mais impressionantes do Antigo Testamento: a ratificação da aliança em Gênesis 15."),
            DialogueLine(PodcastSpeaker.HOST_2, "Naquele tempo, quando duas partes faziam um acordo solene, elas passavam juntas pelo meio dos animais partidos, dizendo: \"Se eu quebrar o acordo, aconteça isso comigo.\" Mas em Gênesis 15 acontece algo inesperado!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Deus faz cair um sono profundo sobre Abraão. E enquanto Abraão dorme, apenas uma tocha de fogo — simbolizando o próprio Deus — passa entre os pedaços. Deus assumiu sozinho os dois lados da aliança!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Que imagem linda da cruz! Deus estava dizendo: \"Abraão, se você falhar, Eu mesmo pagarei o preço da quebra da aliança.\" Essa é a aliança de promessa incondicional."),
            DialogueLine(PodcastSpeaker.HOST_1, "Em Gálatas 3 e 4, Paulo alerta os cristãos para não trocarem essa liberdade pela aliança de esforço humano. A Lei que veio 430 anos depois não pode anular a promessa que Deus já havia garantido."),
            DialogueLine(PodcastSpeaker.HOST_2, "Viver sob esforço gera ansiedade constante: \"Será que eu fiz o suficiente?\" Viver sob a promessa gera paz e filhos livres. Hoje você pode descansar na aliança que Jesus selou com o próprio sangue.")
        ),
        overview = "Em Gênesis 15, Deus ratifica uma aliança unilateral enquanto Abraão dorme, assumindo sobre Si a garantia da promessa. Gálatas 3 e 4 contrastam essa vida de filhos da promessa com a escravidão espiritual de tentar merecer Deus pelo próprio esforço.",
        pillars = listOf(
            StudyPillar("Deus Passou Sozinho Entre os Pedaços", "Na cerimônia de Gênesis 15:17, somente a presença de Deus atravessa o corredor, mostrando que a salvação depende da fidelidade de Deus, não da força humana."),
            StudyPillar("A Lei Não Anula a Promessa", "Gálatas 3:17 ensina que a aliança posterior do Sinai não revoga a promessa anterior feita em Cristo."),
            StudyPillar("Filhos da Liberdade, Não Escravos do Medo", "Em Gálatas 4:21–31, quem confia na promessa vive como filho livre, não como servo ansioso tentando comprar herança.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Uma aliança já anteriormente confirmada por Deus, a lei, que veio quatrocentos e trinta anos depois, não a pode ab-rogar, de forma que venha a desfazer a promessa.", "Gálatas 3:17"),
            MeditationVerse("Nós, porém, irmãos, somos filhos da promessa.", "Gálatas 4:28")
        ),
        practicalStep = "Sempre que surgir o pensamento \"preciso fazer mais para Deus me aceitar\", lembre-se da tocha de fogo em Gênesis 15 e responda: \"Jesus já garantiu a aliança por mim.\"",
        quiz = listOf(
            QuizQuestion(
                "Por que o fato de somente Deus passar entre os animais partidos em Gênesis 15 é tão significativo?",
                listOf("Porque Abraão não quis participar.", "Porque Deus assumiu unilateralmente a garantia e o custo da aliança.", "Porque a aliança foi cancelada."),
                1,
                "Exato! Deus colocou sobre Si mesmo a fidelidade da promessa, apontando para o sacrifício de Cristo."
            ),
            QuizQuestion(
                "Segundo Gálatas 3:17, a chegada da Lei 430 anos depois anulou a promessa feita a Abraão?",
                listOf("Sim, substituiu a fé por obras.", "Não, a Lei jamais poderia desfazer a promessa já confirmada por Deus.", "Sim, mas apenas para os gentios."),
                1,
                "Isso mesmo! A promessa da graça permanece firme e inabalável."
            ),
            QuizQuestion(
                "Qual é a identidade de quem confia na promessa de Deus segundo Gálatas 4:28?",
                listOf("Filhos da promessa e da liberdade.", "Funcionários em período de teste.", "Devedores sob auditoria."),
                0,
                "Perfeito! Em Cristo somos filhos livres da promessa."
            )
        ),
        reflectionPrompt = "Você percebe em sua caminhada cristã a diferença entre agir por amor como filho da promessa e agir por medo para tentar garantir sua aprovação?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 5,
        blockNumber = 1,
        blockTitle = BLOCK_1_TITLE,
        title = "O Cordeiro da Páscoa e a Redenção pelo Sangue",
        summary = "O livramento do Egito pela graça do cordeiro, apontando para Cristo como a nossa Páscoa perfeita.",
        bibleReferences = listOf("Êxodo 12:1–13", "João 1:29", "1 Coríntios 5:7", "1 Pedro 1:18–19"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Chegamos à Aula 5 do I.D.E. — Boas Notícias. Hoje vamos à noite da libertação no Egito, em Êxodo capítulo 12, onde Deus desenha o retrato mais vívido do Evangelho no Antigo Testamento."),
            DialogueLine(PodcastSpeaker.HOST_2, "Repare bem na ordem dos fatos: Israel era escravo no Egito e não tinha nenhuma condição de se libertar sozinho. E Deus não entregou os Dez Mandamentos no Egito dizendo \"cumpram isso para eu libertar vocês\"!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Exatamente! A libertação veio primeiro, inteiramente pela graça do sangue de um cordeiro sem defeito aplicado nos umbrais da porta. E ouça o que Deus disse em Êxodo 12:13: \"Quando eu vir o sangue, passarei por cima de vós.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "Ele não disse: \"Quando eu ver o quão espirituais vocês estão lá dentro de casa.\" A segurança da família não dependia da coragem ou do nível de perfeição de quem estava atrás da porta, mas do sangue do cordeiro sobre a porta!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Séculos depois, quando João Batista olhou para Jesus chegando às margens do Jordão, ele exclamou em João 1:29: \"Eis o Cordeiro de Deus, que tira o pecado do mundo!\" E Paulo completa em 1 Coríntios 5:7: \"Cristo, nossa Páscoa, foi sacrificado por nós.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "Nossa libertação do pecado já foi paga pelo sangue precioso de Jesus. Quando cremos n'Ele, estamos seguros sob o Cordeiro e livres para caminhar em novidade de vida.")
        ),
        overview = "A Páscoa de Êxodo 12 revela o princípio central da redenção bíblica: Deus liberta primeiro pela graça do Cordeiro substituto. O que garantiu a proteção de cada casa não foi o mérito de seus moradores, mas o sangue aplicado na porta — sombra direta de Jesus, o Cordeiro de Deus.",
        pillars = listOf(
            StudyPillar("Redenção Antes de Qualquer Regra", "Deus tirou Israel da escravidão no Egito pela graça antes de apresentar a Lei no Sinai. A graça sempre precede a caminhada."),
            StudyPillar("A Segurança Está no Sangue do Cordeiro", "Em Êxodo 12:13, Deus olha para o sangue na porta — simbolizando que nossa paz diante de Deus repousa na suficiência de Cristo."),
            StudyPillar("Cristo, Nossa Páscoa Definitiva", "João 1:29 e 1 Coríntios 5:7 confirmam que Jesus é o Cordeiro sem defeito que remove o pecado do mundo uma vez por todas.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Eis o Cordeiro de Deus, que tira o pecado do mundo!", "João 1:29"),
            MeditationVerse("Pois também Cristo, nosso Cordeiro pascal, foi imolado.", "1 Coríntios 5:7")
        ),
        practicalStep = "Ao ler Êxodo 12:13 hoje, substitua qualquer insegurança sobre a sua salvação pela confiança tranquila de que o Pai vê a obra perfeita do Cordeiro sobre a sua vida.",
        quiz = listOf(
            QuizQuestion(
                "Na noite da Páscoa em Êxodo 12:13, o que garantiu o livramento das famílias dentro das casas?",
                listOf("O nível de perfeição moral dos moradores.", "O sangue do cordeiro aplicado nos umbrais da porta.", "O pagamento de um imposto ao faraó."),
                1,
                "Exato! Deus disse: \"Quando eu vir o sangue, passarei por cima de vós.\" Nossa segurança está no Cordeiro."
            ),
            QuizQuestion(
                "Qual foi a ordem histórica da ação de Deus com Israel?",
                listOf("Primeiro a Lei no Sinai, depois a libertação do Egito.", "Primeiro a libertação pela graça do Cordeiro, depois a caminhada no deserto.", "Primeiro a construção do templo em Jerusalém."),
                1,
                "Muito bem! Deus salva e liberta primeiro pela graça; nunca exige mérito prévio para resgatar."
            ),
            QuizQuestion(
                "Como João Batista identificou Jesus em João 1:29?",
                listOf("Como o Cordeiro de Deus que tira o pecado do mundo.", "Como um novo legislador severo.", "Como um líder político do Egito."),
                0,
                "Perfeito! Jesus cumpre plenamente o simbolismo da Páscoa."
            )
        ),
        reflectionPrompt = "O que muda em sua paz interior ao perceber que Deus olha para a suficiência do Cordeiro Jesus em seu favor, e não para um placar diário dos seus acertos?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 6,
        blockNumber = 1,
        blockTitle = BLOCK_1_TITLE,
        title = "O Papel da Lei no Sinai: Um Tutor Até Cristo",
        summary = "A função histórica e pedagógica dos Dez Mandamentos: revelar a santidade de Deus, expor nossa incapacidade de nos salvar pelas obras e conduzir até Jesus.",
        bibleReferences = listOf("Êxodo 19–20", "Romanos 3:19–20", "Gálatas 3:19–25"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Seja bem-vindo à Aula 6 do I.D.E. — Boas Notícias. Hoje vamos responder a uma pergunta que gera confusão há séculos: afinal, por que Deus deu a Lei no Monte Sinai?"),
            DialogueLine(PodcastSpeaker.HOST_2, "Essa pergunta é essencial! Se a promessa já existia em Abraão e a redenção veio pelo Cordeiro, para que serviram os Dez Mandamentos escritos em pedra?"),
            DialogueLine(PodcastSpeaker.HOST_1, "A própria Bíblia responde com total clareza em Romanos 3:20 e Gálatas 3:19–25. A Lei nunca foi dada como escada para o homem subir até o céu! Pelo contrário: \"pela lei vem o pleno conhecimento do pecado.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "É como um espelho ou um exame de raio-X! O espelho mostra a sujeira no rosto, mas você não lava o rosto com o espelho. O raio-X revela a fratura, mas quem cura é o Médico."),
            DialogueLine(PodcastSpeaker.HOST_1, "Excelente comparação! Paulo usa em Gálatas 3:24 a imagem do \"aio\" ou \"tutor\" — aquele responsável que conduzia a criança pela mão até chegar à presença do Mestre. A Lei revelou a santidade de Deus, expôs nossa total incapacidade de nos salvar por obras e nos conduziu diretamente aos braços de Cristo!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E veja o versículo 25 de Gálatas 3: \"Mas, tendo vindo a fé, já não permanecemos subordinados ao aio.\" Quando a Lei cumpre seu papel de nos levar a Jesus, deixamos o medo da condenação para viver livres na fé!")
        ),
        overview = "Os Dez Mandamentos no Sinai revelaram a santidade absoluta de Deus e cumpriram uma função histórica e pedagógica: servir como espelho que expõe nossa incapacidade de auto-salvação e como tutor que conduz a humanidade diretamente até Jesus Cristo.",
        pillars = listOf(
            StudyPillar("A Lei Nunca Foi Caminho de Salvação", "Romanos 3:20 afirma categoricamente que ninguém será justificado diante de Deus por obras da Lei."),
            StudyPillar("Espelho da Santidade e Diagnóstico Humano", "A Lei revela quem Deus é e mostra com honestidade que nenhum ser humano consegue alcançar a perfeição exigida por conta própria."),
            StudyPillar("Tutor Até a Chegada de Cristo", "Em Gálatas 3:24–25, a Lei funciona como pedagogo provisório até a vinda de Jesus, para que sejamos justificados pela fé.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Visto que ninguém será justificado diante dele por obras da lei, em razão de que pela lei vem o pleno conhecimento do pecado.", "Romanos 3:20"),
            MeditationVerse("De maneira que a lei nos serviu de aio para nos conduzir a Cristo, a fim de que fôssemos justificados por fé.", "Gálatas 3:24")
        ),
        practicalStep = "Agradeça a Deus hoje porque você não precisa escalar o Monte Sinai para ser aceito — o próprio Jesus desceu ao nosso encontro para cumprir toda a justiça por nós.",
        quiz = listOf(
            QuizQuestion(
                "Segundo Romanos 3:20, qual é o papel principal da Lei diante do ser humano?",
                listOf("Servir como lista de pontos para comprar o céu.", "Trazer o pleno conhecimento do pecado, mostrando que ninguém se justifica por obras.", "Substituir o sacrifício de Cristo."),
                1,
                "Exato! A Lei funciona como diagnóstico que revela nossa necessidade urgente de um Salvador."
            ),
            QuizQuestion(
                "Qual figura Paulo utiliza em Gálatas 3:24 para descrever a função da Lei?",
                listOf("Um tutor (aio) que conduz até Cristo.", "Um contrato eterno de cobrança.", "Um muro que impede a aproximação de Deus."),
                0,
                "Isso mesmo! A Lei cumpriu o papel pedagógico de apontar e conduzir diretamente a Jesus."
            ),
            QuizQuestion(
                "O que acontece quando chegamos à fé em Cristo, segundo Gálatas 3:25?",
                listOf("Continuamos escravos do medo da condenação.", "Já não permanecemos subordinados ao tutor, pois estamos em Cristo pela fé.", "Precisamos voltar aos sacrifícios do Sinai."),
                1,
                "Perfeito! Em Cristo vivemos como filhos livres pela fé."
            )
        ),
        reflectionPrompt = "De que maneira entender a Lei como um espelho e tutor — e não como escada para merecer o céu — traz leveza e clareza para a sua fé?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 7,
        blockNumber = 1,
        blockTitle = BLOCK_1_TITLE,
        title = "O Tabernáculo no Deserto: Sombras do Verdadeiro Santuário",
        summary = "As peças e rituais do tabernáculo terreno como figuras temporárias de realidades espirituais que só se completam em Cristo.",
        bibleReferences = listOf("Êxodo 25:8–9", "Hebreus 8:1–6", "Hebreus 9:1–12"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Chegamos ao encerramento do Bloco 1 — Aula 7 do I.D.E. — Boas Notícias! Hoje vamos entrar no Tabernáculo no deserto e descobrir como cada peça ali apontava como uma seta luminosa para Jesus."),
            DialogueLine(PodcastSpeaker.HOST_2, "Em Êxodo 25:8 Deus diz algo muito afetuoso: \"E me farão um santuário, para que eu possa habitar no meio deles.\" É o mesmo desejo do Jardim do Éden voltando à cena!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Sim! Mas repare na diferença: por causa do pecado, havia cortinas, um véu espesso e sacrifícios diários de animais que nunca podiam terminar. A carta aos Hebreus, nos capítulos 8 e 9, chama todo aquele sistema de \"figura\" e \"sombra\"."),
            DialogueLine(PodcastSpeaker.HOST_2, "Cada mobília falava de Jesus: o altar de sacrifício apontava para a cruz; a pia de água para a purificação; o pão da proposição para Jesus, o Pão da Vida; o candelabro para a Luz do Mundo; e o incenso para Sua intercessão!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Mas Hebreus 9:8–12 deixa um ponto cristalino: enquanto o primeiro tabernáculo estava de pé com seus rituais repetitivos, o caminho direto ao Pai ainda não estava plenamente manifestado. Tudo aquilo era temporário até o tempo da reforma — a vinda de Cristo!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Quando Jesus veio, Ele não trouxe mais sombras; Ele trouxe a realidade! Hoje você não precisa mais ficar do lado de fora de uma cortina. Em Jesus, Deus habita com você e em você.")
        ),
        overview = "O tabernáculo no deserto expressava o desejo de Deus de habitar com Seu povo, mas seus rituais repetitivos e o véu de separação eram sombras pedagógicas e temporárias (Hebreus 8–9) apontando para a realidade plena que Jesus inaugura.",
        pillars = listOf(
            StudyPillar("Deus Deseja Habitar no Meio do Povo", "Êxodo 25:8 ecoa o Éden e aponta para a encarnação: \"O Verbo se fez carne e tabernaculou entre nós\" (João 1:14)."),
            StudyPillar("Cada Peça Aponta Para Cristo", "Altar, água, pão, luz e incenso eram ilustrações visuais da pessoa e da obra redentora de Jesus."),
            StudyPillar("Sombras Temporárias vs. Realidade Definitiva", "Hebreus 8:5 e 9:9–12 mostram que os rituais terrenos eram provisórios e não aperfeiçoavam a consciência; só Cristo obtém eterna redenção.")
        ),
        meditationVerses = listOf(
            MeditationVerse("E me farão um santuário, para que eu possa habitar no meio deles.", "Êxodo 25:8"),
            MeditationVerse("Cristo, porém, vindo como sumo sacerdote dos bens já realizados... entrou no Santo dos Santos, uma vez por todas, tendo obtido eterna redenção.", "Hebreus 9:11–12")
        ),
        practicalStep = "Celebre hoje o fim do Bloco 1! Lembre-se de que você não vive mais nas sombras e barreiras do antigo tabernáculo, mas na comunhão aberta pela obra de Jesus.",
        quiz = listOf(
            QuizQuestion(
                "Como a carta aos Hebreus (8:5; 9:9) descreve o tabernáculo terreno e seus rituais?",
                listOf("Como figuras e sombras temporárias das realidades que se cumprem em Cristo.", "Como o meio definitivo de salvação até hoje.", "Como uma invenção sem significado espiritual."),
                0,
                "Exato! Todo o tabernáculo era uma maquete pedagógica que apontava para Jesus."
            ),
            QuizQuestion(
                "Qual desejo profundo de Deus aparece em Êxodo 25:8?",
                listOf("Ficar isolado e inacessível.", "Habitar no meio do Seu povo.", "Substituir o amor por burocracia."),
                1,
                "Isso mesmo! De Gênesis ao Apocalipse, o coração de Deus deseja morar com Seus filhos."
            ),
            QuizQuestion(
                "De acordo com Hebreus 9:12, quantas vezes Cristo precisou entrar no verdadeiro santuário para obter eterna redenção?",
                listOf("Todos os anos repetidamente.", "Uma vez por todas.", "Ainda não entrou."),
                1,
                "Perfeito! A redenção obtida por Jesus é definitiva e eterna."
            )
        ),
        reflectionPrompt = "Ao concluir o Bloco 1 (da Criação ao Tabernáculo), qual descoberta sobre a Graça de Deus mais transformou a sua visão da Bíblia até agora?",
        appealBody = DEFAULT_APPEAL_BODY
    )
)
