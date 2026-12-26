import { ExamSection } from '../types/exam';

export const readingAndClozeSections: ExamSection[] = [
  {
    id: 'reading-1',
    groupCode: 'D',
    groupTitle: 'D. Reading',
    code: 'D.1',
    title: 'Reading 1 — The ASEAN Declaration',
    vietnameseTitle: 'Đọc hiểu 1 — Tuyên bố ASEAN',
    instruction:
      'Read the passage carefully and choose the correct answer (A, B, C, or D) for each question.',
    questionKind: 'reading',
    passage: {
      id: 'pass-r1',
      title: 'The Founding of ASEAN',
      subtitle: 'Reading Passage 1 · 5 questions',
      paragraphs: [
        'On 8 August 1967, five leaders - the Foreign Ministers of Indonesia, Malaysia, the Philippines, Singapore and Thailand - sat down together in the main hall of the Department of Foreign Affairs building in Bangkok, Thailand and signed a document. The five Foreign Ministers who signed it have been considered as the founders of probably the most successful intergovernmental organization in the developing world today. The document that they signed would be known as the ASEAN Declaration.',
        'These aims and purposes are about the cooperation in economy, society, culture, techniques, education and other fields, and in the promotion of regional peace and stability through abiding respect for justice and the principles of the United Nations Charter. It proclaims ASEAN as representing the collective will of the nations of Southeast Asia to bind themselves together in friendship and cooperation and, through joint efforts and sacrifices, secure for their peoples and for posterity the blessings of peace, freedom and prosperity. The goal of ASEAN, then, is to create, not to destroy.',
        'The original ASEAN logo presented five brown sheaves of rice stalks, one for each founding member. Beneath the sheaves is the legend "ASEAN" in blue. These are set on a field of yellow encircled by a blue border. Brown stands for strength and stability, yellow for prosperity and blue for the spirit of cordiality in which ASEAN affairs are conducted. When ASEAN celebrated its 30th Anniversary in 1997, the sheaves on the logo had increased to ten - representing all ten countries of Southeast Asia and reflecting the colors of the flags of all of them. In a very real sense, ASEAN and Southeast Asia will be one and the same, just as the founders had envisioned.',
      ],
    },
    questions: [
      {
        id: 'r1-1',
        sectionId: 'reading-1',
        number: 1,
        kind: 'reading',
        topic: 'Tìm thông tin chi tiết (Detail)',
        prompt: 'The Association of Southeast Asian Nations _________.',
        options: [
          { letter: 'A', text: 'consists of some Western nations' },
          { letter: 'B', text: 'was established by the Philippines' },
          { letter: 'C', text: 'was founded on 8 August 1967' },
          {
            letter: 'D',
            text: 'was established by the Minister of the Department of Foreign Affairs of Thailand',
          },
        ],
        correctAnswer: 'C',
        evidence:
          'Đoạn 1: "On 8 August 1967, five leaders... signed a document. The five Foreign Ministers who signed it have been considered as the founders..."',
        explanation:
          'Ngay câu đầu đoạn 1 nêu rõ ASEAN được thành lập vào ngày 8 tháng 8 năm 1967 bởi 5 Bộ trưởng Ngoại giao Đông Nam Á. Loại A (không có nước phương Tây), loại B và D vì do cả 5 nước cùng sáng lập chứ không phải riêng Philippines hay Thái Lan.',
      },
      {
        id: 'r1-2',
        sectionId: 'reading-1',
        number: 2,
        kind: 'reading',
        topic: 'Câu hỏi quy chiếu (Reference)',
        prompt: 'The pronoun "it" in the first paragraph refers to _________.',
        options: [
          { letter: 'A', text: 'the Association of Southeast Asian Nations' },
          { letter: 'B', text: 'the most successful inter-governmental organization' },
          { letter: 'C', text: 'Bangkok' },
          { letter: 'D', text: 'the ASEAN Declaration' },
        ],
        correctAnswer: 'D',
        evidence:
          'Đoạn 1: "...signed a document. The five Foreign Ministers who signed it... The document that they signed would be known as the ASEAN Declaration."',
        explanation:
          'Đại từ "it" nằm trong cụm "signed it" (ký vào nó), thay thế trực tiếp cho "a document" ở câu ngay trước đó — và câu kế tiếp gọi tên văn kiện này chính là "the ASEAN Declaration".',
        tip: 'Với câu hỏi quy chiếu (refers to), luôn đọc câu ngay trước đại từ và kiểm tra động từ đi kèm ("signed it" -> ký tài liệu).',
      },
      {
        id: 'r1-3',
        sectionId: 'reading-1',
        number: 3,
        kind: 'reading',
        topic: 'Tìm thông tin chi tiết (Detail)',
        prompt:
          'Which adjective can be used to describe the Association of Southeast Asian Nations?',
        options: [
          { letter: 'A', text: 'successful' },
          { letter: 'B', text: 'illegal' },
          { letter: 'C', text: 'nongovernmental' },
          { letter: 'D', text: 'developing' },
        ],
        correctAnswer: 'A',
        evidence:
          'Đoạn 1: "...probably the most successful intergovernmental organization in the developing world today."',
        explanation:
          'Bài đọc mô tả ASEAN là "the most successful intergovernmental organization" (tổ chức liên chính phủ thành công nhất). Loại C vì là "intergovernmental" (liên chính phủ), không phải "nongovernmental"; loại D vì "developing" mô tả "world", không phải ASEAN.',
      },
      {
        id: 'r1-4',
        sectionId: 'reading-1',
        number: 4,
        kind: 'reading',
        topic: 'Câu hỏi loại trừ (NOT true)',
        prompt:
          'Which does not belong to the purpose and aim of the Association of Southeast Asian Nations?',
        options: [
          { letter: 'A', text: 'friendship' },
          { letter: 'B', text: 'destruction' },
          { letter: 'C', text: 'creation' },
          { letter: 'D', text: 'cooperation' },
        ],
        correctAnswer: 'B',
        evidence:
          'Đoạn 2: "...bind themselves together in friendship and cooperation... The goal of ASEAN, then, is to create, not to destroy."',
        explanation:
          'Đoạn 2 khẳng định mục tiêu của ASEAN là tình hữu nghị (friendship), hợp tác (cooperation), kiến tạo chứ không hủy diệt ("to create, not to destroy"). Vì vậy "destruction" (sự phá hủy) KHÔNG thuộc mục đích của ASEAN.',
      },
      {
        id: 'r1-5',
        sectionId: 'reading-1',
        number: 5,
        kind: 'reading',
        topic: 'Tìm thông tin số liệu',
        prompt: 'Up to 1997 how many countries there have been in ASEAN?',
        options: [
          { letter: 'A', text: '5' },
          { letter: 'B', text: '6' },
          { letter: 'C', text: '8' },
          { letter: 'D', text: '10' },
        ],
        correctAnswer: 'D',
        evidence:
          'Đoạn 3: "When ASEAN celebrated its 30th Anniversary in 1997, the sheaves on the logo had increased to ten - representing all ten countries of Southeast Asia..."',
        explanation:
          'Đến dịp kỷ niệm 30 năm vào năm 1997, số bó lúa trên biểu trưng tăng từ 5 lên 10, đại diện cho cả 10 quốc gia Đông Nam Á -> đáp án D (10).',
      },
    ],
  },
  {
    id: 'reading-2',
    groupCode: 'D',
    groupTitle: 'D. Reading',
    code: 'D.2',
    title: 'Reading 2 — Impacts of Global Warming',
    vietnameseTitle: 'Đọc hiểu 2 — Tác động của sự nóng lên toàn cầu',
    instruction:
      'Read the passage carefully and choose the correct answer (A, B, C, or D) for each question.',
    questionKind: 'reading',
    passage: {
      id: 'pass-r2',
      title: 'Costs and Benefits of Global Warming',
      subtitle: 'Reading Passage 2 · 5 questions',
      paragraphs: [
        'The costs and benefits of global warming will vary greatly from area to area. For moderate climate change, the balance can be difficult to assess. But the larger the change in climate, the more negative the consequences will become. Global warming will probably make life harder, not easier for most people. This is mainly because we have already built enormous infrastructure based on the climate we now have.',
        'People in some temperate zones may benefit from milder winters, more abundant rainfall, and expanding crop production zones. But people in other areas will suffer from increased heatwaves, coastal erosion, rising sea level, more erratic rainfall, and droughts.',
        'The crops, natural vegetation, and domesticated and wild animals (including seafood) that sustain people in a given area may be unable to adapt to local or regional changes in climate. The ranges of diseases and insect pests that are limited by temperature may expand, if other environmental conditions are also favourable.',
        'In its summary report on the impacts of climate change, the Intergovernmental Panel on Climate Change stated, "Taken as a whole, the range of published evidence indicates that the net damage costs of climate change are likely to be significant and to increase over time."',
      ],
    },
    questions: [
      {
        id: 'r2-1',
        sectionId: 'reading-2',
        number: 1,
        kind: 'reading',
        topic: 'Ý chính của bài đọc (Main idea)',
        prompt: 'What is the main idea of the passage?',
        options: [
          { letter: 'A', text: 'Environment pollution is real.' },
          { letter: 'B', text: 'Reasons why low-lying areas are flooded' },
          { letter: 'C', text: 'Solutions to global warming.' },
          { letter: 'D', text: 'Reasons why global warming is a problem.' },
        ],
        correctAnswer: 'D',
        evidence:
          'Toàn bài: Đoạn 1 nêu cuộc sống khó khăn hơn vì hạ tầng hiện tại; đoạn 2 nêu sóng nhiệt, xói mòn, hạn hán; đoạn 3 nêu mùa màng & dịch bệnh; đoạn 4 kết luận thiệt hại ròng tăng dần.',
        explanation:
          'Xuyên suốt 4 đoạn văn là các hệ lụy khiến sự nóng lên toàn cầu trở thành một vấn đề nghiêm trọng. Bài không đề cập giải pháp (loại C) và không chỉ nói về ngập lụt vùng thấp (loại B).',
      },
      {
        id: 'r2-2',
        sectionId: 'reading-2',
        number: 2,
        kind: 'reading',
        topic: 'Câu hỏi loại trừ (EXCEPT)',
        prompt:
          'According to the passage, all of the following are the results of global warming EXCEPT _________.',
        options: [
          { letter: 'A', text: 'higher temperature' },
          { letter: 'B', text: 'coastal erosion' },
          { letter: 'C', text: 'increasing sea level' },
          { letter: 'D', text: 'stable rainfall' },
        ],
        correctAnswer: 'D',
        evidence:
          'Đoạn 2: "...suffer from increased heatwaves, coastal erosion, rising sea level, more erratic rainfall, and droughts."',
        explanation:
          'Đoạn 2 liệt kê các hậu quả gồm: sóng nhiệt (higher temperature), xói mòn bờ biển (coastal erosion), mực nước biển dâng (increasing sea level), và mưa thất thường ("more erratic rainfall") — KHÔNG phải mưa ổn định ("stable rainfall").',
      },
      {
        id: 'r2-3',
        sectionId: 'reading-2',
        number: 3,
        kind: 'reading',
        topic: 'Tìm thông tin chi tiết',
        prompt: 'What may happen to diseases and insect pests as a result of global warming?',
        options: [
          { letter: 'A', text: 'They will become extinct.' },
          { letter: 'B', text: 'They will increase in number.' },
          { letter: 'C', text: 'They will not harm our planet.' },
          { letter: 'D', text: 'They will be under good control.' },
        ],
        correctAnswer: 'B',
        evidence:
          'Đoạn 3: "The ranges of diseases and insect pests that are limited by temperature may expand, if other environmental conditions are also favourable."',
        explanation:
          'Đoạn 3 nêu phạm vi của dịch bệnh và côn trùng gây hại có thể mở rộng ("may expand"), tức là chúng sẽ gia tăng mạnh hơn -> chọn B ("increase in number").',
      },
      {
        id: 'r2-4',
        sectionId: 'reading-2',
        number: 4,
        kind: 'reading',
        topic: 'Câu hỏi quy chiếu (Reference)',
        prompt: 'In paragraph 1, the word "This" refers to _________.',
        options: [
          { letter: 'A', text: 'harder life as a result of global warming' },
          { letter: 'B', text: 'easier life as a result of global warming' },
          { letter: 'C', text: 'climate change on global scale' },
          { letter: 'D', text: 'flood in low-lying areas' },
        ],
        correctAnswer: 'A',
        evidence:
          'Đoạn 1: "Global warming will probably make life harder, not easier for most people. This is mainly because we have already built enormous infrastructure..."',
        explanation:
          'Từ "This" mở đầu câu giải thích nguyên nhân cho câu đứng ngay trước nó: việc sự nóng lên toàn cầu khiến cuộc sống trở nên khó khăn hơn ("make life harder").',
      },
      {
        id: 'r2-5',
        sectionId: 'reading-2',
        number: 5,
        kind: 'reading',
        topic: 'Từ đồng nghĩa (Closest in meaning)',
        prompt: 'In paragraph 2, the word "erratic" is closest in meaning to _________.',
        options: [
          { letter: 'A', text: 'predictable' },
          { letter: 'B', text: 'unpredictable' },
          { letter: 'C', text: 'changeable' },
          { letter: 'D', text: 'unchangeable' },
        ],
        correctAnswer: 'B',
        explanation:
          'Tính từ "erratic" nghĩa là thất thường, bất thường, không theo quy luật và không thể đoán trước -> đồng nghĩa sát nhất với "unpredictable" (không thể dự đoán).',
        tip: 'erratic rainfall = lượng mưa thất thường, khó đoán trước = unpredictable.',
      },
    ],
  },
  {
    id: 'reading-3',
    groupCode: 'D',
    groupTitle: 'D. Reading',
    code: 'D.3',
    title: 'Reading 3 — Fossil Fuels & Nuclear Power',
    vietnameseTitle: 'Đọc hiểu 3 — Nhiên liệu hóa thạch & Điện hạt nhân',
    instruction:
      'Read the passage carefully and choose the correct answer (A, B, C, or D) for each question.',
    questionKind: 'reading',
    passage: {
      id: 'pass-r3',
      title: 'Fossil Fuels and Nuclear Energy',
      subtitle: 'Reading Passage 3 · 5 questions',
      paragraphs: [
        "Right now, the biggest source of energy in the world is fossil fuel. Fossil fuels are oil, gas, and coal. More than 80 percent of the world's energy comes from fossil fuel. There are many problems with fossil fuel. One problem is that when fossil fuel is burned, it pollutes the air. Also, when we take fossil fuel from the Earth, we often cause a lot of damage. Another problem is that we are running out of it.",
        "Nuclear power has some advantages. First of all, we can't run out of nuclear power. Nuclear power does not make the air dirty. Also, if a country has nuclear power, it doesn't need to buy as much as oil from other countries. However, there are also a lot of problems that come with nuclear power. For example, nuclear accidents are very serious. In 1986, there was a nuclear accident in Ukraine. In the next 20 years, about 4,000 people got sick and died. In 2011, there was another very serious nuclear accident in Japan. Japan is still trying to clean up the nuclear waste from the accident.",
        "Many people don't want nuclear power in their countries. They say that it is not safe. A lot of people want their countries to use safer and cleaner ways to get electricity. There have been protests against nuclear energy in the United States, Russia, France, Taiwan, Japan, India, and many other countries.",
        "Although many people hate nuclear energy, more and more countries are using it. One reason for this is that the world is using more and more energy. We just don't have enough fossil fuel. However, if we use nuclear power, then we may have more serious problems in the future.",
      ],
    },
    questions: [
      {
        id: 'r3-1',
        sectionId: 'reading-3',
        number: 1,
        kind: 'reading',
        topic: 'Tìm thông tin chi tiết',
        prompt: 'What are examples of fossil fuels?',
        options: [
          { letter: 'A', text: 'Oil, wind, and solar energy' },
          { letter: 'B', text: 'Oil, gas, and coal' },
          { letter: 'C', text: 'Gas, nuclear, and water energy' },
          { letter: 'D', text: 'Coal, wind, and nuclear energy' },
        ],
        correctAnswer: 'B',
        evidence: 'Đoạn 1: "Fossil fuels are oil, gas, and coal."',
        explanation:
          'Câu thứ hai của đoạn 1 nêu trực tiếp: nhiên liệu hóa thạch gồm dầu mỏ, khí đốt và than đá ("oil, gas, and coal").',
      },
      {
        id: 'r3-2',
        sectionId: 'reading-3',
        number: 2,
        kind: 'reading',
        topic: 'Tìm nguyên nhân',
        prompt: 'Why do we need new sources of energy?',
        options: [
          { letter: 'A', text: 'Fossil fuels are not useful anymore.' },
          { letter: 'B', text: 'We are running out of fossil fuels, and they cause pollution.' },
          { letter: 'C', text: 'Fossil fuels are not powerful enough.' },
          { letter: 'D', text: 'Fossil fuels are too expensive.' },
        ],
        correctAnswer: 'B',
        evidence:
          'Đoạn 1: "...when fossil fuel is burned, it pollutes the air... Another problem is that we are running out of it."',
        explanation:
          'Đoạn 1 chỉ ra các vấn đề của nhiên liệu hóa thạch: gây ô nhiễm không khí khi đốt và chúng ta đang dần cạn kiệt nguồn này ("running out of it").',
      },
      {
        id: 'r3-3',
        sectionId: 'reading-3',
        number: 3,
        kind: 'reading',
        topic: 'Tìm ưu điểm của điện hạt nhân',
        prompt: 'Which of the following is an advantage of nuclear power?',
        options: [
          { letter: 'A', text: 'It can be used without any accidents.' },
          { letter: 'B', text: 'It can make the air clean.' },
          { letter: 'C', text: 'It does not pollute the air.' },
          { letter: 'D', text: 'It is safer than other sources of energy.' },
        ],
        correctAnswer: 'C',
        evidence: 'Đoạn 2: "Nuclear power does not make the air dirty."',
        explanation:
          'Đoạn 2 nói "does not make the air dirty" = không làm bẩn / không gây ô nhiễm không khí ("does not pollute the air"). Chú ý phân biệt C với B ("make the air clean" = làm sạch không khí — sai nghĩa).',
        tip: 'Cẩn thận bẫy diễn đạt: "không làm bẩn không khí" ≠ "làm sạch không khí"!',
      },
      {
        id: 'r3-4',
        sectionId: 'reading-3',
        number: 4,
        kind: 'reading',
        topic: 'Tìm sự kiện lịch sử',
        prompt: 'What happened in Japan in 2011?',
        options: [
          { letter: 'A', text: 'A nuclear accident caused serious problems.' },
          { letter: 'B', text: 'Japan started using nuclear energy for the first time.' },
          { letter: 'C', text: 'People protested against nuclear energy.' },
          { letter: 'D', text: 'Japan stopped using nuclear power completely.' },
        ],
        correctAnswer: 'A',
        evidence:
          'Đoạn 2: "In 2011, there was another very serious nuclear accident in Japan. Japan is still trying to clean up the nuclear waste from the accident."',
        explanation:
          'Năm 2011 đã xảy ra một tai nạn hạt nhân rất nghiêm trọng ở Nhật Bản, đến nay vẫn đang phải xử lý chất thải hạt nhân -> đáp án A.',
      },
      {
        id: 'r3-5',
        sectionId: 'reading-3',
        number: 5,
        kind: 'reading',
        topic: 'Ý chính toàn bài (Main idea)',
        prompt: 'What is the main idea of the passage?',
        options: [
          { letter: 'A', text: 'Fossil fuels are the best energy source for the future.' },
          { letter: 'B', text: 'Nuclear power has advantages, but it also has serious risks.' },
          {
            letter: 'C',
            text: 'We should stop using nuclear power and focus only on fossil fuels.',
          },
          { letter: 'D', text: 'Many countries are protesting against nuclear energy.' },
        ],
        correctAnswer: 'B',
        evidence:
          'Đoạn 2–4: Trình bày song song các lợi ích (không cạn kiệt, không ô nhiễm khí) và rủi ro nghiêm trọng (tai nạn hạt nhân ở Ukraine, Nhật Bản, lo ngại an toàn).',
        explanation:
          'Bài đọc phân tích hai mặt của điện hạt nhân trong bối cảnh nhiên liệu hóa thạch cạn kiệt: có ưu điểm nhưng tiềm ẩn rủi ro rất nghiêm trọng -> chọn B.',
      },
    ],
  },
  {
    id: 'cloze-1',
    groupCode: 'E',
    groupTitle: 'E. Cloze-Test',
    code: 'E.I',
    title: 'Cloze-Test 1 — Climate Change',
    vietnameseTitle: 'Đục lỗ 1 — Biến đổi khí hậu',
    instruction:
      'Read the following passage and mark the letter A, B, C, or D to indicate the correct word that best fits each of the numbered blanks.',
    questionKind: 'cloze',
    passage: {
      id: 'pass-c1',
      title: 'Climate Change and Its Consequences',
      subtitle: 'Cloze Passage 1 · 5 blanks',
      paragraphs: [
        "Climate change, a (1) _________ of global warming, has been largely attributed to human activities, particularly the burning (2) _________ fossil fuels such as coal, oil, and natural gas. These actions release carbon dioxide, a greenhouse gas, (3) _________ traps heat in the Earth's atmosphere and leads to an increase in global temperatures. The rise in temperature disrupts the delicate balance of ecosystems and has a range of significant consequences on the planet.",
        'One of the most obvious consequences of climate change is the (4) _________ sea level. This phenomenon is linked to the melting of polar ice caps and the expansion of seawater as it warms. As a result, coastal regions are increasingly at risk of flooding, erosion, and the loss of natural habitats. Another impact of climate change is the increasing frequency and intensity of extreme weather events, such as hurricanes, heatwaves, and droughts. These events can lead to (5) _________ agricultural productivity, food and water shortages, and the displacement of people and wildlife.',
      ],
    },
    questions: [
      {
        id: 'c1-1',
        sectionId: 'cloze-1',
        number: 1,
        kind: 'cloze',
        blankNumber: 1,
        topic: 'Từ vựng ngữ cảnh',
        prompt: 'Blank (1): Climate change, a (1) _________ of global warming...',
        options: [
          { letter: 'A', text: 'cause' },
          { letter: 'B', text: 'consequence' },
          { letter: 'C', text: 'contributor' },
          { letter: 'D', text: 'measure' },
        ],
        correctAnswer: 'B',
        explanation:
          'Biến đổi khí hậu là một HỆ QUẢ ("consequence") của sự nóng lên toàn cầu. Loại: cause (nguyên nhân — ngược chiều nhân quả), contributor (tác nhân đóng góp), measure (biện pháp).',
      },
      {
        id: 'c1-2',
        sectionId: 'cloze-1',
        number: 2,
        kind: 'cloze',
        blankNumber: 2,
        topic: 'Giới từ đi với danh từ',
        prompt: 'Blank (2): ...particularly the burning (2) _________ fossil fuels...',
        options: [
          { letter: 'A', text: 'of' },
          { letter: 'B', text: 'at' },
          { letter: 'C', text: 'for' },
          { letter: 'D', text: 'with' },
        ],
        correctAnswer: 'A',
        explanation:
          'Cụm danh từ cố định: "the burning of fossil fuels" (việc đốt cháy nhiên liệu hóa thạch). Sau cấu trúc "the + V-ing" luôn dùng giới từ "of".',
        tip: 'Ghi nhớ: the + V-ing + of + N (the burning of..., the melting of...).',
      },
      {
        id: 'c1-3',
        sectionId: 'cloze-1',
        number: 3,
        kind: 'cloze',
        blankNumber: 3,
        topic: 'Đại từ quan hệ (sau dấu phẩy)',
        prompt:
          'Blank (3): ...release carbon dioxide, a greenhouse gas, (3) _________ traps heat...',
        options: [
          { letter: 'A', text: 'that' },
          { letter: 'B', text: 'then' },
          { letter: 'C', text: 'which' },
          { letter: 'D', text: 'where' },
        ],
        correctAnswer: 'C',
        explanation:
          'Đây là mệnh đề quan hệ không xác định (có dấu phẩy phía trước) bổ nghĩa cho vật ("carbon dioxide, a greenhouse gas") và đóng vai trò chủ ngữ cho động từ "traps" -> bắt buộc dùng "which" (tuyệt đối KHÔNG dùng "that" sau dấu phẩy!).',
        tip: 'Quy tắc vàng: Không bao giờ đặt "that" ngay sau dấu phẩy trong mệnh đề quan hệ.',
      },
      {
        id: 'c1-4',
        sectionId: 'cloze-1',
        number: 4,
        kind: 'cloze',
        blankNumber: 4,
        topic: 'Hiện tại phân từ làm tính từ',
        prompt: 'Blank (4): ...is the (4) _________ sea level.',
        options: [
          { letter: 'A', text: 'rise' },
          { letter: 'B', text: 'rising' },
          { letter: 'C', text: 'risen' },
          { letter: 'D', text: 'rises' },
        ],
        correctAnswer: 'B',
        explanation:
          'Trước danh từ "sea level" cần một tính từ chỉ quá trình đang diễn ra (chủ động) -> dùng hiện tại phân từ "rising" ("the rising sea level" = mực nước biển đang dâng cao).',
      },
      {
        id: 'c1-5',
        sectionId: 'cloze-1',
        number: 5,
        kind: 'cloze',
        blankNumber: 5,
        topic: 'Quá khứ phân từ làm tính từ',
        prompt: 'Blank (5): These events can lead to (5) _________ agricultural productivity...',
        options: [
          { letter: 'A', text: 'reduced' },
          { letter: 'B', text: 'reduction' },
          { letter: 'C', text: 'reduces' },
          { letter: 'D', text: 'reduce' },
        ],
        correctAnswer: 'A',
        explanation:
          'Trước cụm danh từ "agricultural productivity" (năng suất nông nghiệp) cần một tính từ mang nghĩa bị động (bị sụt giảm) -> dùng quá khứ phân từ "reduced" ("reduced agricultural productivity").',
        tip: 'So sánh chỗ trống (4) rising (tự dâng lên -> V-ing) và (5) reduced (bị làm giảm đi -> V3/ed).',
      },
    ],
  },
  {
    id: 'cloze-2',
    groupCode: 'E',
    groupTitle: 'E. Cloze-Test',
    code: 'E.II',
    title: 'Cloze-Test 2 — Environmental Crime',
    vietnameseTitle: 'Đục lỗ 2 — Tội phạm môi trường',
    instruction:
      'Read the following passage and mark the letter A, B, C, or D to indicate the correct word that best fits each of the numbered blanks.',
    questionKind: 'cloze',
    passage: {
      id: 'pass-c2',
      title: 'Environmental Crime',
      subtitle: 'Cloze Passage 2 · 5 blanks',
      paragraphs: [
        "We are probably all guilty at some point in our lives of not caring for the environment as much as we should. Perhaps we drop litter without (1) _________, or cause pollution by using our cars when it's not necessary. However, the real environmental crimes are those big businesses which ignore the law. For many years now, politicians have attempted (2) _________ the environment by making businesses responsible for making sure that the chemical they use don't add to the destruction of the environment. The problem for businesses is that the (3) _________ of the environment costs money, and businesses will always try to lower their costs if they can. Some of them do this (4) _________ simply putting chemical into rivers when they have (5) _________ with them, leading to the creation of major problems.",
      ],
    },
    questions: [
      {
        id: 'c2-1',
        sectionId: 'cloze-2',
        number: 1,
        kind: 'cloze',
        blankNumber: 1,
        topic: 'Giới từ without + V-ing',
        prompt: 'Blank (1): Perhaps we drop litter without (1) _________...',
        options: [
          { letter: 'A', text: 'thinking' },
          { letter: 'B', text: 'think' },
          { letter: 'C', text: 'thought' },
          { letter: 'D', text: 'thinks' },
        ],
        correctAnswer: 'A',
        explanation:
          'Sau giới từ "without" (mà không...) động từ luôn phải ở dạng V-ing -> "without thinking" (xả rác mà không suy nghĩ).',
      },
      {
        id: 'c2-2',
        sectionId: 'cloze-2',
        number: 2,
        kind: 'cloze',
        blankNumber: 2,
        topic: 'attempt + to V',
        prompt: 'Blank (2): ...politicians have attempted (2) _________ the environment...',
        options: [
          { letter: 'A', text: 'protection' },
          { letter: 'B', text: 'to protect' },
          { letter: 'C', text: 'protected' },
          { letter: 'D', text: 'protecting' },
        ],
        correctAnswer: 'B',
        explanation:
          'Cấu trúc "attempt + to V" = nỗ lực / cố gắng làm gì -> "have attempted to protect the environment".',
        tip: 'attempt to V = try to V (cố gắng làm gì).',
      },
      {
        id: 'c2-3',
        sectionId: 'cloze-2',
        number: 3,
        kind: 'cloze',
        blankNumber: 3,
        topic: 'Từ vựng ngữ cảnh',
        prompt: 'Blank (3): ...the (3) _________ of the environment costs money...',
        options: [
          { letter: 'A', text: 'production' },
          { letter: 'B', text: 'deforestation' },
          { letter: 'C', text: 'destruction' },
          { letter: 'D', text: 'protection' },
        ],
        correctAnswer: 'D',
        explanation:
          'Ngữ cảnh: Vấn đề đối với các doanh nghiệp là việc BẢO VỆ môi trường tốn kém chi phí ("the protection of the environment costs money"), nên họ cố cắt giảm chi phí bằng cách đổ hóa chất ra sông.',
      },
      {
        id: 'c2-4',
        sectionId: 'cloze-2',
        number: 4,
        kind: 'cloze',
        blankNumber: 4,
        topic: 'Giới từ by + V-ing (chỉ cách thức)',
        prompt: 'Blank (4): Some of them do this (4) _________ simply putting chemical into rivers...',
        options: [
          { letter: 'A', text: 'to' },
          { letter: 'B', text: 'with' },
          { letter: 'C', text: 'for' },
          { letter: 'D', text: 'by' },
        ],
        correctAnswer: 'D',
        explanation:
          'Cấu trúc "by + V-ing" diễn tả phương thức/cách thức ("bằng cách đổ hóa chất xuống sông") -> chọn "by".',
      },
      {
        id: 'c2-5',
        sectionId: 'cloze-2',
        number: 5,
        kind: 'cloze',
        blankNumber: 5,
        topic: 'Thì Hiện tại hoàn thành (have + V3/ed)',
        prompt: 'Blank (5): ...when they have (5) _________ with them...',
        options: [
          { letter: 'A', text: 'finishes' },
          { letter: 'B', text: 'finishing' },
          { letter: 'C', text: 'finished' },
          { letter: 'D', text: 'finish' },
        ],
        correctAnswer: 'C',
        explanation:
          'Sau trợ động từ "have" của thì Hiện tại hoàn thành bắt buộc dùng quá khứ phân từ (V3/ed) -> "when they have finished with them" (khi họ đã dùng xong hóa chất).',
      },
    ],
  },
];
