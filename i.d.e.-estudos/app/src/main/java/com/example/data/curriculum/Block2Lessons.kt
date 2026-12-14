package com.example.data.curriculum

import com.example.data.model.DialogueLine
import com.example.data.model.MeditationVerse
import com.example.data.model.PodcastSpeaker
import com.example.data.model.QuizQuestion
import com.example.data.model.StudyLesson
import com.example.data.model.StudyPillar

private const val BLOCK_2_TITLE = "O Reino em Israel, os Profetas e a Nova Aliança"

private const val DEFAULT_APPEAL_BODY =
    "Não há nenhuma barreira ou requisito humano impedindo você de se entregar a Jesus hoje. O Rei eterno prometido pelos profetas já inaugurou a Nova Aliança. Creia de todo o coração e dê o passo livre do batismo (Marcos 16:15–16)."

val block2Lessons: List<StudyLesson> = listOf(
    StudyLesson(
        lessonNumber = 8,
        blockNumber = 2,
        blockTitle = BLOCK_2_TITLE,
        title = "A Aliança com Davi e a Promessa do Trono Eterno",
        summary = "A promessa de um Rei cuja casa e Reino não terão fim, apontando diretamente para o senhorio eterno de Jesus.",
        bibleReferences = listOf("2 Samuel 7:12–16", "Salmo 2:6–8", "Lucas 1:32–33"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo ao Bloco 2 do I.D.E. — Boas Notícias! Na Aula 8 mergulhamos na promessa do trono eterno feita ao rei Davi em 2 Samuel 7."),
            DialogueLine(PodcastSpeaker.HOST_2, "É curioso como Davi quis construir uma casa de cedro para Deus, mas Deus inverte tudo e diz: \"Eu é que vou edificar uma casa para você, e o trono do seu descendente será firme para sempre!\""),
            DialogueLine(PodcastSpeaker.HOST_1, "Sempre a mesma lógica da Graça! Não é o ser humano construindo algo para impressionar a Deus, mas Deus construindo um Reino eterno para abençoar a humanidade. Nenhum rei terreno vive para sempre — nem Davi, nem Salomão."),
            DialogueLine(PodcastSpeaker.HOST_2, "Então quando o anjo Gabriel aparece para Maria em Lucas 1:32–33 e diz que o Senhor dará a Jesus o trono de Davi e que do Seu Reino não haverá fim, o quebra-cabeça se fecha!"),
            DialogueLine(PodcastSpeaker.HOST_1, "Exatamente! Jesus é o Rei Ungido do Salmo 2 e o herdeiro eterno de 2 Samuel 7. O governo d'Ele não é instável, corruptível nem passageiro."),
            DialogueLine(PodcastSpeaker.HOST_2, "Descansar sob o reinado de Jesus significa saber que a nossa história está nas mãos de um Rei bom cujo trono nunca será derrubado.")
        ),
        overview = "Em 2 Samuel 7, Deus promete a Davi um Descendente cujo trono e Reino permanecerão para sempre. Essa promessa atravessa os Salmos e se cumpre literalmente em Jesus Cristo (Lucas 1:32–33), o Rei eterno.",
        pillars = listOf(
            StudyPillar("Deus Edifica a Casa", "Antes que Davi pudesse construir um templo, Deus prometeu edificar uma linhagem eterna — revelando que o Reino é obra divina."),
            StudyPillar("Um Trono Que Jamais Terá Fim", "Reinos humanos passam, mas a promessa de 2 Samuel 7:16 aponta para um Rei imortal cujo governo é eterno."),
            StudyPillar("Jesus, o Cumprimento da Aliança Davídica", "Lucas 1:32–33 declara que Jesus é o Filho do Altíssimo que recebe o trono eterno prometido a Davi.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Porém a tua casa e o teu reino serão firmados para sempre diante de ti; teu trono será estabelecido para sempre.", "2 Samuel 7:16"),
            MeditationVerse("Ele reinará para sempre sobre a casa de Jacó, e o seu reinado não terá fim.", "Lucas 1:33")
        ),
        practicalStep = "Entregue hoje as áreas incertas do seu futuro ao senhorio de Jesus, lembrando que o Reino d'Ele não balança com as crises deste mundo.",
        quiz = listOf(
            QuizQuestion(
                "Qual foi a grande promessa que Deus fez a Davi em 2 Samuel 7:12–16?",
                listOf("Que Israel nunca mais passaria por dificuldades.", "Que levantaria um Descendente cujo trono e Reino seriam estabelecidos para sempre.", "Que Davi jamais morreria."),
                1,
                "Exato! Deus prometeu um Reino eterno que se cumpre em Jesus Cristo."
            ),
            QuizQuestion(
                "Onde o Novo Testamento confirma que Jesus é o cumprimento dessa promessa?",
                listOf("No anúncio do anjo Gabriel a Maria em Lucas 1:32–33.", "Apenas em livros fora da Bíblia.", "Essa promessa nunca se cumpriu."),
                0,
                "Isso mesmo! Lucas 1:32–33 liga diretamente Jesus ao trono eterno de Davi."
            ),
            QuizQuestion(
                "O que a resposta de Deus a Davi ensina sobre a iniciativa da Graça?",
                listOf("Que primeiro precisamos construir grandes obras para Deus nos amar.", "Que é Deus quem toma a iniciativa de construir o Seu Reino em nosso favor.", "Que Deus precisa de palácios humanos para habitar."),
                1,
                "Perfeito! O Reino é presente da fidelidade de Deus."
            )
        ),
        reflectionPrompt = "O que muda em sua ansiedade diária quando você confia que Jesus já reina sobre um trono eterno e inabalável?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 9,
        blockNumber = 2,
        blockTitle = BLOCK_2_TITLE,
        title = "O Verdadeiro Adorador: Coração Quebrantado Acima de Rituais",
        summary = "Deus nunca buscou sacrifícios mecânicos ou aparência religiosa sem transformação interior.",
        bibleReferences = listOf("Salmo 51:16–17", "Isaías 1:11–17", "Miqueias 6:6–8"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Olá! Bem-vindo à Aula 9 do I.D.E. — Boas Notícias. Hoje vamos ouvir o recado sincero dos salmistas e profetas sobre o que realmente alegra o coração de Deus."),
            DialogueLine(PodcastSpeaker.HOST_2, "É surpreendente ler Isaías capítulo 1 e ouvir Deus dizendo que estava cansado de festas solenes, incenso e sacrifícios vazios! Como assim? Não foi o próprio Deus quem instituiu o culto?"),
            DialogueLine(PodcastSpeaker.HOST_1, "Foi sim — mas nunca como um teatro mecânico para compensar um coração duro ou injusto! Em Salmo 51:17, depois de falhar gravemente, Davi descobre a verdade: \"Sacrifícios agradáveis a Deus são o espírito quebrantado; coração compungido e contrito não o desprezarás.\""),
            DialogueLine(PodcastSpeaker.HOST_2, "E Miqueias 6:8 resume a espiritualidade autêntica com beleza de tirar o fôlego: praticar a justiça, amar a misericórdia e andar humildemente com o teu Deus."),
            DialogueLine(PodcastSpeaker.HOST_1, "Deus não procura atores religiosos que cumprem um checklist externo enquanto vivem cheios de medo ou orgulho. Ele procura filhos verdadeiros, transparentes, transformados por dentro pela graça."),
            DialogueLine(PodcastSpeaker.HOST_2, "Que alívio saber que podemos chegar diante de Deus exatamente como somos — com sinceridade de coração — e ser acolhidos pelo Pai.")
        ),
        overview = "Os profetas e o Salmo 51 desmascaram a religiosidade performática. Deus nunca se agradou de rituais mecânicos desconectados do amor; Ele acolhe um coração sincero e quebrantado que caminha em humildade, justiça e misericórdia.",
        pillars = listOf(
            StudyPillar("Deus Rejeita Religiosidade de Fachada", "Isaías 1:11–17 mostra que rituais sem amor ao próximo e sem sinceridade não impressionam a Deus."),
            StudyPillar("O Sacrifício de um Coração Sincero", "No Salmo 51:16–17, Davi reconhece que Deus valoriza a transparência e o quebrantamento acima de ofertas externas."),
            StudyPillar("Justiça, Misericórdia e Humildade", "Miqueias 6:8 aponta para uma fé relacional que transborda em bondade prática no dia a dia.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Sacrifícios agradáveis a Deus são o espírito quebrantado; coração compungido e contrito, não o desprezarás, ó Deus.", "Salmo 51:17"),
            MeditationVerse("Que é o que o Senhor pede de ti, senão que pratiques a justiça, e ames a misericórdia, e andes humildemente com o teu Deus?", "Miqueias 6:8")
        ),
        practicalStep = "Faça hoje uma oração totalmente honesta com Deus, sem palavras ensaiadas, e pratique um gesto concreto de misericórdia com alguém próximo.",
        quiz = listOf(
            QuizQuestion(
                "Por que Deus criticou os sacrifícios e festas religiosas em Isaías 1:11–17?",
                listOf("Porque eram feitos mecanicamente, sem sinceridade de coração nem amor ao próximo.", "Porque Deus não gosta de música.", "Porque os animais eram pequenos demais."),
                0,
                "Exato! Deus nunca quis aparência religiosa vazia, mas relacionamento verdadeiro."
            ),
            QuizQuestion(
                "Segundo o Salmo 51:17, o que Deus jamais despreza?",
                listOf("Um currículo religioso impecável.", "Um espírito quebrantado e coração contrito.", "Ofertas feitas por obrigação."),
                1,
                "Isso mesmo! A honestidade humilde encontra sempre braços abertos no Pai."
            ),
            QuizQuestion(
                "Qual tripé de vida resume Miqueias 6:8?",
                listOf("Rituais complexos, medo e isolamento.", "Praticar a justiça, amar a misericórdia e andar humildemente com Deus.", "Competição religiosa, culpa e aparência."),
                1,
                "Perfeito! Essa é a marca de quem conhece a graça de perto."
            )
        ),
        reflectionPrompt = "Existe alguma área em que sua fé acabou se tornando automática ou baseada em aparência? Como voltar à simplicidade de andar humildemente com Deus?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 10,
        blockNumber = 2,
        blockTitle = BLOCK_2_TITLE,
        title = "O Servo Sofredor que Carrega a Nossa Culpa",
        summary = "A profecia de como o Rei se entregaria como sacrifício substitutivo para nos dar paz e reconciliação com Deus.",
        bibleReferences = listOf("Isaías 53:1–12", "2 Coríntios 5:21", "1 Pedro 2:24"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 10 do I.D.E. — Boas Notícias. Hoje entramos em terreno sagrado: o capítulo 53 de Isaías, escrito cerca de setecentos anos antes do nascimento de Jesus."),
            DialogueLine(PodcastSpeaker.HOST_2, "Quando lemos Isaías 53, parece que o profeta estava em pé ao lado da cruz! \"Ele foi traspassado pelas nossas transgressões e moído pelas nossas iniquidades; o castigo que nos traz a paz estava sobre ele.\""),
            DialogueLine(PodcastSpeaker.HOST_1, "Essa é a grande troca do Evangelho! Em 2 Coríntios 5:21, Paulo traduz Isaías 53 em uma única frase inesquecível: aquele que não conheceu pecado, Deus o fez pecado por nós, para que nele fôssemos feitos justiça de Deus."),
            DialogueLine(PodcastSpeaker.HOST_2, "Ou seja, o Rei prometido a Davi não venceu esmagando os pecadores — Ele venceu carregando a nossa culpa no próprio corpo lá no madeiro, como lembra 1 Pedro 2:24!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E repare no efeito disso: o castigo que nos traz a PAZ estava sobre Ele. Se o castigo já caiu plenamente sobre Jesus, não sobrou nenhuma gota de condenação esperando por quem está n'Ele."),
            DialogueLine(PodcastSpeaker.HOST_2, "Que amor absurdo! Receba essa paz hoje. Nada separa você desse Salvador que se entregou voluntariamente no seu lugar.")
        ),
        overview = "Isaías 53 antecipa com riqueza profética o sacrifício substitutivo do Messias. O Rei Eterno escolheu tornar-Se o Servo Sofredor, levando sobre Si nossas culpas e dores para nos oferecer reconciliação completa e paz com Deus.",
        pillars = listOf(
            StudyPillar("A Grande Troca na Cruz", "Jesus assumiu a nossa culpa para que recebêssemos a Sua justiça perfeita (Isaías 53:5–6; 2 Coríntios 5:21)."),
            StudyPillar("Paz Conquistada pelo Sacrifício", "O castigo que nos traz a paz já foi integralmente pago por Cristo — reconciliando-nos definitivamente com o Pai."),
            StudyPillar("Amor Voluntário, Não Acidente", "A entrega do Servo Sofredor foi o plano amoroso e consciente de Deus para resgatar ovelhas desgarradas.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Mas ele foi traspassado pelas nossas transgressões e moído pelas nossas iniquidades; o castigo que nos traz a paz estava sobre ele, e pelas suas pisaduras fomos sarados.", "Isaías 53:5"),
            MeditationVerse("Aquele que não conheceu pecado, ele o fez pecado por nós; para que, nele, fôssemos feitos justiça de Deus.", "2 Coríntios 5:21")
        ),
        practicalStep = "Leia Isaías 53:4–6 em voz alta colocando o seu próprio nome no texto e descanse na certeza de que sua culpa já foi carregada por Cristo.",
        quiz = listOf(
            QuizQuestion(
                "Segundo Isaías 53:5, o que o sofrimento do Servo trouxe para nós?",
                listOf("Mais dívidas para pagar.", "A paz e a cura espiritual, pois o castigo caiu sobre Ele.", "Apenas um exemplo distante sem efeito real."),
                1,
                "Exato! O castigo que nos traz a paz estava sobre Jesus."
            ),
            QuizQuestion(
                "O que significa \"a grande troca\" descrita em 2 Coríntios 5:21?",
                listOf("Trocarmos boas obras por bênçãos materiais.", "Cristo assumiu nosso pecado para que, nele, fôssemos feitos justiça de Deus.", "Trocar o Antigo Testamento por filosofia."),
                1,
                "Isso mesmo! Recebemos em Cristo a justiça que jamais conseguiríamos fabricar sozinhos."
            ),
            QuizQuestion(
                "Como 1 Pedro 2:24 confirma o cumprimento de Isaías 53?",
                listOf("Mostrando que Jesus carregou em Seu corpo, sobre o madeiro, os nossos pecados.", "Dizendo que ainda precisamos pagar por nossas culpas.", "Afirmando que Isaías falava apenas de um exército."),
                0,
                "Perfeito! Jesus levou nossos pecados no madeiro para que vivamos para a justiça."
            )
        ),
        reflectionPrompt = "Como o fato de Jesus já ter carregado integralmente a sua culpa muda a forma como você lida com erros passados e com o perdão?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 11,
        blockNumber = 2,
        blockTitle = BLOCK_2_TITLE,
        title = "O Filho do Homem e o Reino que Não Será Destruído",
        summary = "A visão do Reino eterno dado ao Filho do Homem — o título que Jesus assume para revelar Sua autoridade divina.",
        bibleReferences = listOf("Daniel 2:44", "Daniel 7:13–14", "Marcos 14:62"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 11 do I.D.E. — Boas Notícias! Hoje abrimos o livro de Daniel e contemplamos a visão majestosa do Reino que jamais será destruído."),
            DialogueLine(PodcastSpeaker.HOST_2, "Em Daniel 2, os impérios humanos parecem gigantescos, mas todos desabam diante de uma Pedra cortada sem auxílio de mãos humanas — o Reino de Deus que permanece para sempre!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E no capítulo 7, versículos 13 e 14, Daniel vê alguém \"como o Filho do Homem\" vindo com as nuvens do céu até o Ancião de Dias, recebendo domínio, glória e um Reino eterno servido por todos os povos e nações."),
            DialogueLine(PodcastSpeaker.HOST_2, "Você sabia que \"Filho do Homem\" era o título favorito que Jesus usava para falar de Si mesmo nos Evangelhos?"),
            DialogueLine(PodcastSpeaker.HOST_1, "Sim! E diante do Sinédrio, em Marcos 14:62, Jesus afirma abertamente que Ele é esse Filho do Homem assentado à direita do Todo-Poderoso. Ele une humanidade real e autoridade divina absoluta."),
            DialogueLine(PodcastSpeaker.HOST_2, "Quando pertencemos a Jesus, fazemos parte de um Reino que não depende de eleições, fronteiras nem impérios passageiros. É um Reino eterno e indestrutível!")
        ),
        overview = "As visões de Daniel 2 e 7 revelam que todos os reinos humanos são transitórios, mas Deus estabelece um Reino eterno entregue ao \"Filho do Homem\". Jesus assume diretamente esse título (Marcos 14:62) como o Rei divino e humano de todas as nações.",
        pillars = listOf(
            StudyPillar("Um Reino Que Jamais Passará", "Daniel 2:44 assegura que o Reino levantado pelo Deus dos céus nunca será destruído nem passará a outro povo."),
            StudyPillar("O Filho do Homem nas Nuvens", "Daniel 7:13–14 apresenta uma figura humana e celestial que recebe adoração e domínio eterno de todas as línguas e nações."),
            StudyPillar("A Identidade Assumida por Jesus", "Ao citar Daniel 7 em Marcos 14:62, Jesus revela Sua autoridade messiânica e divina como o Rei vindouro.")
        ),
        meditationVerses = listOf(
            MeditationVerse("O Deus dos céus suscitará um reino que não será jamais destruído... mas subsistirá para sempre.", "Daniel 2:44"),
            MeditationVerse("Foi-lhe dado domínio, e glória, e o reino, para que os povos, nações e homens de todas as línguas o servissem; o seu domínio é domínio eterno.", "Daniel 7:14")
        ),
        practicalStep = "Sempre que as notícias do mundo parecerem assustadoras, ore lembrando Daniel 7:14: o domínio eterno pertence ao Filho do Homem.",
        quiz = listOf(
            QuizQuestion(
                "Qual é a característica central do Reino anunciado em Daniel 2:44?",
                listOf("Dura apenas algumas gerações.", "Nunca será destruído e subsistirá para sempre.", "Pertence a apenas uma nação antiga."),
                1,
                "Exato! O Reino de Deus é eterno e inabalável."
            ),
            QuizQuestion(
                "Qual título de Daniel 7:13 Jesus assumiu como Seu favorito e declarou em Marcos 14:62?",
                listOf("Filho do Homem.", "Anjo das Águas.", "Sacerdote do Deserto."),
                0,
                "Isso mesmo! Jesus assumiu o título \"Filho do Homem\" revelando Sua autoridade divina e universal."
            ),
            QuizQuestion(
                "Quem servirá ao Filho do Homem segundo Daniel 7:14?",
                listOf("Apenas um pequeno grupo isolado.", "Povos, nações e homens de todas as línguas.", "Somente reis terrenos."),
                1,
                "Perfeito! O Reino de Cristo abraça pessoas de todas as nações e línguas."
            )
        ),
        reflectionPrompt = "O que significa para a sua identidade hoje saber que você já é cidadão de um Reino que nunca será destruído?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 12,
        blockNumber = 2,
        blockTitle = BLOCK_2_TITLE,
        title = "A Promessa da Nova Aliança: Escrita no Coração, Não em Pedra",
        summary = "A promessa de um novo tempo em que Deus perdoa iniquidades, tira o coração de pedra e coloca Seu próprio Espírito dentro do povo.",
        bibleReferences = listOf("Jeremias 31:31–34", "Ezequiel 36:25–27"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 12 do I.D.E. — Boas Notícias! Hoje chegamos a uma das promessas mais decisivas de toda a Bíblia: o anúncio da Nova Aliança em Jeremias 31 e Ezequiel 36."),
            DialogueLine(PodcastSpeaker.HOST_2, "Na Antiga Aliança, os mandamentos estavam gravados em tábuas de pedra, do lado de fora. E mesmo sendo bons, eles não tinham poder para transformar o coração humano por dentro."),
            DialogueLine(PodcastSpeaker.HOST_1, "Por isso Deus anuncia em Jeremias 31:31–34 algo radicalmente novo: uma aliança \"não conforme a aliança que fiz com seus pais\". Agora, Deus promete gravar Sua vontade na mente e no coração, perdoar a iniquidade e nunca mais se lembrar dos pecados!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E Ezequiel 36:26–27 explica como Deus realiza esse milagre: \"Dar-vos-ei coração novo e porei dentro de vós espírito novo; tirarei da vossa carne o coração de pedra e vos darei coração de carne. Porei dentro de vós o meu Espírito!\""),
            DialogueLine(PodcastSpeaker.HOST_1, "Repare nos verbos: \"Eu darei\", \"Eu tirarei\", \"Eu porei\", \"Eu perdoarei\". A transformação verdadeira não é pressão externa de fora para dentro; é a presença do Espírito Santo operando de dentro para fora!"),
            DialogueLine(PodcastSpeaker.HOST_2, "E o mais lindo: essa Nova Aliança já foi inaugurada pelo sangue de Jesus. Você pode receber hoje um coração novo e o perdão completo de Deus.")
        ),
        overview = "Os profetas Jeremias e Ezequiel anunciaram que Deus inauguraria uma Nova Aliança superior à do Sinai: baseada em perdão definitivo, um coração transformado e a habitação interior do Espírito Santo.",
        pillars = listOf(
            StudyPillar("Diferente da Aliança do Sinai", "Jeremias 31:32 afirma expressamente que a Nova Aliança não seguiria o modelo antigo quebrado pela fraqueza humana."),
            StudyPillar("Perdão Pleno e Definitivo", "Deus promete: \"Perdoarei as suas iniquidades e dos seus pecados jamais me lembrarei\" (Jeremias 31:34)."),
            StudyPillar("Coração Novo e o Espírito Dentro de Nós", "Ezequiel 36:26–27 revela o segredo da vida cristã: o próprio Espírito de Deus habita em nós, gerando obediência por amor.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Na mente, lhes imprimirei as minhas leis, também no coração lhas inscreverei... pois perdoarei as suas iniquidades e dos seus pecados jamais me lembrarei.", "Jeremias 31:33–34"),
            MeditationVerse("Dar-vos-ei coração novo e porei dentro de vós espírito novo... Porei dentro de vós o meu Espírito.", "Ezequiel 36:26–27")
        ),
        practicalStep = "Em vez de tentar mudar sua vida apenas na força de vontade hoje, peça em oração: \"Senhor, renova o meu coração pela ação do Teu Espírito.\"",
        quiz = listOf(
            QuizQuestion(
                "Onde Deus prometeu escrever Sua vontade na Nova Aliança (Jeremias 31:33)?",
                listOf("Em novas tábuas de pedra no deserto.", "Na mente e no coração do Seu povo.", "Apenas nos muros do templo."),
                1,
                "Exato! A Nova Aliança é interior, viva e transformadora."
            ),
            QuizQuestion(
                "O que Deus promete fazer em Ezequiel 36:26–27?",
                listOf("Tirar o coração de pedra, dar um coração de carne e colocar o Seu Espírito dentro de nós.", "Aumentar o número de regras externas.", "Esperar que troquemos o próprio coração antes de nos abençoar."),
                0,
                "Isso mesmo! É Deus quem opera a transformação pelo Seu Espírito."
            ),
            QuizQuestion(
                "Qual promessa sobre o perdão encerra Jeremias 31:34?",
                listOf("Deus arquiva nossos pecados para reabri-los mais tarde.", "Deus perdoa as iniquidades e dos pecados jamais se lembra.", "O perdão só vale para pecados pequenos."),
                1,
                "Perfeito! O perdão da Nova Aliança é completo e definitivo."
            )
        ),
        reflectionPrompt = "O que significa para você experimentar uma fé movida pelo Espírito dentro do coração, em vez de cobranças gravadas de fora para dentro?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 13,
        blockNumber = 2,
        blockTitle = BLOCK_2_TITLE,
        title = "A Substituição da Antiga Aliança pela Nova",
        summary = "Como o ministério gravado em pedra dá lugar ao ministério muito mais glorioso do Espírito, que vivifica e transforma de dentro para fora.",
        bibleReferences = listOf("2 Coríntios 3:3–11", "Hebreus 8:7–13"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Bem-vindo à Aula 13 do I.D.E. — Boas Notícias! Na aula anterior vimos a promessa da Nova Aliança; hoje o Novo Testamento mostra com franqueza que a Antiga Aliança cumpriu seu tempo e deu lugar à Nova."),
            DialogueLine(PodcastSpeaker.HOST_2, "Em 2 Coríntios 3, Paulo é muito claro: ele chama o ministério gravado com letras em pedras de algo que teve uma glória passageira, mas que foi superado pelo ministério muito mais glorioso do Espírito!"),
            DialogueLine(PodcastSpeaker.HOST_1, "E Hebreus 8:13 não deixa margem para dúvida: \"Quando ele diz Nova, torna antiquada a primeira.\" Não ficamos com um pé na Antiga Aliança e outro na Nova; entramos inteiros na superioridade da Nova Aliança em Cristo!"),
            DialogueLine(PodcastSpeaker.HOST_2, "Isso explica por que \"a letra mata, mas o Espírito vivifica\" (2 Coríntios 3:6). Uma regra externa pode apontar o erro, mas só o Espírito Santo gera vida, alegria e liberdade verdadeira."),
            DialogueLine(PodcastSpeaker.HOST_1, "Quando vivemos na Nova Aliança, não somos movidos por culpa ou medo de falhar na auditoria da letra, mas contemplamos a glória de Jesus e somos transformados à Sua imagem."),
            DialogueLine(PodcastSpeaker.HOST_2, "Que liberdade extraordinária! A Nova Aliança é muito mais gloriosa, estável e cheia de vida.")
        ),
        overview = "Tanto 2 Coríntios 3 quanto Hebreus 8 ensinam que o ministério da Antiga Aliança, gravado em pedra, foi superado pelo ministério infinitamente mais glorioso do Espírito Santo na Nova Aliança em Cristo.",
        pillars = listOf(
            StudyPillar("Do Ministério em Pedra ao Ministério do Espírito", "2 Coríntios 3:6–8 contrasta o ministério da letra em pedra com o ministério do Espírito que traz vida e justiça."),
            StudyPillar("A Superioridade da Nova Aliança", "Hebreus 8:6–13 declara que Jesus é mediador de uma aliança superior, firmada em promessas superiores, que substitui a primeira."),
            StudyPillar("Transformação de Dentro para Fora", "Onde está o Espírito do Senhor, aí há liberdade (2 Coríntios 3:17) — e verdadeira mudança de caráter.")
        ),
        meditationVerses = listOf(
            MeditationVerse("O qual nos habilitou para sermos ministros de uma nova aliança, não da letra, mas do espírito; porque a letra mata, mas o espírito vivifica.", "2 Coríntios 3:6"),
            MeditationVerse("Quando ele diz Nova, torna antiquada a primeira.", "Hebreus 8:13")
        ),
        practicalStep = "Leia 2 Coríntios 3:17–18 hoje e agradeça a Deus porque o ministério do Espírito produz liberdade e transformação real.",
        quiz = listOf(
            QuizQuestion(
                "Qual contraste Paulo estabelece em 2 Coríntios 3:6–8?",
                listOf("Entre o ministério da letra gravada em pedra e o ministério muito mais glorioso do Espírito.", "Entre riqueza e pobreza.", "Entre cidade e campo."),
                0,
                "Exato! O ministério do Espírito é superior e traz vida."
            ),
            QuizQuestion(
                "O que Hebreus 8:13 conclui sobre a chegada da Nova Aliança?",
                listOf("Que as duas alianças devem ser misturadas pela metade.", "Que ao chamar de Nova, Deus tornou antiquada a primeira.", "Que a Nova Aliança ainda não tem efeito."),
                1,
                "Isso mesmo! A Nova Aliança em Cristo substitui plenamente o antigo pacto."
            ),
            QuizQuestion(
                "Qual é o resultado da presença do Espírito segundo 2 Coríntios 3:6?",
                listOf("Culpa constante.", "Vida — o Espírito vivifica.", "Medo das regras."),
                1,
                "Perfeito! O Espírito Santo traz vida nova de dentro para fora."
            )
        ),
        reflectionPrompt = "Você já sentiu o peso de tentar misturar a antiga lógica da cobrança com a nova vida no Espírito? O que muda ao abraçar integralmente a Nova Aliança?",
        appealBody = DEFAULT_APPEAL_BODY
    ),
    StudyLesson(
        lessonNumber = 14,
        blockNumber = 2,
        blockTitle = BLOCK_2_TITLE,
        title = "O Tempo Cumprido: O Rei Jesus Chegou",
        summary = "Jesus inaugura o Reino anunciando as Boas Notícias, libertando oprimidos e revelando a proximidade do governo de Deus.",
        bibleReferences = listOf("Gálatas 4:4–7", "Marcos 1:14–15", "Lucas 4:16–21"),
        podcastScript = listOf(
            DialogueLine(PodcastSpeaker.HOST_1, "Chegamos ao final do Bloco 2 — Aula 14 do I.D.E. — Boas Notícias! Toda a espera dos profetas deságua neste momento histórico: \"Vindo, porém, a plenitude do tempo, Deus enviou seu Filho\" (Gálatas 4:4)."),
            DialogueLine(PodcastSpeaker.HOST_2, "E quais foram as primeiras palavras públicas de Jesus em Marcos 1:15? \"O tempo está cumprido, e o reino de Deus está próximo; arrependei-vos e crede no evangelho!\""),
            DialogueLine(PodcastSpeaker.HOST_1, "Repare na palavra \"evangelho\": significa literalmente BOAS NOTÍCIAS! E na sinagoga de Nazaré, em Lucas 4, Jesus lê Isaías e anuncia que o Espírito está sobre Ele para dar boas notícias aos pobres, proclamar libertação aos cativos e anunciar o ano aceitável do Senhor — e declara: \"Hoje se cumpriu esta Escritura!\""),
            DialogueLine(PodcastSpeaker.HOST_2, "E olha o resultado final descrito em Gálatas 4:6–7: porque somos filhos, Deus enviou aos nossos corações o Espírito de Seu Filho, que clama \"Aba, Pai!\". Não somos mais escravos — somos filhos e herdeiros!"),
            DialogueLine(PodcastSpeaker.HOST_1, "O Rei chegou não com chicotes ou condenação, mas com cura, perdão, abraço e liberdade. E esse mesmo Rei chama você hoje pelo nome."),
            DialogueLine(PodcastSpeaker.HOST_2, "No Bloco 3 vamos acompanhar o ministério consumado de Cristo, a cruz, o véu rasgado e a vida no Espírito. Se o seu coração já reconheceu o Rei Jesus hoje, dê o passo da fé!")
        ),
        overview = "Na plenitude do tempo, Jesus inaugura o Reino de Deus anunciando as Boas Notícias, libertando oprimidos e restaurando nossa filiação como filhos e herdeiros que chamam a Deus de \"Aba, Pai\".",
        pillars = listOf(
            StudyPillar("A Plenitude do Tempo", "Gálatas 4:4–5 mostra que Jesus veio no momento exato planejado por Deus para resgatar os que estavam sob a Lei e nos dar adoção de filhos."),
            StudyPillar("O Evangelho São Boas Notícias", "Em Marcos 1:14–15 e Lucas 4:18–21, a chegada do Rei traz libertação, cura e o ano da graça do Senhor."),
            StudyPillar("De Escravos a Filhos Herdeiros", "Pelo Espírito de Cristo em nós, chamamos a Deus de \"Aba, Pai\" — intimidade restaurada com o Criador.")
        ),
        meditationVerses = listOf(
            MeditationVerse("Vindo, porém, a plenitude do tempo, Deus enviou seu Filho... para que recebêssemos a adoção de filhos.", "Gálatas 4:4–5"),
            MeditationVerse("O tempo está cumprido, e o reino de Deus está próximo; arrependei-vos e crede no evangelho.", "Marcos 1:15")
        ),
        practicalStep = "Chame a Deus de \"Pai\" hoje em oração, reconhecendo que pela chegada de Jesus você não é mais servo distante, mas filho amado e herdeiro.",
        quiz = listOf(
            QuizQuestion(
                "Qual foi o propósito central do envio do Filho na plenitude do tempo, segundo Gálatas 4:4–5?",
                listOf("Criar mais obrigações pesadas.", "Resgatar os que estavam sob a Lei para que recebêssemos a adoção de filhos.", "Punir as nações."),
                1,
                "Exato! Jesus veio para nos resgatar e nos tornar filhos e herdeiros de Deus."
            ),
            QuizQuestion(
                "O que Jesus proclamou ao abrir o rolo de Isaías na sinagoga em Lucas 4:18–21?",
                listOf("Boas notícias aos pobres, libertação aos cativos e o ano aceitável do Senhor.", "Um período de medo e distância de Deus.", "Que a promessa ficaria para outro milênio."),
                0,
                "Isso mesmo! O ministério do Rei Jesus inaugura a era da graça e da libertação."
            ),
            QuizQuestion(
                "O que o Espírito do Filho clama em nossos corações (Gálatas 4:6)?",
                listOf("Aba, Pai!", "Cuidado, você está reprovado!", "Tente mais uma vez!"),
                0,
                "Perfeito! O Espírito testifica nossa filiação íntima com o Pai."
            )
        ),
        reflectionPrompt = "Ao encerrar o Bloco 2, como a declaração de que você não é mais escravo, mas filho e herdeiro (Gálatas 4:7), impacta sua caminhada com Jesus?",
        appealBody = DEFAULT_APPEAL_BODY
    )
)
