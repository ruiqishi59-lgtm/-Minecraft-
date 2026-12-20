import { LocaleDict } from './types';

export const EDU_STRINGS_DICT: LocaleDict = {
  // === BoardEditorModal ===
  '今日課表': {
    en: "Today's Schedule",
    ja: '今日の時間割',
    ko: '오늘의 시간표',
    es: 'Horario de hoy',
    fr: 'Emploi du temps du jour',
    de: 'Heutiger Stundenplan'
  },
  '【今日課程進度】\n1. 物質合成實驗 (H2O / NaCl)\n2. 程式建築積木迴圈\n3. 方塊體積與表面積測量': {
    en: '[Today\'s Lesson Plan]\n1. Compound Lab (H2O / NaCl)\n2. Coding Block Loops\n3. Voxel Volume & Surface Area',
    ja: '【本日の授業】\n1. 化合物合成実験 (H2O / NaCl)\n2. ブロックプログラミング反復\n3. ブロック体積と表面積の測定',
    ko: '[오늘의 수업 진도]\n1. 화합물 합성 실험 (H2O / NaCl)\n2. 블록 코딩 반복문\n3. 블록 부피와 겉넓이 측정',
    es: '[Plan de clase de hoy]\n1. Síntesis química (H2O / NaCl)\n2. Bucles de bloques\n3. Volumen y área superficial',
    fr: '[Programme du jour]\n1. Synthèse chimique (H2O / NaCl)\n2. Boucles de code en blocs\n3. Volume et aire de blocs',
    de: '[Heutiger Unterricht]\n1. Stoffsynthese (H2O / NaCl)\n2. Block-Programmierschleifen\n3. Blockvolumen & Oberfläche'
  },
  '化學實驗筆記': {
    en: 'Chemistry Lab Notes',
    ja: '化学実験ノート',
    ko: '화학 실험 노트',
    es: 'Notas de química',
    fr: 'Notes de chimie',
    de: 'Chemie-Labornotizen'
  },
  '實驗主題：水分子與食鹽\nH₂O = H×2 + O×1\nNaCl = 鈉 + 氯\n觀察結果：請記錄於白板！': {
    en: 'Topic: Water & Salt\nH₂O = H×2 + O×1\nNaCl = Sodium + Chlorine\nObservations: Record on board!',
    ja: '実験テーマ：水分子と食塩\nH₂O = H×2 + O×1\nNaCl = ナトリウム + 塩素\n観察結果：ホワイトボードに記録！',
    ko: '실험 주제: 물 분자와 소금\nH₂O = H×2 + O×1\nNaCl = 나트륨 + 염소\n관찰 결과: 화이트보드에 기록하세요!',
    es: 'Tema: Agua y Sal\nH₂O = H×2 + O×1\nNaCl = Sodio + Cloro\nObservaciones: ¡Anota en la pizarra!',
    fr: 'Sujet : Eau & Sel\nH₂O = H×2 + O×1\nNaCl = Sodium + Chlore\nObservations : Notez au tableau !',
    de: 'Thema: Wasser & Salz\nH₂O = H×2 + O×1\nNaCl = Natrium + Chlor\nErgebnisse auf der Tafel notieren!'
  },
  '幾何體積公式': {
    en: 'Geometry Volume Formulas',
    ja: '幾何体積の公式',
    ko: '기하 부피 공식',
    es: 'Fórmulas de volumen',
    fr: 'Formules de volume',
    de: 'Volumenformeln'
  },
  '長方體體積 = 長 × 寬 × 高\n表面積 = 2×(長寬+寬高+長高)\n實測方塊數 = 實際測量單位': {
    en: 'Cuboid Volume = L × W × H\nSurface Area = 2×(LW + WH + LH)\nBlock Count = Measured Units',
    ja: '直方体の体積 = 縦 × 横 × 高さ\n表面積 = 2×(縦横+横高+縦高)\n実測ブロック数 = 測定単位',
    ko: '직육면체 부피 = 가로 × 세로 × 높이\n겉넓이 = 2×(가로세로+세로높이+가로높이)\n측정 블록 수 = 실제 단위',
    es: 'Volumen = L × A × H\nÁrea = 2×(LA + AH + LH)\nBloques = Unidades medidas',
    fr: 'Volume = L × l × H\nSurface = 2×(Ll + lH + LH)\nBlocs = Unités mesurées',
    de: 'Quadervolumen = L × B × H\nOberfläche = 2×(LB + BH + LH)\nBlockanzahl = Messeinheiten'
  },
  '班級公告牌': {
    en: 'Class Noticeboard',
    ja: 'クラス掲示板',
    ko: '학급 공지판',
    es: 'Tablón de clase',
    fr: 'Tableau d’annonce',
    de: 'Klassen-Infotafel'
  },
  '歡迎來到教育版教室！\n請遵守實驗安全規則。': {
    en: 'Welcome to the Education Classroom!\nPlease follow lab safety rules.',
    ja: '教育版教室へようこそ！\n実験の安全ルールを守りましょう。',
    ko: '교육 에디션 교실에 오신 것을 환영합니다!\n실험 안전 수칙을 지켜 주세요.',
    es: '¡Bienvenidos al aula educativa!\nPor favor, seguid las normas de seguridad.',
    fr: 'Bienvenue dans la classe Éducation !\nVeuillez respecter les règles de sécurité.',
    de: 'Willkommen im Bildungsklassenzimmer!\nBitte beachtet die Laborregeln.'
  },
  '朝向：南 (+Z)': {
    en: 'Facing: South (+Z)',
    ja: '向き：南 (+Z)',
    ko: '방향: 남쪽 (+Z)',
    es: 'Dirección: Sur (+Z)',
    fr: 'Orientation : Sud (+Z)',
    de: 'Ausrichtung: Süd (+Z)'
  },
  '朝向：東 (+X)': {
    en: 'Facing: East (+X)',
    ja: '向き：東 (+X)',
    ko: '방향: 동쪽 (+X)',
    es: 'Dirección: Este (+X)',
    fr: 'Orientation : Est (+X)',
    de: 'Ausrichtung: Ost (+X)'
  },
  '朝向：北 (-Z)': {
    en: 'Facing: North (-Z)',
    ja: '向き：北 (-Z)',
    ko: '방향: 북쪽 (-Z)',
    es: 'Dirección: Norte (-Z)',
    fr: 'Orientation : Nord (-Z)',
    de: 'Ausrichtung: Nord (-Z)'
  },
  '朝向：西 (-X)': {
    en: 'Facing: West (-X)',
    ja: '向き：西 (-X)',
    ko: '방향: 서쪽 (-X)',
    es: 'Dirección: Oeste (-X)',
    fr: 'Orientation : Ouest (-X)',
    de: 'Ausrichtung: West (-X)'
  },
  '教育版白板': {
    en: 'Education Whiteboard',
    ja: '教育版ホワイトボード',
    ko: '교육용 화이트보드',
    es: 'Pizarra blanca educativa',
    fr: 'Tableau blanc Éducation',
    de: 'Bildungs-Whiteboard'
  },
  '教育版黑板': {
    en: 'Education Blackboard',
    ja: '教育版黒板',
    ko: '교육용 칠판',
    es: 'Pizarra negra educativa',
    fr: 'Tableau noir Éducation',
    de: 'Bildungs-Kreidetafel'
  },
  '教育版{boardType}編輯器': {
    en: 'Education {boardType} Editor',
    ja: '教育版{boardType}エディター',
    ko: '교육용 {boardType} 편집기',
    es: 'Editor de {boardType} educativa',
    fr: 'Éditeur de {boardType} Éducation',
    de: 'Bildungs-{boardType}-Editor'
  },
  '白板': {
    en: 'Whiteboard',
    ja: 'ホワイトボード',
    ko: '화이트보드',
    es: 'Pizarra blanca',
    fr: 'Tableau blanc',
    de: 'Whiteboard'
  },
  '黑板': {
    en: 'Blackboard',
    ja: '黒板',
    ko: '칠판',
    es: 'Pizarra',
    fr: 'Tableau noir',
    de: 'Kreidetafel'
  },
  '世界座標 ({x}, {y}, {z}) · {facing}': {
    en: 'World Coords ({x}, {y}, {z}) · {facing}',
    ja: 'ワールド座標 ({x}, {y}, {z}) · {facing}',
    ko: '월드 좌표 ({x}, {y}, {z}) · {facing}',
    es: 'Coordenadas ({x}, {y}, {z}) · {facing}',
    fr: 'Coords monde ({x}, {y}, {z}) · {facing}',
    de: 'Weltkoordinaten ({x}, {y}, {z}) · {facing}'
  },
  '關閉白板編輯器': {
    en: 'Close board editor',
    ja: 'ボードエディターを閉じる',
    ko: '보드 편집기 닫기',
    es: 'Cerrar editor de pizarra',
    fr: 'Fermer l’éditeur de tableau',
    de: 'Tafel-Editor schließen'
  },
  '板面黑白樣式': {
    en: 'Board Surface Style',
    ja: 'ボードの色スタイル',
    ko: '보드 색상 스타일',
    es: 'Estilo de pizarra',
    fr: 'Style du tableau',
    de: 'Tafelstil'
  },
  '黑板 (黑底白字)': {
    en: 'Blackboard (Dark)',
    ja: '黒板（黒地白文字）',
    ko: '칠판 (어두운 배경)',
    es: 'Pizarra negra (fondo oscuro)',
    fr: 'Tableau noir (fond sombre)',
    de: 'Kreidetafel (Dunkel)'
  },
  '白板 (白底黑字)': {
    en: 'Whiteboard (Light)',
    ja: 'ホワイトボード（白地黒文字）',
    ko: '화이트보드 (밝은 배경)',
    es: 'Pizarra blanca (fondo claro)',
    fr: 'Tableau blanc (fond clair)',
    de: 'Whiteboard (Hell)'
  },
  '教育版板面尺寸': {
    en: 'Education Board Size',
    ja: 'ボードサイズ',
    ko: '보드 크기',
    es: 'Tamaño de pizarra',
    fr: 'Taille du tableau',
    de: 'Tafelgröße'
  },
  '旋轉朝向': {
    en: 'Rotate Facing',
    ja: '向きを回転',
    ko: '방향 회전',
    es: 'Rotar orientación',
    fr: 'Pivoter',
    de: 'Ausrichtung drehen'
  },
  '小板 1×1': {
    en: 'Slate 1×1',
    ja: 'スレート 1×1',
    ko: '슬레이트 1×1',
    es: 'Pizarrita 1×1',
    fr: 'Ardoise 1×1',
    de: 'Schiefer 1×1'
  },
  '海報板 2×1': {
    en: 'Poster 2×1',
    ja: 'ポスター 2×1',
    ko: '포스터 2×1',
    es: 'Póster 2×1',
    fr: 'Affiche 2×1',
    de: 'Poster 2×1'
  },
  '黑/白板 2×3': {
    en: 'Board 2×3',
    ja: 'ボード 2×3',
    ko: '대형 보드 2×3',
    es: 'Tablero 2×3',
    fr: 'Grand tableau 2×3',
    de: 'Tafel 2×3'
  },
  '即時板面預覽（將同步顯示於 3D 世界）': {
    en: 'Live Board Preview (Synced to 3D World)',
    ja: 'リアルタイムプレビュー（3Dワールドと同期）',
    ko: '실시간 보드 미리보기 (3D 월드에 동기화됨)',
    es: 'Vista previa en vivo (sincronizada con el mundo 3D)',
    fr: 'Aperçu en direct (synchronisé avec le monde 3D)',
    de: 'Live-Vorschau (mit der 3D-Welt synchronisiert)'
  },
  '1×1 告示小板': {
    en: '1×1 Notice Slate',
    ja: '1×1 ミニ掲示板',
    ko: '1×1 소형 알림판',
    es: '1×1 Pizarrita de aviso',
    fr: '1×1 Petite ardoise',
    de: '1×1 Hinweistafel'
  },
  '2×1 橫式海報板': {
    en: '2×1 Wide Poster',
    ja: '2×1 横長ポスター',
    ko: '2×1 가로형 포스터',
    es: '2×1 Póster horizontal',
    fr: '2×1 Affiche large',
    de: '2×1 Querformat-Poster'
  },
  '2×3 落地講台大板': {
    en: '2×3 Standing Board',
    ja: '2×3 大型黒板/白板',
    ko: '2×3 대형 스탠드 보드',
    es: '2×3 Pizarra grande',
    fr: '2×3 Grand tableau',
    de: '2×3 Große Standtafel'
  },
  '請在下方輸入白板內容...': {
    en: 'Enter whiteboard text below...',
    ja: '下にホワイトボードの内容を入力…',
    ko: '아래에 화이트보드 내용을 입력하세요...',
    es: 'Escribe el texto de la pizarra abajo...',
    fr: 'Saisissez le texte du tableau blanc ci-dessous...',
    de: 'Whiteboard-Text unten eingeben...'
  },
  '請在下方輸入黑板粉筆字...': {
    en: 'Enter blackboard chalk text below...',
    ja: '下に黒板のチョーク文字を入力…',
    ko: '아래에 칠판 분필 글씨를 입력하세요...',
    es: 'Escribe con tiza abajo...',
    fr: 'Saisissez le texte à la craie ci-dessous...',
    de: 'Kreidetext unten eingeben...'
  },
  '編輯書寫內容（支援中文、英文、數學符號與多行換行）': {
    en: 'Edit Board Text (Supports multilingual text, math symbols & line breaks)',
    ja: '内容を編集（多言語・数式記号・複数行に対応）',
    ko: '내용 편집 (다국어, 수학 기호 및 줄바꿈 지원)',
    es: 'Editar texto (admite varios idiomas, símbolos matemáticos y saltos)',
    fr: 'Modifier le texte (multilingue, symboles mathématiques et retours à la ligne)',
    de: 'Text bearbeiten (Mehrsprachig, Mathesymbole & Zeilenumbrüche)'
  },
  '已鎖定唯讀': {
    en: 'Locked (Read-Only)',
    ja: '読み取り専用ロック',
    ko: '읽기 전용 잠금',
    es: 'Bloqueado (Solo lectura)',
    fr: 'Verrouillé (Lecture seule)',
    de: 'Gesperrt (Schreibgeschützt)'
  },
  '開放編輯': {
    en: 'Unlocked (Editable)',
    ja: '編集可能',
    ko: '편집 가능',
    es: 'Editable',
    fr: 'Modifiable',
    de: 'Bearbeitbar'
  },
  '擦除內容': {
    en: 'Clear Text',
    ja: '内容を消去',
    ko: '내용 지우기',
    es: 'Borrar texto',
    fr: 'Effacer le texte',
    de: 'Inhalt löschen'
  },
  '輸入要寫在黑板或白板上的教學文字...': {
    en: 'Type lesson text for the blackboard or whiteboard...',
    ja: '黒板やホワイトボードに書く教材テキストを入力…',
    ko: '칠판이나 화이트보드에 적을 수업 내용을 입력하세요...',
    es: 'Escribe texto educativo para la pizarra...',
    fr: 'Saisissez le texte pédagogique pour le tableau...',
    de: 'Unterrichtstext für die Tafel eingeben...'
  },
  '一鍵套用教學課堂範本：': {
    en: 'Quick Classroom Templates:',
    ja: '授業テンプレートをワンクリック適用：',
    ko: '수업 템플릿 원클릭 적용:',
    es: 'Plantillas de clase rápidas:',
    fr: 'Modèles de classe rapides :',
    de: 'Schnelle Unterrichtsvorlagen:'
  },
  '儲存並套用到 3D 世界': {
    en: 'Save & Apply to 3D World',
    ja: '保存して3Dワールドに適用',
    ko: '저장하고 3D 월드에 적용',
    es: 'Guardar y aplicar al mundo 3D',
    fr: 'Enregistrer et appliquer au monde 3D',
    de: 'Speichern & in 3D-Welt anwenden'
  },

  // === EducationEditionModal: Elements & Categories ===
  '非金屬': { en: 'Nonmetal', ja: '非金属', ko: '비금속', es: 'No metal', fr: 'Non-métal', de: 'Nichtmetall' },
  '惰性氣體': { en: 'Noble Gas', ja: '希ガス', ko: '비활성 기체', es: 'Gas noble', fr: 'Gaz noble', de: 'Edelgas' },
  '鹼金屬': { en: 'Alkali Metal', ja: 'アルカリ金属', ko: '알칼리 금속', es: 'Metal alcalino', fr: 'Métal alcalin', de: 'Alkalimetall' },
  '鹼土金屬': { en: 'Alkaline Earth', ja: 'アルカリ土類金属', ko: '알칼리 토금속', es: 'Alcalinotérreo', fr: 'Alcalino-terreux', de: 'Erdalkalimetall' },
  '類金屬': { en: 'Metalloid', ja: '半金属', ko: '준금속', es: 'Metaloide', fr: 'Métalloïde', de: 'Halbmetall' },
  '鹵素': { en: 'Halogen', ja: 'ハロゲン', ko: '할로젠', es: 'Halógeno', fr: 'Halogène', de: 'Halogen' },
  '貧金屬': { en: 'Post-Transition', ja: '典型金属', ko: '전이후 금속', es: 'Otro metal', fr: 'Métal pauvre', de: 'Nachübergangsmetall' },
  '過渡金屬': { en: 'Transition Metal', ja: '遷移金属', ko: '전이 금속', es: 'Metal de transición', fr: 'Métal de transition', de: 'Übergangsmetall' },

  '氫 (Hydrogen)': { en: 'Hydrogen (H)', ja: '水素 (Hydrogen)', ko: '수소 (Hydrogen)', es: 'Hidrógeno (H)', fr: 'Hydrogène (H)', de: 'Wasserstoff (H)' },
  '氦 (Helium)': { en: 'Helium (He)', ja: 'ヘリウム (Helium)', ko: '헬륨 (Helium)', es: 'Helio (He)', fr: 'Hélium (He)', de: 'Helium (He)' },
  '鋰 (Lithium)': { en: 'Lithium (Li)', ja: 'リチウム (Lithium)', ko: '리튬 (Lithium)', es: 'Litio (Li)', fr: 'Lithium (Li)', de: 'Lithium (Li)' },
  '鈹 (Beryllium)': { en: 'Beryllium (Be)', ja: 'ベリリウム (Beryllium)', ko: '베릴륨 (Beryllium)', es: 'Berilio (Be)', fr: 'Béryllium (Be)', de: 'Beryllium (Be)' },
  '硼 (Boron)': { en: 'Boron (B)', ja: 'ホウ素 (Boron)', ko: '붕소 (Boron)', es: 'Boro (B)', fr: 'Bore (B)', de: 'Bor (B)' },
  '碳 (Carbon)': { en: 'Carbon (C)', ja: '炭素 (Carbon)', ko: '탄소 (Carbon)', es: 'Carbono (C)', fr: 'Carbone (C)', de: 'Kohlenstoff (C)' },
  '氮 (Nitrogen)': { en: 'Nitrogen (N)', ja: '窒素 (Nitrogen)', ko: '질소 (Nitrogen)', es: 'Nitrógeno (N)', fr: 'Azote (N)', de: 'Stickstoff (N)' },
  '氧 (Oxygen)': { en: 'Oxygen (O)', ja: '酸素 (Oxygen)', ko: '산소 (Oxygen)', es: 'Oxígeno (O)', fr: 'Oxygène (O)', de: 'Sauerstoff (O)' },
  '氟 (Fluorine)': { en: 'Fluorine (F)', ja: 'フッ素 (Fluorine)', ko: '플루오린 (Fluorine)', es: 'Flúor (F)', fr: 'Fluor (F)', de: 'Fluor (F)' },
  '氖 (Neon)': { en: 'Neon (Ne)', ja: 'ネオン (Neon)', ko: '네온 (Neon)', es: 'Neón (Ne)', fr: 'Néon (Ne)', de: 'Neon (Ne)' },
  '鈉 (Sodium)': { en: 'Sodium (Na)', ja: 'ナトリウム (Sodium)', ko: '나트륨 (Sodium)', es: 'Sodio (Na)', fr: 'Sodium (Na)', de: 'Natrium (Na)' },
  '鎂 (Magnesium)': { en: 'Magnesium (Mg)', ja: 'マグネシウム (Magnesium)', ko: '마그네슘 (Magnesium)', es: 'Magnesio (Mg)', fr: 'Magnésium (Mg)', de: 'Magnesium (Mg)' },
  '鋁 (Aluminum)': { en: 'Aluminum (Al)', ja: 'アルミニウム (Aluminum)', ko: '알루미늄 (Aluminum)', es: 'Aluminio (Al)', fr: 'Aluminium (Al)', de: 'Aluminium (Al)' },
  '矽 (Silicon)': { en: 'Silicon (Si)', ja: 'ケイ素 (Silicon)', ko: '규소 (Silicon)', es: 'Silicio (Si)', fr: 'Silicium (Si)', de: 'Silicium (Si)' },
  '磷 (Phosphorus)': { en: 'Phosphorus (P)', ja: 'リン (Phosphorus)', ko: '인 (Phosphorus)', es: 'Fósforo (P)', fr: 'Phosphore (P)', de: 'Phosphor (P)' },
  '硫 (Sulfur)': { en: 'Sulfur (S)', ja: '硫黄 (Sulfur)', ko: '황 (Sulfur)', es: 'Azufre (S)', fr: 'Soufre (S)', de: 'Schwefel (S)' },
  '氯 (Chlorine)': { en: 'Chlorine (Cl)', ja: '塩素 (Chlorine)', ko: '염소 (Chlorine)', es: 'Cloro (Cl)', fr: 'Chlore (Cl)', de: 'Chlor (Cl)' },
  '氬 (Argon)': { en: 'Argon (Ar)', ja: 'アルゴン (Argon)', ko: '아르곤 (Argon)', es: 'Argón (Ar)', fr: 'Argon (Ar)', de: 'Argon (Ar)' },
  '鉀 (Potassium)': { en: 'Potassium (K)', ja: 'カリウム (Potassium)', ko: '칼륨 (Potassium)', es: 'Potasio (K)', fr: 'Potassium (K)', de: 'Kalium (K)' },
  '鈣 (Calcium)': { en: 'Calcium (Ca)', ja: 'カルシウム (Calcium)', ko: '칼슘 (Calcium)', es: 'Calcio (Ca)', fr: 'Calcium (Ca)', de: 'Calcium (Ca)' },
  '鐵 (Iron)': { en: 'Iron (Fe)', ja: '鉄 (Iron)', ko: '철 (Iron)', es: 'Hierro (Fe)', fr: 'Fer (Fe)', de: 'Eisen (Fe)' },

  // === EducationEditionModal: Compounds ===
  'C (晶格)': { en: 'C (Lattice)', ja: 'C (結晶格子)', ko: 'C (결정 격자)', es: 'C (Red)', fr: 'C (Réseau)', de: 'C (Gitter)' },
  '二氧化矽晶體（石英與玻璃）': {
    en: 'Silicon Dioxide Crystal (Quartz & Glass)',
    ja: '二酸化ケイ素結晶（石英とガラス）',
    ko: '이산화규소 결정 (석영과 유리)',
    es: 'Cristal de dióxido de silicio (Cuarzo y vidrio)',
    fr: 'Cristal de dioxyde de silicium (Quartz & Verre)',
    de: 'Siliziumdioxid-Kristall (Quarz & Glas)'
  },
  '矽與兩個氧原子以共價網狀結構鍵結，高溫熔融冷卻後即形成透明玻璃與石英塊。': {
    en: 'Silicon bonds covalently with two oxygen atoms; melting and cooling forms transparent glass and quartz blocks.',
    ja: 'ケイ素と2つの酸素原子が共有結合網を作り、高温溶融・冷却で透明なガラスと石英ブロックになります。',
    ko: '규소와 두 개의 산소 원자가 공유 결합 그물 구조를 이루어 고온 용융 후 투명한 유리와 석영 블록이 됩니다.',
    es: 'El silicio se une covalentemente con dos oxígenos; al fundirse y enfriarse forma vidrio transparente y cuarzo.',
    fr: 'Le silicium se lie à deux atomes d’oxygène par liaison covalente pour former du verre et des blocs de quartz.',
    de: 'Silizium verbindet sich kovalent mit zwei Sauerstoffatomen und bildet nach Schmelzen und Abkühlen Glas und Quarz.'
  },
  '玻璃': { en: 'Glass', ja: 'ガラス', ko: '유리', es: 'Vidrio', fr: 'Verre', de: 'Glas' },
  '平滑石英塊': { en: 'Smooth Quartz Block', ja: '滑らかなクォーツ', ko: '매끈한 석영 블록', es: 'Bloque de cuarzo liso', fr: 'Bloc de quartz lisse', de: 'Glatter Quarzblock' },
  '高壓四面體碳結晶（鑽石）': {
    en: 'High-Pressure Tetrahedral Carbon (Diamond)',
    ja: '高圧四面体炭素結晶（ダイヤモンド）',
    ko: '고압 사면체 탄소 결정 (다이아몬드)',
    es: 'Carbono tetraédrico de alta presión (Diamante)',
    fr: 'Carbone tétraédrique haute pression (Diamant)',
    de: 'Hochdruck-Kohlenstoffkristall (Diamant)'
  },
  '碳原子在高溫高壓下形成 sp³ 四面體共價晶格，構成自然界最堅硬的鑽石礦晶體。': {
    en: 'Under high heat and pressure, carbon atoms form a sp³ tetrahedral lattice—creating the hardest natural crystal, diamond.',
    ja: '高温高圧下で炭素原子が sp³ 四面体共有結晶格子を形成し、自然界で最も硬いダイヤモンドになります。',
    ko: '고온 고압에서 탄소 원자가 sp³ 사면체 공유 격자를 이루어 자연계에서 가장 단단한 다이아몬드가 됩니다.',
    es: 'Bajo alta presión y temperatura, el carbono forma una red tetraédrica sp³, creando el diamante.',
    fr: 'Sous haute pression, le carbone forme un réseau tétraédrique sp³ créant le cristal le plus dur : le diamant.',
    de: 'Unter hohem Druck bildet Kohlenstoff ein sp³-Tetraedergitter – den härtesten natürlichen Kristall: Diamant.'
  },
  '鑽石礦石': { en: 'Diamond Ore', ja: 'ダイヤモンド鉱石', ko: '다이아몬드 원석', es: 'Mena de diamante', fr: 'Minerai de diamant', de: 'Diamanterz' },
  '氧化鐵礦石（赤鐵礦）': {
    en: 'Iron Oxide Ore (Hematite)',
    ja: '酸化鉄鉱石（赤鉄鉱）',
    ko: '산화철 원석 (적철석)',
    es: 'Mena de óxido de hierro (Hematita)',
    fr: 'Minerai d’oxyde de fer (Hématite)',
    de: 'Eisenoxiderz (Hämatit)'
  },
  '鐵與氧氣結合形成穩定氧化鐵化合物，是地殼中煉鐵與紅石顏料的重要礦物來源。': {
    en: 'Iron combines with oxygen into stable iron oxide, a key crustal mineral for smelting iron and redstone pigments.',
    ja: '鉄と酸素が結びついた安定した酸化鉄で、製鉄や赤色顔料の重要な鉱物資源です。',
    ko: '철과 산소가 결합해 안정적인 산화철이 되며, 제철 및 붉은 안료의 핵심 광물 자원입니다.',
    es: 'El hierro se combina con oxígeno formando óxido de hierro estable, mineral clave para fundición y pigmento rojo.',
    fr: 'Le fer s’unit à l’oxygène en oxyde de fer stable, source clé pour la fonte et les pigments rouges.',
    de: 'Eisen verbindet sich mit Sauerstoff zu stabilem Eisenoxid – einem wichtigen Mineral für Eisenschmelze und Pigmente.'
  },
  '鐵礦石': { en: 'Iron Ore', ja: '鉄鉱石', ko: '철 원석', es: 'Mena de hierro', fr: 'Minerai de fer', de: 'Eisenerz' },
  '化學發光照明體': {
    en: 'Chemiluminescent Light Source',
    ja: '化学発光照明ブロック',
    ko: '화학 발광 조명체',
    es: 'Fuente de luz quimioluminiscente',
    fr: 'Source lumineuse chimioluminescente',
    de: 'Chemolumineszente Lichtquelle'
  },
  '磷的化學放能反應可釋放可見光子，結合琉璃燈罩即可成為原版世界永久光源！': {
    en: 'Exothermic phosphorus reactions emit visible photons; encased in glass, they form permanent world light sources!',
    ja: 'リンの化学発光反応で可視光子が放出され、カバーと組み合わせることでワールドの永久光源になります！',
    ko: '인의 화학 발광 반응으로 가시광자가 방출되며, 조명 갓과 결합하면 월드의 영구 광원이 됩니다!',
    es: 'La reacción del fósforo libera fotones visibles; con pantalla se convierte en una fuente de luz permanente.',
    fr: 'La réaction du phosphore libère des photons visibles et forme une source de lumière permanente !',
    de: 'Die Reaktion von Phosphor setzt Photonen frei und ergibt eine dauerhafte Lichtquelle für deine Welt!'
  },
  '螢石': { en: 'Glowstone', ja: 'グロウストーン', ko: '발광석', es: 'Piedra luminosa', fr: 'Pierre lumineuse', de: 'Glowstone' },
  '照明燈籠': { en: 'Lantern', ja: 'ランタン', ko: '랜턴', es: 'Farol', fr: 'Lanterne', de: 'Laterne' },
  '氯化鈉冷卻結晶體': {
    en: 'Saline Cryo Crystal (NaCl)',
    ja: '塩化ナトリウム冷却結晶',
    ko: '염화나트륨 냉각 결정체',
    es: 'Cristal criogénico salino (NaCl)',
    fr: 'Cristal cryogénique salin (NaCl)',
    de: 'Salzkristall-Kühlblock (NaCl)'
  },
  '鈉離子與氯離子在水分子極性作用下解離，可製成冷卻雪磚與實驗室彩繪玻璃。': {
    en: 'Sodium and chloride ions dissociate in polar water molecules to craft cooling snow blocks and lab tinted glass.',
    ja: 'ナトリウムイオンと塩化物イオンが極性水分子により電離し、冷却用雪ブロックや実験室ステンドグラスを作れます。',
    ko: '나트륨과 염소 이온이 물 분자의 극성으로 해리되어 냉각용 눈 블록과 실험실 색유리를 만들 수 있습니다.',
    es: 'Los iones de sodio y cloro se disocian en agua polar para fabricar bloques de nieve y cristal tintado.',
    fr: 'Les ions sodium et chlorure se dissocient dans l’eau polaire pour créer des blocs de neige et du verre teinté.',
    de: 'Natrium- und Chloridionen dissoziieren in Wasser und liefern Kühl-Schneeblöcke sowie getöntes Laborglas.'
  },
  '雪方塊': { en: 'Snow Block', ja: '雪ブロック', ko: '눈 블록', es: 'Bloque de nieve', fr: 'Bloc de neige', de: 'Schneeblock' },
  '彩繪玻璃': { en: 'Tinted Glass', ja: '遮光ガラス', ko: '차광 유리', es: 'Cristal tintado', fr: 'Verre teinté', de: 'Getöntes Glas' },
  '古典反應火藥模組': {
    en: 'Classic Pyrotechnic Compound',
    ja: '古典反応火薬モジュール',
    ko: '고전 반응 화약 모듈',
    es: 'Compuesto pirotécnico clásico',
    fr: 'Composé pyrotechnique classique',
    de: 'Klassisches Schwarzpulver-Modul'
  },
  '氧化劑硝酸鉀 (KNO₃) 與燃料碳、硫發生快速氧化還原反應，釋放大量氣體膨脹能量。': {
    en: 'Oxidizer KNO₃ reacts rapidly with carbon and sulfur fuel in a redox reaction, releasing expanding gas energy.',
    ja: '酸化剤の硝酸カリウム (KNO₃) と燃料の炭素・硫黄が急速な酸化還元反応を起こし、膨大なガスエネルギーを放出します。',
    ko: '산화제 질산칼륨(KNO₃)과 연료 탄소·황이 급속한 산화·환원 반응을 일으켜 대량의 팽창 에너지를 방출합니다.',
    es: 'El oxidante KNO₃ reacciona rápidamente con carbono y azufre liberando gran energía de gases en expansión.',
    fr: 'L’oxydant KNO₃ réagit rapidement avec le carbone et le soufre en libérant une forte expansion gazeuse.',
    de: 'Das Oxidationsmittel KNO₃ reagiert rasch mit Kohlenstoff und Schwefel und setzt expansive Gasenergie frei.'
  },
  'TNT 炸藥': { en: 'TNT', ja: 'TNT', ko: 'TNT', es: 'TNT', fr: 'TNT', de: 'TNT' },

  // === EducationEditionModal: Code Builder & Presets ===
  '平滑石英': { en: 'Smooth Quartz', ja: '滑らかなクォーツ', ko: '매끈한 석영', es: 'Cuarzo liso', fr: 'Quartz lisse', de: 'Glatter Quarz' },
  '透明玻璃': { en: 'Clear Glass', ja: '透明ガラス', ko: '투명 유리', es: 'Vidrio transparente', fr: 'Verre transparent', de: 'Klares Glas' },
  '紅磚方塊': { en: 'Red Bricks', ja: 'レンガ', ko: '붉은 벽돌', es: 'Ladrillos rojos', fr: 'Briques rouges', de: 'Rote Ziegel' },
  '裝飾石磚': { en: 'Stone Bricks', ja: '石レンガ', ko: '석재 벽돌', es: 'Ladrillos de piedra', fr: 'Pierres taillées', de: 'Steinziegel' },
  '綠寶石塊': { en: 'Emerald Block', ja: 'エメラルドブロック', ko: '에메랄드 블록', es: 'Bloque de esmeralda', fr: 'Bloc d’émeraude', de: 'Smaragdblock' },
  '螢石燈塊': { en: 'Glowstone Lamp', ja: 'グロウストーン', ko: '발광석 램프', es: 'Bloque luminoso', fr: 'Bloc lumineux', de: 'Glowstone-Lampe' },
  '橡木木板': { en: 'Oak Planks', ja: 'オークの板材', ko: '참나무 판자', es: 'Tablones de roble', fr: 'Planches de chêne', de: 'Eichenbretter' },
  '3×3 石英實驗平台': {
    en: '3×3 Quartz Lab Platform',
    ja: '3×3 クォーツ実験プラットフォーム',
    ko: '3×3 석영 실험 플랫폼',
    es: 'Plataforma de cuarzo 3×3',
    fr: 'Plateforme en quartz 3×3',
    de: '3×3 Quarz-Testplattform'
  },
  '階梯迴圈塔 (上升幾何)': {
    en: 'Spiral Step Tower (Ascending)',
    ja: '階段ループタワー (上昇幾何)',
    ko: '계단 루프 타워 (상승 기하)',
    es: 'Torre escalonada en bucle',
    fr: 'Tour en escalier ascendante',
    de: 'Treppen-Schleifenturm'
  },
  '玻璃觀察雙柱門框': {
    en: 'Glass Twin-Pillar Archway',
    ja: 'ガラス観察ツインタワー門',
    ko: '유리 관찰 쌍기둥 문틀',
    es: 'Arco de doble pilar de vidrio',
    fr: 'Portique à double pilier en verre',
    de: 'Glas-Doppelsäulenbogen'
  },

  // === EducationEditionModal: STEM Questions ===
  '化學反應': { en: 'Chemistry', ja: '化学反応', ko: '화학 반응', es: 'Química', fr: 'Chimie', de: 'Chemie' },
  '在原版世界中製作透明玻璃需要沙子（主要成分是二氧化矽），其化學式為何？': {
    en: 'Making clear glass requires sand (mostly silicon dioxide). What is its chemical formula?',
    ja: 'ワールドで透明ガラスを作る砂（主成分は二酸化ケイ素）の化学式はどれでしょう？',
    ko: '월드에서 투명 유리를 만드는 모래(주성분: 이산화규소)의 화학식은 무엇일까요?',
    es: 'Para hacer vidrio transparente se usa arena (dióxido de silicio). ¿Cuál es su fórmula química?',
    fr: 'Pour fabriquer du verre, on utilise du sable (dioxyde de silicium). Quelle est sa formule chimique ?',
    de: 'Zur Glasherstellung braucht man Sand (Siliziumdioxid). Wie lautet die chemische Formel?'
  },
  '沙子與石英的主要化學成分是二氧化矽 (SiO₂)，由 1 個矽原子與 2 個氧原子組成。': {
    en: 'Sand and quartz are mainly silicon dioxide (SiO₂), composed of 1 silicon atom and 2 oxygen atoms.',
    ja: '砂と石英の主成分は二酸化ケイ素 (SiO₂) で、ケイ素原子1個と酸素原子2個で構成されています。',
    ko: '모래와 석영의 주성분은 규소 원자 1개와 산소 원자 2개로 이루어진 이산화규소(SiO₂)입니다.',
    es: 'La arena y el cuarzo son principalmente dióxido de silicio (SiO₂): 1 átomo de silicio y 2 de oxígeno.',
    fr: 'Le sable et le quartz sont du dioxyde de silicium (SiO₂) : 1 atome de silicium et 2 d’oxygène.',
    de: 'Sand und Quarz bestehen hauptsächlich aus Siliziumdioxid (SiO₂): 1 Silizium- und 2 Sauerstoffatome.'
  },
  '空間幾何': { en: 'Spatial Geometry', ja: '空間幾何', ko: '공간 기하', es: 'Geometría espacial', fr: 'Géométrie spatiale', de: 'Raumgeometrie' },
  '若你在原版世界建造一個「寬 4 × 深 3 × 高 5」的實心磚塊長方體，共需要多少個方塊？': {
    en: 'If you build a solid cuboid of Width 4 × Depth 3 × Height 5, how many blocks are needed?',
    ja: '「幅 4 × 奥行 3 × 高さ 5」の直方体をブロックで隙間なく作ると、合計何個必要ですか？',
    ko: '「가로 4 × 세로 3 × 높이 5」의 속이 찬 직육면체를 만들려면 총 몇 개의 블록이 필요할까요?',
    es: 'Si construyes un prisma sólido de 4 × 3 × 5 bloques, ¿cuántos bloques necesitas en total?',
    fr: 'Pour bâtir un pavé plein de 4 × 3 × 5 blocs, combien de blocs faut-il au total ?',
    de: 'Wie viele Blöcke braucht ein massiver Quader mit Breite 4 × Tiefe 3 × Höhe 5?'
  },
  '12 個': { en: '12 blocks', ja: '12 個', ko: '12개', es: '12 bloques', fr: '12 blocs', de: '12 Blöcke' },
  '47 個': { en: '47 blocks', ja: '47 個', ko: '47개', es: '47 bloques', fr: '47 blocs', de: '47 Blöcke' },
  '60 個': { en: '60 blocks', ja: '60 個', ko: '60개', es: '60 bloques', fr: '60 blocs', de: '60 Blöcke' },
  '94 個': { en: '94 blocks', ja: '94 個', ko: '94개', es: '94 bloques', fr: '94 blocs', de: '94 Blöcke' },
  '體積公式 V = W × D × H = 4 × 3 × 5 = 60 個方塊；表面積則為 2×(12+20+15) = 94 個面。': {
    en: 'Volume V = W × D × H = 4 × 3 × 5 = 60 blocks; surface area is 2×(12+20+15) = 94 faces.',
    ja: '体積 V = 4 × 3 × 5 = 60 個です。表面積は 2×(12+20+15) = 94 面になります。',
    ko: '부피 V = 4 × 3 × 5 = 60개이며, 겉넓이는 2×(12+20+15) = 94면입니다.',
    es: 'Volumen V = 4 × 3 × 5 = 60 bloques; el área superficial es 2×(12+20+15) = 94 caras.',
    fr: 'Volume V = 4 × 3 × 5 = 60 blocs ; l’aire est de 2×(12+20+15) = 94 faces.',
    de: 'Volumen V = 4 × 3 × 5 = 60 Blöcke; die Oberfläche beträgt 2×(12+20+15) = 94 Flächen.'
  },
  '原子結構': { en: 'Atomic Structure', ja: '原子構造', ko: '원자 구조', es: 'Estructura atómica', fr: 'Structure atomique', de: 'Atomaufbau' },
  '一個中性碳原子 (原子序 Z = 6) 擁有 6 個質子，它需要多少個電子才能保持電中性？': {
    en: 'A neutral carbon atom (Z = 6) has 6 protons. How many electrons are needed for zero net charge?',
    ja: '中性の炭素原子 (原子番号 Z = 6) には陽子が6個あります。電気的に中性にするには電子が何個必要ですか？',
    ko: '중성 탄소 원자(원자 번호 Z = 6)는 양성자가 6개 있습니다. 전기적으로 중성을 유지하려면 전자가 몇 개 필요할까요?',
    es: 'Un átomo neutro de carbono (Z = 6) tiene 6 protones. ¿Cuántos electrones necesita para ser neutro?',
    fr: 'Un atome de carbone neutre (Z = 6) possède 6 protons. Combien d’électrons faut-il pour qu’il soit neutre ?',
    de: 'Ein neutrales Kohlenstoffatom (Z = 6) hat 6 Protonen. Wie viele Elektronen braucht es für Neutralität?'
  },
  '2 個電子': { en: '2 electrons', ja: '電子 2 個', ko: '전자 2개', es: '2 electrones', fr: '2 électrons', de: '2 Elektronen' },
  '4 個電子': { en: '4 electrons', ja: '電子 4 個', ko: '전자 4개', es: '4 electrones', fr: '4 électrons', de: '4 Elektronen' },
  '6 個電子': { en: '6 electrons', ja: '電子 6 個', ko: '전자 6개', es: '6 electrones', fr: '6 électrons', de: '6 Elektronen' },
  '12 個電子': { en: '12 electrons', ja: '電子 12 個', ko: '전자 12개', es: '12 electrones', fr: '12 électrons', de: '12 Elektronen' },
  '質子帶 +1 正電、電子帶 -1 負電，兩者數量相等 (6 = 6) 時淨電荷為 0，屬於電中性原子。': {
    en: 'Protons carry +1 and electrons -1; when equal (6 = 6), net charge is 0 (electrically neutral).',
    ja: '陽子は +1、電子は -1 の電荷を持ち、数が同じ (6 = 6) のときに電荷0の中性原子になります。',
    ko: '양성자는 +1, 전자는 -1 전하를 띠므로 개수가 같을 때(6 = 6) 순전하 0인 중성 원자가 됩니다.',
    es: 'Los protones tienen +1 y los electrones -1; al igualarse (6 = 6), la carga neta es 0.',
    fr: 'Les protons portent +1 et les électrons -1 ; à égalité (6 = 6), la charge nette est nulle.',
    de: 'Protonen haben +1 und Elektronen -1; bei gleicher Anzahl (6 = 6) ist die Nettoladung 0.'
  },
  '程式邏輯': { en: 'Coding Logic', ja: 'プログラミング論理', ko: '코딩 논리', es: 'Lógica de programación', fr: 'Logique de code', de: 'Programmierlogik' },
  '若程式代理人重複執行「前進 1 格 → 放置方塊 → 右轉 90°」共 4 次，會在地上畫出什麼圖形？': {
    en: 'If the coding agent repeats "Forward 1 → Place Block → Turn Right 90°" 4 times, what shape does it draw?',
    ja: 'エージェントが「1マス前進 → ブロック配置 → 右へ90°回転」を4回繰り返すと、地面にどんな形が描かれますか？',
    ko: '코딩 에이전트가 "1칸 전진 → 블록 설치 → 오른쪽 90° 회전"을 4번 반복하면 바닥에 어떤 모양이 그려질까요?',
    es: 'Si el agente repite "Avanzar 1 → Colocar bloque → Girar 90° derecha" 4 veces, ¿qué forma traza?',
    fr: 'Si l’agent répète « Avancer de 1 → Poser un bloc → Tourner à droite 90° » 4 fois, quelle forme trace-t-il ?',
    de: 'Wenn der Agent „1 vorwärts → Block setzen → 90° rechts“ 4-mal wiederholt, welche Form entsteht?'
  },
  '一條直線': { en: 'A straight line', ja: '一直線', ko: '직선 한 줄', es: 'Una línea recta', fr: 'Une ligne droite', de: 'Eine gerade Linie' },
  '封閉 2×2 正方形迴圈': { en: 'Closed 2×2 square loop', ja: '閉じた 2×2 正方形ループ', ko: '닫힌 2×2 정사각형 루프', es: 'Bucle cuadrado cerrado 2×2', fr: 'Boucle carrée fermée 2×2', de: 'Geschlossenes 2×2-Quadrat' },
  '階梯斜坡': { en: 'Stepped ramp', ja: '階段スロープ', ko: '계단 경사로', es: 'Rampa escalonada', fr: 'Rampe en escalier', de: 'Treppenrampe' },
  '直角三角形': { en: 'Right triangle', ja: '直角三角形', ko: '직각삼각형', es: 'Triángulo rectángulo', fr: 'Triangle rectangle', de: 'Rechtwinkliges Dreieck' },
  '每次轉向 90° 執行 4 次總共旋轉 360°，正好回到原點形成封閉四邊形！': {
    en: 'Turning 90° four times rotates 360° in total, returning to the origin as a closed square!',
    ja: '90°回転を4回行うと合計360°回転して原点に戻り、閉じた四角形になります！',
    ko: '90° 회전을 4번 실행하면 총 360° 회전하여 원점으로 돌아와 닫힌 사각형을 만듭니다!',
    es: 'Girar 90° cuatro veces suma 360°, volviendo al origen para cerrar un cuadrado.',
    fr: 'Tourner de 90° quatre fois fait 360° et ramène au point de départ en formant un carré fermé !',
    de: 'Viermal 90° drehen ergibt 360° – man kehrt zum Startpunkt zurück und schließt ein Quadrat!'
  },

  // === EducationEditionModal: UI & Banners ===
  '【盜版Rickie 教育版課堂】\n1. 黑板 (黑底白字) & 白板 (白底黑字)\n2. 右鍵點擊世界中白板即可隨時改寫！': {
    en: '[Bootleg Rickie Education Class]\n1. Blackboard (Dark) & Whiteboard (Light)\n2. Right-click any placed board in 3D to edit!',
    ja: '【パチモンRickie 教育版教室】\n1. 黒板（黒地）＆ホワイトボード（白地）\n2. ワールド内のボードを右クリックでいつでも編集！',
    ko: '[짝퉁Rickie 교육 에디션 교실]\n1. 칠판 (어두운 배경) & 화이트보드 (밝은 배경)\n2. 월드에 설치된 보드를 우클릭해 언제든 수정!',
    es: '[Clase Educativa Bootleg Rickie]\n1. Pizarra negra y blanca\n2. ¡Haz clic derecho en cualquier pizarra para editarla!',
    fr: '[Classe Éducation Bootleg Rickie]\n1. Tableau noir & Tableau blanc\n2. Clic droit sur un tableau posé pour le modifier !',
    de: '[Bootleg Rickie Bildungsklasse]\n1. Kreidetafel & Whiteboard\n2. Rechtsklick auf jede Tafel in der Welt zum Bearbeiten!'
  },
  '目前質子數 Z={z} 不在基礎元素庫中，請調整為 1–20 或 26 (鐵)。': {
    en: 'Proton count Z={z} is outside the base library. Adjust to 1–20 or 26 (Iron).',
    ja: '現在の陽子数 Z={z} は基本元素ライブラリ外です。1〜20 または 26 (鉄) に調整してください。',
    ko: '현재 양성자 수 Z={z}는 기본 원소 라이브러리에 없습니다. 1–20 또는 26(철)으로 조정하세요.',
    es: 'El número de protones Z={z} no está en la biblioteca base. Ajusta a 1–20 o 26 (Hierro).',
    fr: 'Le nombre de protons Z={z} est hors bibliothèque. Réglez sur 1–20 ou 26 (Fer).',
    de: 'Protonenzahl Z={z} ist nicht in der Basisbibliothek. Stelle 1–20 oder 26 (Eisen) ein.'
  },
  '已合成並收錄元素：{name} ({symbol})！': {
    en: 'Synthesized & stored element: {name} ({symbol})!',
    ja: '元素を合成して登録しました：{name} ({symbol})！',
    ko: '원소를 합성하여 저장했습니다: {name} ({symbol})!',
    es: 'Elemento sintetizado y guardado: {name} ({symbol})!',
    fr: 'Élément synthétisé et stocké : {name} ({symbol}) !',
    de: 'Element synthetisiert & gespeichert: {name} ({symbol})!'
  },
  '元素庫存不足以合成 {formula}，請先在上方構造並收錄所需元素。': {
    en: 'Not enough stored elements for {formula}. Construct and store required elements above first.',
    ja: '{formula} を合成する元素が不足しています。上で必要な元素を作成・登録してください。',
    ko: '{formula} 합성에 필요한 원소가 부족합니다. 위에서 원소를 먼저 생성해 저장하세요.',
    es: 'Faltan elementos para sintetizar {formula}. Construye y guarda los necesarios arriba.',
    fr: 'Éléments insuffisants pour {formula}. Construisez et stockez les éléments requis ci-dessus.',
    de: 'Nicht genug Elemente für {formula}. Erzeuge und speichere zuerst die nötigen Elemente.'
  },
  '已合成 {formula} 並傳送至原版背包：{rewards}': {
    en: 'Synthesized {formula} and sent to inventory: {rewards}',
    ja: '{formula} を合成してインベントリへ送りました：{rewards}',
    ko: '{formula} 합성 완료! 인벤토리로 전송됨: {rewards}',
    es: '{formula} sintetizado y enviado al inventario: {rewards}',
    fr: '{formula} synthétisé et envoyé à l’inventaire : {rewards}',
    de: '{formula} synthetisiert und ins Inventar gesendet: {rewards}'
  },
  '程式指令清單中沒有「放置方塊」指令，請先加入放置動作。': {
    en: 'No "Place Block" instruction in sequence. Add a Place Block step first.',
    ja: 'コマンドリストに「ブロック配置」がありません。先に配置ブロックを追加してください。',
    ko: '명령 목록에 "블록 설치"가 없습니다. 먼저 설치 블록을 추가하세요.',
    es: 'No hay orden de "Colocar bloque" en la secuencia. Añade una primero.',
    fr: 'Aucune instruction « Poser un bloc » dans la liste. Ajoutez-en une d’abord.',
    de: 'Keine „Block setzen“-Anweisung in der Liste. Füge zuerst eine hinzu.'
  },
  '尚需答對全部 {count} 題才能領取原版滿分獎勵！': {
    en: 'Answer all {count} questions correctly to claim the perfect score reward!',
    ja: '報酬を受け取るには全 {count} 問に正解する必要があります！',
    ko: '만점 보상을 받으려면 {count}문제를 모두 맞춰야 합니다!',
    es: '¡Responde correctamente las {count} preguntas para reclamar la recompensa!',
    fr: 'Répondez correctement aux {count} questions pour obtenir la récompense !',
    de: 'Beantworte alle {count} Fragen richtig, um die Belohnung zu erhalten!'
  },
  '你已領取過本次 STEM 滿分原版獎勵！': {
    en: 'You have already claimed this STEM perfect score reward!',
    ja: '今回の STEM 満点報酬はすでに受け取り済みです！',
    ko: '이번 STEM 만점 보상은 이미 수령했습니다!',
    es: '¡Ya reclamaste esta recompensa de STEM!',
    fr: 'Vous avez déjà réclamé cette récompense STEM !',
    de: 'Du hast diese STEM-Belohnung bereits abgeholt!'
  },
  '恭喜全對！已將「綠寶石方塊 ×2、書架 ×2」教學獎勵方塊發放至世界背包！': {
    en: 'Perfect score! Granted "Emerald Block ×2, Bookshelf ×2" to your world inventory!',
    ja: '全問正解！「エメラルドブロック ×2、本棚 ×2」をワールドのインベントリに付与しました！',
    ko: '만점 축하합니다! "에메랄드 블록 ×2, 책장 ×2"가 월드 인벤토리에 지급되었습니다!',
    es: '¡Puntuación perfecta! Se añadieron «Bloque de esmeralda ×2, Librería ×2» a tu inventario.',
    fr: 'Sans-faute ! « Bloc d’émeraude ×2, Bibliothèque ×2 » ajoutés à votre inventaire !',
    de: 'Volle Punktzahl! „Smaragdblock ×2, Bücherregal ×2“ ins Inventar gelegt!'
  },
  '恭喜全對！完成教育版 STEM 滿分學習認證（進入世界即可領取教學方塊）！': {
    en: 'Perfect score! Completed Education STEM certification (enter a world to claim bonus blocks)!',
    ja: '全問正解！教育版 STEM 満点認定を完了しました（ワールドに入ると報酬を受け取れます）！',
    ko: '만점 축하합니다! 교육 에디션 STEM 인증을 완료했습니다 (월드에 들어가면 보상을 받을 수 있습니다)!',
    es: '¡Puntuación perfecta! Certificación STEM completada (entra a un mundo para recibir los bloques).',
    fr: 'Sans-faute ! Certification STEM terminée (entrez dans un monde pour recevoir vos blocs) !',
    de: 'Volle Punktzahl! STEM-Zertifikat abgeschlossen (betritt eine Welt für die Bonusblöcke)!'
  },
  '恭喜全對！已發放「綠寶石方塊 ×2、書架 ×2」至你的原版世界背包，並累積 50 學習獎勵點數！': {
    en: 'Perfect score! Granted "Emerald Block ×2, Bookshelf ×2" to your inventory and +50 Study Points!',
    ja: '全問正解！「エメラルドブロック ×2、本棚 ×2」を付与し、学習ポイント +50 を獲得しました！',
    ko: '만점 축하합니다! 인벤토리에 "에메랄드 블록 ×2, 책장 ×2"와 학습 포인트 50점을 지급했습니다!',
    es: '¡Puntuación perfecta! Recibiste «Bloque de esmeralda ×2, Librería ×2» y +50 puntos de estudio.',
    fr: 'Sans-faute ! « Bloc d’émeraude ×2, Bibliothèque ×2 » + 50 points d’étude accordés !',
    de: 'Volle Punktzahl! „Smaragdblock ×2, Bücherregal ×2“ sowie +50 Lernpunkte erhalten!'
  },
  '恭喜全對！已累積 50 學習獎勵點數至你的原版帳號（進入原版世界後即可搭配使用）。': {
    en: 'Perfect score! +50 Study Points added to your account (available inside your world).',
    ja: '全問正解！アカウントに学習ポイント +50 を加算しました（ワールド内で使用できます）。',
    ko: '만점 축하합니다! 계정에 학습 포인트 50점이 적립되었습니다 (월드 안에서 사용 가능).',
    es: '¡Puntuación perfecta! +50 puntos de estudio añadidos a tu cuenta.',
    fr: 'Sans-faute ! +50 points d’étude ajoutés à votre compte.',
    de: 'Volle Punktzahl! +50 Lernpunkte deinem Konto gutgeschrieben.'
  },
  '盜版Rickie 教育版 (Education Edition)': {
    en: 'Bootleg Rickie Education Edition',
    ja: 'パチモンRickie 教育版 (Education Edition)',
    ko: '짝퉁Rickie 교육 에디션 (Education Edition)',
    es: 'Bootleg Rickie Edición Educativa',
    fr: 'Bootleg Rickie Édition Éducation',
    de: 'Bootleg Rickie Bildungsedition'
  },
  '已連結原版：': {
    en: 'Linked World: ',
    ja: '連携ワールド：',
    ko: '연결된 월드: ',
    es: 'Mundo vinculado: ',
    fr: 'Monde lié : ',
    de: 'Verknüpfte Welt: '
  },
  '原版世界同步中': {
    en: 'World Sync Active',
    ja: 'ワールド同期中',
    ko: '월드 동기화 중',
    es: 'Mundo sincronizado',
    fr: 'Monde synchronisé',
    de: 'Welt synchronisiert'
  },
  '主選單待機中': {
    en: 'Main Menu Standby',
    ja: 'メインメニュー待機中',
    ko: '메인 메뉴 대기 중',
    es: 'En menú principal',
    fr: 'Menu principal en attente',
    de: 'Hauptmenü-Standby'
  },
  '教育模式已啟用': {
    en: 'Education Mode Active',
    ja: '教育モード有効',
    ko: '교육 모드 활성화됨',
    es: 'Modo educativo activo',
    fr: 'Mode Éducation actif',
    de: 'Bildungsmodus aktiv'
  },
  '僅預覽實驗室': {
    en: 'Lab Preview Only',
    ja: 'ラボプレビューのみ',
    ko: '실험실 미리보기 전용',
    es: 'Solo vista previa',
    fr: 'Aperçu du labo uniquement',
    de: 'Nur Labor-Vorschau'
  },
  '已於設定中啟用「教育版模式」，並維持與原版世界同步！': {
    en: 'Education Mode enabled in Settings and synced with your world!',
    ja: '設定で「教育版モード」を有効にし、ワールドと同期しました！',
    ko: '설정에서 "교육 에디션 모드"가 활성화되었으며 월드와 동기화됩니다!',
    es: '¡Modo educativo activado en Ajustes y sincronizado con tu mundo!',
    fr: 'Mode Éducation activé dans les paramètres et synchronisé avec votre monde !',
    de: 'Bildungsmodus aktiviert und mit deiner Welt synchronisiert!'
  },
  '啟用教育版模式': {
    en: 'Enable Education Mode',
    ja: '教育版モードを有効化',
    ko: '교육 에디션 활성화',
    es: 'Activar modo educativo',
    fr: 'Activer le mode Éducation',
    de: 'Bildungsmodus aktivieren'
  },
  '🔐 切換一般帳號解鎖原版': {
    en: '🔐 Sign In Standard Account for Original',
    ja: '🔐 通常アカウントに切替えて通常版を解除',
    ko: '🔐 일반 계정으로 전환하여 오리지널 잠금 해제',
    es: '🔐 Usar cuenta estándar para Original',
    fr: '🔐 Compte standard pour débloquer Original',
    de: '🔐 Standardkonto für Original anmelden'
  },
  '返回設定': {
    en: 'Back to Settings',
    ja: '設定に戻る',
    ko: '설정으로 돌아가기',
    es: 'Volver a Ajustes',
    fr: 'Retour aux paramètres',
    de: 'Zurück zu Einstellungen'
  },
  '關閉教育版視窗': {
    en: 'Close Education window',
    ja: '教育版ウィンドウを閉じる',
    ko: '교육 창 닫기',
    es: 'Cerrar ventana educativa',
    fr: 'Fermer la fenêtre Éducation',
    de: 'Bildungsfenster schließen'
  },
  '● 已驗證教育部教育版帳號：{email} ({label})': {
    en: '● Verified Education Account: {email} ({label})',
    ja: '● 認証済み教育機関アカウント：{email} ({label})',
    ko: '● 인증된 교육 기관 계정: {email} ({label})',
    es: '● Cuenta educativa verificada: {email} ({label})',
    fr: '● Compte éducatif vérifié : {email} ({label})',
    de: '● Verifiziertes Bildungskonto: {email} ({label})'
  },
  '▲ 教育部帳號狀態：尚未登入 @mail.edu.tw / @go.edu.tw / *.edu.tw 教育帳號': {
    en: '▲ Edu Account Status: Not signed in with @mail.edu.tw / @go.edu.tw / *.edu.tw',
    ja: '▲ 教育アカウント状態：@mail.edu.tw / @go.edu.tw / *.edu.tw に未ログイン',
    ko: '▲ 교육 계정 상태: @mail.edu.tw / @go.edu.tw / *.edu.tw 계정에 로그인되지 않음',
    es: '▲ Cuenta educativa: No has iniciado sesión con @mail.edu.tw / @go.edu.tw / *.edu.tw',
    fr: '▲ Statut éducatif : Non connecté avec @mail.edu.tw / @go.edu.tw / *.edu.tw',
    de: '▲ Bildungskonto: Nicht mit @mail.edu.tw / @go.edu.tw / *.edu.tw angemeldet'
  },
  '🎓 切換教育部帳號': {
    en: '🎓 Switch Edu Account',
    ja: '🎓 教育アカウントを切替',
    ko: '🎓 교육 계정 전환',
    es: '🎓 Cambiar cuenta educativa',
    fr: '🎓 Changer de compte éducatif',
    de: '🎓 Bildungskonto wechseln'
  },
  '🎓 使用教育部帳號登入': {
    en: '🎓 Sign In with Edu Account',
    ja: '🎓 教育アカウントでログイン',
    ko: '🎓 교육 계정으로 로그인',
    es: '🎓 Iniciar sesión con cuenta educativa',
    fr: '🎓 Se connecter avec compte éducatif',
    de: '🎓 Mit Bildungskonto anmelden'
  },
  '白板與黑板': {
    en: 'Boards Studio',
    ja: '白板＆黒板',
    ko: '화이트보드 & 칠판',
    es: 'Pizarras',
    fr: 'Tableaux',
    de: 'Tafelstudio'
  },
  '化學元素實驗室': {
    en: 'Chemistry Lab',
    ja: '化学元素ラボ',
    ko: '화학 원소 실험실',
    es: 'Lab de Química',
    fr: 'Labo de Chimie',
    de: 'Chemielabor'
  },
  '方塊程式建造': {
    en: 'Code Builder',
    ja: 'ブロックプログラミング',
    ko: '블록 코딩 빌더',
    es: 'Constructor por Código',
    fr: 'Constructeur de Code',
    de: 'Code-Builder'
  },
  '3D 幾何與座標': {
    en: '3D Geometry & Coords',
    ja: '3D幾何と座標',
    ko: '3D 기하 및 좌표',
    es: 'Geometría 3D',
    fr: 'Géométrie 3D',
    de: '3D-Geometrie'
  },
  'STEM 課題測驗': {
    en: 'STEM Quiz',
    ja: 'STEM クイズ',
    ko: 'STEM 퀴즈',
    es: 'Cuestionario STEM',
    fr: 'Quiz STEM',
    de: 'STEM-Quiz'
  },
  '● 完成': { en: '● Done', ja: '● 完了', ko: '● 완료', es: '● Listo', fr: '● Terminé', de: '● Fertig' },
  '▲ 提示': { en: '▲ Notice', ja: '▲ ヒント', ko: '▲ 안내', es: '▲ Aviso', fr: '▲ Info', de: '▲ Hinweis' },
  '元素構造器 · 原子序 Z = ': {
    en: 'Element Constructor · Atomic No. Z = ',
    ja: '元素ビルダー · 原子番号 Z = ',
    ko: '원소 생성기 · 원자 번호 Z = ',
    es: 'Constructor de elementos · N.º atómico Z = ',
    fr: 'Constructeur d’éléments · Numéro atomique Z = ',
    de: 'Elementkonstruktor · Ordnungszahl Z = '
  },
  '未知同位素 (Z = {z})': {
    en: 'Unknown Isotope (Z = {z})',
    ja: '未知の同位体 (Z = {z})',
    ko: '미지의 동위원소 (Z = {z})',
    es: 'Isótopo desconocido (Z = {z})',
    fr: 'Isotope inconnu (Z = {z})',
    de: 'Unbekanntes Isotop (Z = {z})'
  },
  '質量數 {mass}': {
    en: 'Mass {mass}',
    ja: '質量数 {mass}',
    ko: '질량수 {mass}',
    es: 'Masa {mass}',
    fr: 'Masse {mass}',
    de: 'Masse {mass}'
  },
  '電子組態：': {
    en: 'Electron Config: ',
    ja: '電子配置：',
    ko: '전자 배치: ',
    es: 'Configuración electrónica: ',
    fr: 'Config. électronique : ',
    de: 'Elektronenkonfig.: '
  },
  '● 電中性原子 (淨電荷 0)': {
    en: '● Neutral Atom (Charge 0)',
    ja: '● 中性原子 (電荷 0)',
    ko: '● 중성 원자 (전하 0)',
    es: '● Átomo neutro (Carga 0)',
    fr: '● Atome neutre (Charge 0)',
    de: '● Neutrales Atom (Ladung 0)'
  },
  '▲ 陽離子 (+{q})': {
    en: '▲ Cation (+{q})',
    ja: '▲ 陽イオン (+{q})',
    ko: '▲ 양이온 (+{q})',
    es: '▲ Catión (+{q})',
    fr: '▲ Cation (+{q})',
    de: '▲ Kation (+{q})'
  },
  '▼ 陰離子 ({q})': {
    en: '▼ Anion ({q})',
    ja: '▼ 陰イオン ({q})',
    ko: '▼ 음이온 ({q})',
    es: '▼ Anión ({q})',
    fr: '▼ Anion ({q})',
    de: '▼ Anion ({q})'
  },
  '次原子粒子參數': {
    en: 'Subatomic Particle Controls',
    ja: '素粒子パラメータ',
    ko: '아원자 입자 제어',
    es: 'Controles subatómicos',
    fr: 'Contrôles subatomiques',
    de: 'Subatomare Teilchen'
  },
  '質子 (Protons, +)': {
    en: 'Protons (+)',
    ja: '陽子 (Protons, +)',
    ko: '양성자 (Protons, +)',
    es: 'Protones (+)',
    fr: 'Protons (+)',
    de: 'Protonen (+)'
  },
  '中子 (Neutrons, 0)': {
    en: 'Neutrons (0)',
    ja: '中性子 (Neutrons, 0)',
    ko: '중성자 (Neutrons, 0)',
    es: 'Neutrones (0)',
    fr: 'Neutrons (0)',
    de: 'Neutronen (0)'
  },
  '電子 (Electrons, -)': {
    en: 'Electrons (-)',
    ja: '電子 (Electrons, -)',
    ko: '전자 (Electrons, -)',
    es: 'Electrones (-)',
    fr: 'Électrons (-)',
    de: 'Elektronen (-)'
  },
  '{count} 個': {
    en: '{count}',
    ja: '{count} 個',
    ko: '{count}개',
    es: '{count}',
    fr: '{count}',
    de: '{count}'
  },
  '快速選取常用元素：': {
    en: 'Quick Element Presets:',
    ja: 'よく使う元素をクイック選択：',
    ko: '자주 쓰는 원소 빠른 선택:',
    es: 'Elementos frecuentes:',
    fr: 'Éléments rapides :',
    de: 'Schnellauswahl Elemente:'
  },
  '無法收錄': {
    en: 'Unavailable',
    ja: '登録不可',
    ko: '저장 불가',
    es: 'No disponible',
    fr: 'Indisponible',
    de: 'Nicht verfügbar'
  },
  '收錄目前元素至合成台 ({symbol})': {
    en: 'Store Current Element ({symbol})',
    ja: '現在の元素を合成台へ登録 ({symbol})',
    ko: '현재 원소를 조합대에 저장 ({symbol})',
    es: 'Guardar elemento actual ({symbol})',
    fr: 'Stocker l’élément ({symbol})',
    de: 'Aktuelles Element speichern ({symbol})'
  },
  '化合物反應台 · 合成後直接匯入原版背包': {
    en: 'Compound Synthesizer · Sends Directly to Inventory',
    ja: '化合物リアクター · 合成してインベントリへ送信',
    ko: '화합물 반응대 · 합성 후 인벤토리로 바로 전송',
    es: 'Sintetizador de compuestos · Envía directo al inventario',
    fr: 'Synthétiseur de composés · Envoi direct vers l’inventaire',
    de: 'Verbindungssynthese · Direkt ins Inventar'
  },
  '目前元素庫存：': {
    en: 'Stored Elements: ',
    ja: '所持元素：',
    ko: '보유 원소: ',
    es: 'Elementos guardados: ',
    fr: 'Éléments stockés : ',
    de: 'Gespeicherte Elemente: '
  },
  '空': { en: 'Empty', ja: '空', ko: '비어 있음', es: 'Vacío', fr: 'Vide', de: 'Leer' },
  '需要元素：': {
    en: 'Requires: ',
    ja: '必要元素：',
    ko: '필요 원소: ',
    es: 'Requiere: ',
    fr: 'Requis : ',
    de: 'Benötigt: '
  },
  '原版產物：': {
    en: 'World Reward: ',
    ja: 'ワールド生成物：',
    ko: '월드 보상: ',
    es: 'Recompensa: ',
    fr: 'Produit : ',
    de: 'Weltertrag: '
  },
  '合成並傳送至原版背包': {
    en: 'Synthesize & Send to Inventory',
    ja: '合成してインベントリへ送る',
    ko: '합성하고 인벤토리로 보내기',
    es: 'Sintetizar y enviar al inventario',
    fr: 'Synthétiser et envoyer à l’inventaire',
    de: 'Synthetisieren & ins Inventar senden'
  },
  '元素不足（點擊檢視缺口）': {
    en: 'Insufficient Elements (Tap for Details)',
    ja: '元素不足（タップして確認）',
    ko: '원소 부족 (눌러서 확인)',
    es: 'Elementos insuficientes',
    fr: 'Éléments insuffisants',
    de: 'Unzureichende Elemente'
  },
  '代理人建造路徑預覽 (俯視圖)': {
    en: 'Agent Build Path Preview (Top-Down)',
    ja: 'エージェント建築ルートプレビュー (上面図)',
    ko: '에이전트 건축 경로 미리보기 (평면도)',
    es: 'Vista previa de ruta del agente (Superior)',
    fr: 'Aperçu du parcours de l’agent (Vue de dessus)',
    de: 'Agenten-Baupfad-Vorschau (Draufsicht)'
  },
  '預計放置 {count} 個方塊 · 終點偏移 ({x}, {y}, {z})': {
    en: 'Will place {count} blocks · End offset ({x}, {y}, {z})',
    ja: '配置予定 {count} ブロック · 終点オフセット ({x}, {y}, {z})',
    ko: '설치 예정 {count}블록 · 끝점 오프셋 ({x}, {y}, {z})',
    es: 'Colocará {count} bloques · Desplazamiento final ({x}, {y}, {z})',
    fr: 'Placera {count} blocs · Arrivée ({x}, {y}, {z})',
    de: 'Platziert {count} Blöcke · Endversatz ({x}, {y}, {z})'
  },
  '在原版 3D 世界執行程式建造': {
    en: 'Run Code Build in 3D World',
    ja: '3Dワールドでプログラム建築を実行',
    ko: '3D 월드에서 코드 건축 실행',
    es: 'Ejecutar construcción en el mundo 3D',
    fr: 'Exécuter la construction dans le monde 3D',
    de: 'Code-Bau in 3D-Welt ausführen'
  },
  '指令積木序列': {
    en: 'Instruction Block Sequence',
    ja: 'コマンドブロックシーケンス',
    ko: '명령 블록 시퀀스',
    es: 'Secuencia de bloques de código',
    fr: 'Séquence de blocs de code',
    de: 'Befehlsblock-Sequenz'
  },
  '清空': { en: 'Clear', ja: 'クリア', ko: '비우기', es: 'Limpiar', fr: 'Vider', de: 'Leeren' },
  '範本：{name}': {
    en: 'Preset: {name}',
    ja: 'テンプレート：{name}',
    ko: '프리셋: {name}',
    es: 'Plantilla: {name}',
    fr: 'Modèle : {name}',
    de: 'Vorlage: {name}'
  },
  '選用方塊：': {
    en: 'Block Material: ',
    ja: '使用ブロック：',
    ko: '사용 블록: ',
    es: 'Material: ',
    fr: 'Matériau : ',
    de: 'Blockmaterial: '
  },
  '+ 前進 1 格': { en: '+ Forward 1', ja: '+ 前進 1', ko: '+ 전진 1칸', es: '+ Avanzar 1', fr: '+ Avancer 1', de: '+ Vor 1' },
  '+ 左轉 90°': { en: '+ Turn Left 90°', ja: '+ 左折 90°', ko: '+ 좌회전 90°', es: '+ Izquierda 90°', fr: '+ Gauche 90°', de: '+ Links 90°' },
  '+ 右轉 90°': { en: '+ Turn Right 90°', ja: '+ 右折 90°', ko: '+ 우회전 90°', es: '+ Derecha 90°', fr: '+ Droite 90°', de: '+ Rechts 90°' },
  '+ 上升 1 格': { en: '+ Up 1', ja: '+ 上昇 1', ko: '+ 상승 1칸', es: '+ Subir 1', fr: '+ Monter 1', de: '+ Hoch 1' },
  '+ 下降 1 格': { en: '+ Down 1', ja: '+ 下降 1', ko: '+ 하강 1칸', es: '+ Bajar 1', fr: '+ Descendre 1', de: '+ Runter 1' },
  '+ 放置方塊': { en: '+ Place Block', ja: '+ 配置', ko: '+ 블록 설치', es: '+ Colocar', fr: '+ Poser', de: '+ Setzen' },
  '尚未加入程式積木，請點擊上方按鈕或載入範例。': {
    en: 'No code blocks added yet. Tap buttons above or load a preset.',
    ja: 'まだコマンドがありません。上のボタンを押すかテンプレートを読み込んでください。',
    ko: '아직 추가된 코딩 블록이 없습니다. 위 버튼을 누르거나 프리셋을 불러오세요.',
    es: 'Aún no hay bloques. Pulsa los botones de arriba o carga una plantilla.',
    fr: 'Aucun bloc ajouté. Cliquez ci-dessus ou chargez un modèle.',
    de: 'Noch keine Befehle hinzugefügt. Oben wählen oder Vorlage laden.'
  },
  '前進 1 格': { en: 'Forward 1', ja: '前進 1マス', ko: '전진 1칸', es: 'Avanzar 1', fr: 'Avancer 1', de: '1 vorwärts' },
  '左轉 90°': { en: 'Turn Left 90°', ja: '左折 90°', ko: '좌회전 90°', es: 'Girar izquierda 90°', fr: 'Tourner à gauche 90°', de: '90° links' },
  '右轉 90°': { en: 'Turn Right 90°', ja: '右折 90°', ko: '우회전 90°', es: 'Girar derecha 90°', fr: 'Tourner à droite 90°', de: '90° rechts' },
  '上升 1 格': { en: 'Up 1', ja: '上昇 1マス', ko: '상승 1칸', es: 'Subir 1', fr: 'Monter 1', de: '1 hoch' },
  '下降 1 格': { en: 'Down 1', ja: '下降 1マス', ko: '하강 1칸', es: 'Bajar 1', fr: 'Descendre 1', de: '1 runter' },
  '放置：{label}': {
    en: 'Place: {label}',
    ja: '配置：{label}',
    ko: '설치: {label}',
    es: 'Colocar: {label}',
    fr: 'Poser : {label}',
    de: 'Setzen: {label}'
  },
  '刪除此指令': {
    en: 'Remove step',
    ja: 'この命令を削除',
    ko: '이 명령 삭제',
    es: 'Eliminar paso',
    fr: 'Supprimer cette étape',
    de: 'Schritt entfernen'
  },
  '立體幾何與原版世界座標儀表': {
    en: '3D Geometry & World Coordinate Telemetry',
    ja: '立体幾何とワールド座標ダッシュボード',
    ko: '입체 기하 및 월드 좌표 대시보드',
    es: 'Geometría 3D y coordenadas del mundo',
    fr: 'Géométrie 3D et coordonnées du monde',
    de: '3D-Geometrie & Weltkoordinaten'
  },
  '原版座標 (X, Y, Z)：({x}, {y}, {z}) · 群系：{biome}': {
    en: 'World Coords (X, Y, Z): ({x}, {y}, {z}) · Biome: {biome}',
    ja: 'ワールド座標 (X, Y, Z)：({x}, {y}, {z}) · バイオーム：{biome}',
    ko: '월드 좌표 (X, Y, Z): ({x}, {y}, {z}) · 바이옴: {biome}',
    es: 'Coordenadas (X, Y, Z): ({x}, {y}, {z}) · Bioma: {biome}',
    fr: 'Coords (X, Y, Z) : ({x}, {y}, {z}) · Biome : {biome}',
    de: 'Koordinaten (X, Y, Z): ({x}, {y}, {z}) · Biom: {biome}'
  },
  '體積 (W×D×H)': { en: 'Volume (W×D×H)', ja: '体積 (W×D×H)', ko: '부피 (W×D×H)', es: 'Volumen (A×P×H)', fr: 'Volume (L×P×H)', de: 'Volumen (B×T×H)' },
  '表面積': { en: 'Surface Area', ja: '表面積', ko: '겉넓이', es: 'Área superficial', fr: 'Aire totale', de: 'Oberfläche' },
  '所需方塊數': { en: 'Blocks Needed', ja: '必要ブロック数', ko: '필요 블록 수', es: 'Bloques necesarios', fr: 'Blocs requis', de: 'Benötigte Blöcke' },
  '{count} 塊': { en: '{count}', ja: '{count} 個', ko: '{count}개', es: '{count}', fr: '{count}', de: '{count}' },
  '幾何尺寸參數': { en: 'Geometry Dimensions', ja: '幾何サイズ設定', ko: '기하 치수 설정', es: 'Dimensiones geométricas', fr: 'Dimensions géométriques', de: 'Geometriemaße' },
  '寬度 W (X 軸)': { en: 'Width W (X-axis)', ja: '幅 W (X軸)', ko: '너비 W (X축)', es: 'Ancho W (Eje X)', fr: 'Largeur W (Axe X)', de: 'Breite W (X-Achse)' },
  '深度 D (Z 軸)': { en: 'Depth D (Z-axis)', ja: '奥行 D (Z軸)', ko: '깊이 D (Z축)', es: 'Profundidad D (Eje Z)', fr: 'Profondeur D (Axe Z)', de: 'Tiefe D (Z-Achse)' },
  '高度 H (Y 軸)': { en: 'Height H (Y-axis)', ja: '高さ H (Y軸)', ko: '높이 H (Y축)', es: 'Altura H (Eje Y)', fr: 'Hauteur H (Axe Y)', de: 'Höhe H (Y-Achse)' },
  '{count} 格': { en: '{count}', ja: '{count} マス', ko: '{count}칸', es: '{count}', fr: '{count}', de: '{count}' },
  '空心外殼結構': { en: 'Hollow Shell', ja: '中空フレーム構造', ko: '속빈 껍질 구조', es: 'Estructura hueca', fr: 'Structure creuse', de: 'Hohle Hülle' },
  '實心填滿結構': { en: 'Solid Filled', ja: '中実充填構造', ko: '속찬 구조', es: 'Estructura sólida', fr: 'Structure pleine', de: 'Massiv gefüllt' },
  '在原版世界生成此幾何立體 ({count} 塊)': {
    en: 'Generate Shape in 3D World ({count} blocks)',
    ja: 'ワールドにこの立体を生成 ({count} 個)',
    ko: '3D 월드에 이 입체 생성 ({count}블록)',
    es: 'Generar figura en el mundo ({count} bloques)',
    fr: 'Générer cette forme dans le monde ({count} blocs)',
    de: 'Form in 3D-Welt erzeugen ({count} Blöcke)'
  },
  '教育版黑板與白板工作室 (Blackboard & Whiteboard)': {
    en: 'Education Blackboard & Whiteboard Studio',
    ja: '教育版 黒板＆ホワイトボードスタジオ',
    ko: '교육용 칠판 & 화이트보드 스튜디오',
    es: 'Estudio de Pizarras Educativas',
    fr: 'Studio Tableau Noir & Blanc Éducation',
    de: 'Kreidetafel- & Whiteboard-Studio'
  },
  '支援教育版經典黑白板系統：提供 1×1 小板、2×1 海報板、2×3 大型講台黑板與白板，放置後在 3D 世界右鍵點擊即可即時修改文字。': {
    en: 'Supports 1×1 slates, 2×1 posters, and 2×3 boards in black or white. Right-click any placed board in 3D to edit anytime.',
    ja: '1×1 スレート、2×1 ポスター、2×3 大型ボード（黒・白）に対応。3Dワールドで配置後に右クリックでいつでも文字を編集できます。',
    ko: '1×1 소형판, 2×1 포스터, 2×3 대형 칠판/화이트보드를 지원합니다. 3D 월드에 설치 후 우클릭으로 언제든 수정할 수 있습니다.',
    es: 'Admite pizarras 1×1, pósteres 2×1 y tableros 2×3 en negro o blanco. Haz clic derecho en 3D para editar.',
    fr: 'Prend en charge les ardoises 1×1, affiches 2×1 et grands tableaux 2×3. Clic droit en 3D pour modifier.',
    de: 'Unterstützt 1×1-Tafeln, 2×1-Poster und 2×3-Wandtafeln in Schwarz/Weiß. Per Rechtsklick in 3D bearbeitbar.'
  },
  '請在右側輸入要寫在黑板 / 白板上的內容': {
    en: 'Enter board text on the right',
    ja: '右側にボードに書く内容を入力してください',
    ko: '오른쪽에 보드에 적을 내용을 입력하세요',
    es: 'Escribe el texto de la pizarra a la derecha',
    fr: 'Saisissez le texte du tableau à droite',
    de: 'Gib rechts den Tafeltext ein'
  },
  '⬛⬜ 領取黑板 ×4 + 白板 ×4 到背包': {
    en: '⬛⬜ Claim Blackboard ×4 + Whiteboard ×4',
    ja: '⬛⬜ 黒板 ×4 + ホワイトボード ×4 を受け取る',
    ko: '⬛⬜ 칠판 ×4 + 화이트보드 ×4 인벤토리로 받기',
    es: '⬛⬜ Obtener Pizarra ×4 + Blanca ×4',
    fr: '⬛⬜ Recevoir Tableau noir ×4 + blanc ×4',
    de: '⬛⬜ Kreidetafel ×4 + Whiteboard ×4 erhalten'
  },
  '在原版世界前方直接放置此{boardType}': {
    en: 'Place This {boardType} Ahead in 3D World',
    ja: 'ワールドの前方にこの{boardType}を直接設置',
    ko: '3D 월드 앞쪽에 이 {boardType} 바로 설치',
    es: 'Colocar esta {boardType} delante en el mundo',
    fr: 'Placer ce {boardType} devant vous en 3D',
    de: 'Diese {boardType} direkt vor dir platzieren'
  },
  '選擇黑白板樣式': {
    en: 'Choose Board Style',
    ja: 'ボードのスタイルを選択',
    ko: '보드 스타일 선택',
    es: 'Elegir estilo de pizarra',
    fr: 'Style du tableau',
    de: 'Tafelstil wählen'
  },
  '選擇板面尺寸': {
    en: 'Choose Board Size',
    ja: 'ボードサイズを選択',
    ko: '보드 크기 선택',
    es: 'Elegir tamaño',
    fr: 'Choisir la taille',
    de: 'Tafelgröße wählen'
  },
  '1×1 小板': { en: '1×1 Slate', ja: '1×1 スレート', ko: '1×1 소형', es: '1×1 Pizarrita', fr: '1×1 Ardoise', de: '1×1 Klein' },
  '2×1 海報板': { en: '2×1 Poster', ja: '2×1 ポスター', ko: '2×1 포스터', es: '2×1 Póster', fr: '2×1 Affiche', de: '2×1 Poster' },
  '2×3 大板': { en: '2×3 Board', ja: '2×3 大ボード', ko: '2×3 대형', es: '2×3 Grande', fr: '2×3 Grand', de: '2×3 Groß' },
  '預寫板面文字': {
    en: 'Draft Board Text',
    ja: 'ボードの下書きテキスト',
    ko: '미리 작성할 텍스트',
    es: 'Borrador de texto',
    fr: 'Texte du tableau',
    de: 'Tafeltext entwerfen'
  },
  '提示：你也可以在生存工作台用木板 + 煤炭合成黑板，或木板 + 石英合成白板；放在地上後對著板面右鍵就能隨時編輯黑白樣式與文字！': {
    en: 'Tip: Craft Blackboards with Planks + Coal or Whiteboards with Planks + Quartz on a Crafting Table, then right-click in-world to edit anytime!',
    ja: 'ヒント：作業台で板材＋石炭で黒板、板材＋クォーツでホワイトボードをクラフトでき、設置後に右クリックでいつでも編集可能です！',
    ko: '팁: 작업대에서 판자+석탄으로 칠판, 판자+석영으로 화이트보드를 제작하고 설치 후 우클릭해 언제든 수정할 수 있습니다!',
    es: 'Consejo: Crea pizarras negras con tablones + carbón o blancas con tablones + cuarzo y haz clic derecho para editarlas.',
    fr: 'Astuce : Fabriquez un tableau noir (planches + charbon) ou blanc (planches + quartz), puis clic droit pour le modifier !',
    de: 'Tipp: Kreidetafeln aus Brettern + Kohle oder Whiteboards aus Brettern + Quarz fertigen und per Rechtsklick bearbeiten!'
  },
  '跨學科 STEM 挑戰 · 通關贈送教學方塊資源': {
    en: 'Cross-Subject STEM Challenge · Earn Bonus Building Blocks',
    ja: '教科横断 STEM チャレンジ · 全問正解で教材ブロックを獲得',
    ko: '융합 STEM 챌린지 · 통과 시 교육용 블록 증정',
    es: 'Desafío STEM · Gana bloques educativos al completar',
    fr: 'Défi STEM · Gagnez des blocs pédagogiques en récompense',
    de: 'STEM-Challenge · Baublöcke als Belohnung'
  },
  '跨學科 STEM 挑戰 · 通關送原版資源與點數': {
    en: 'Cross-Subject STEM Challenge · Earn Blocks & Study Points',
    ja: '教科横断 STEM チャレンジ · クリアでアイテム＆ポイント獲得',
    ko: '융합 STEM 챌린지 · 통과 시 아이템과 학습 포인트 지급',
    es: 'Desafío STEM · Gana recursos y puntos',
    fr: 'Défi STEM · Gagnez des blocs et des points',
    de: 'STEM-Challenge · Ressourcen & Punkte gewinnen'
  },
  '目前答對進度：': {
    en: 'Current Progress: ',
    ja: '現在の正解数：',
    ko: '현재 정답 수: ',
    es: 'Progreso actual: ',
    fr: 'Progression : ',
    de: 'Aktueller Stand: '
  },
  '已領取滿分學習獎勵': {
    en: 'Perfect Reward Claimed',
    ja: '満点報酬を受け取り済み',
    ko: '만점 보상 수령 완료',
    es: 'Recompensa reclamada',
    fr: 'Récompense réclamée',
    de: 'Belohnung abgeholt'
  },
  '領取 STEM 教學方塊獎勵': {
    en: 'Claim STEM Block Reward',
    ja: 'STEM 教材ブロック報酬を受取る',
    ko: 'STEM 교육 블록 보상 받기',
    es: 'Reclamar bloques STEM',
    fr: 'Réclamer blocs STEM',
    de: 'STEM-Blöcke abholen'
  },
  '領取原版滿分獎勵 (+50 點)': {
    en: 'Claim Perfect Reward (+50 Pts)',
    ja: '満点報酬を受取る (+50 Pt)',
    ko: '만점 보상 받기 (+50점)',
    es: 'Reclamar recompensa (+50 pts)',
    fr: 'Réclamer récompense (+50 pts)',
    de: 'Belohnung abholen (+50 Pkt.)'
  },
  '● 答對': { en: '● Correct', ja: '● 正解', ko: '● 정답', es: '● Correcto', fr: '● Correct', de: '● Richtig' },
  '▲ 再試一次': { en: '▲ Try Again', ja: '▲ もう一度', ko: '▲ 다시 시도', es: '▲ Intenta de nuevo', fr: '▲ Réessayer', de: '▲ Nochmal versuchen' },
  '教育版與原版共用世界存檔與背包物品，隨時可從「遊戲設定」切換版本。': {
    en: 'Education and Original share world saves and inventory; switch editions anytime in Game Settings.',
    ja: '教育版と通常版はワールドデータとインベントリを共有します。「ゲーム設定」からいつでも切り替えられます。',
    ko: '교육 에디션과 오리지널은 월드 저장 파일과 인벤토리를 공유하며 게임 설정에서 언제든 전환할 수 있습니다.',
    es: 'Educación y Original comparten mundos e inventario; cambia cuando quieras en Ajustes.',
    fr: 'Éducation et Original partagent mondes et inventaire ; changez à tout moment dans les paramètres.',
    de: 'Bildungs- und Originalmodus teilen Speicherstände & Inventar; jederzeit in den Spieleinstellungen umschaltbar.'
  },
  '返回原版畫面': {
    en: 'Return to World',
    ja: 'ワールド画面に戻る',
    ko: '월드 화면으로 돌아가기',
    es: 'Volver al juego',
    fr: 'Retour au jeu',
    de: 'Zurück zur Welt'
  }
};
