import { AppLanguage } from './types';

export interface LanguageOption {
  id: AppLanguage;
  nativeName: string;
  englishName: string;
  flag: string;
  code: string;
  region: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    id: 'zh-TW',
    nativeName: '繁體中文',
    englishName: 'Traditional Chinese',
    flag: '🇹🇼',
    code: 'ZH-TW',
    region: '台灣 / 香港'
  },
  {
    id: 'zh-CN',
    nativeName: '简体中文',
    englishName: 'Simplified Chinese',
    flag: '🇨🇳',
    code: 'ZH-CN',
    region: '中国大陆'
  },
  {
    id: 'en',
    nativeName: 'English',
    englishName: 'English (US / Global)',
    flag: '🇺🇸',
    code: 'EN',
    region: 'United States / Global'
  },
  {
    id: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    flag: '🇯🇵',
    code: 'JA',
    region: '日本'
  },
  {
    id: 'ko',
    nativeName: '한국어',
    englishName: 'Korean',
    flag: '🇰🇷',
    code: 'KO',
    region: '대한민국'
  },
  {
    id: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    flag: '🇪🇸',
    code: 'ES',
    region: 'España / Latinoamérica'
  },
  {
    id: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    flag: '🇫🇷',
    code: 'FR',
    region: 'France / International'
  },
  {
    id: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    flag: '🇩🇪',
    code: 'DE',
    region: 'Deutschland / Österreich'
  }
];

export interface AppTranslations {
  common: {
    on: string;
    off: string;
    open: string;
    back: string;
    done: string;
    selected: string;
  };
  pwa: {
    installed: string;
    installOneClick: string;
    mobileApk: string;
    titleAttr: string;
    offlineBadge: string;
  };
  mainMenu: {
    topTitleOriginal: string;
    topTitleEdu: string;
    eduBadge: string;
    guestMode: string;
    ageSuffix: string;
    guestLockedSuffix: string;
    mailboxBtn: string;
    youtubeBtnPrefix: string;
    youtubeTitle: string;
    logoTitle: string;
    subtitleOriginal: string;
    subtitleEdu: string;
    playBtn: string;
    playBtnEdu: string;
    eduLabBtn: string;
    marketBtn: string;
    marketBtnLocked: string;
    marketLockedToast: string;
    skinsBtn: string;
    settingsBtn: string;
    creditsBtn: string;
    bottomOriginal: string;
    bottomEdu: string;
    splashTexts: string[];
    eduSplashTexts: string[];
    defaultLinkedWorldMainMenu: string;
    defaultLinkedWorldInGame: string;
  };
  settings: {
    title: string;
    titleEdu: string;
    closeAria: string;
    navAria: string;
    saveAndQuit: string;
    tabs: {
      touch: string;
      controls: string;
      game: string;
      profile: string;
      video: string;
      audio: string;
      language: string;
      developer: string;
    };
    touch: {
      heading: string;
      subheading: string;
      schemes: {
        dpad: { title: string; subtitle: string };
        joystick_aim: { title: string; subtitle: string };
        joystick_tap: { title: string; subtitle: string };
      };
      touchModeLabel: string;
      touchModeDescOn: string;
      touchModeDescOff: string;
      buttonSize: string;
      autoJump: string;
      autoJumpDesc: string;
      swapJumpSneak: string;
      swapJumpSneakDesc: string;
      splitControls: string;
      splitControlsDesc: string;
    };
    controls: {
      heading: string;
      currentMode: string;
      modeTouch: string;
      modeDesktop: string;
      mouseSensitivity: string;
      viewHelp: string;
    };
    game: {
      heading: string;
      worldActions: string;
      defaultGameMode: string;
      creative: string;
      survival: string;
      savedWorld: string;
      saveWorld: string;
      quitWorld: string;
      difficulty: string;
      difficulties: {
        peaceful: string;
        easy: string;
        normal: string;
      };
      showCoords: string;
      showCoordsDesc: string;
      autoJump: string;
      autoJumpDesc: string;
      tutorialManual: string;
      eduActive: string;
      eduSwitch: string;
      linkedWorldPrefix: string;
      scopeAdmin: string;
      scopeEduOnly: string;
      scopeGuestEdu: string;
      scopeGuestAdult: string;
      scopeAdult: string;
      adminChannel: string;
      verifiedEduAccount: string;
      requireEduDomain: string;
      verifying: string;
      switchEduAccount: string;
      signInEduAccount: string;
      originalActive: string;
      switchToOriginal: string;
      unlockOriginalWithAccount: string;
      eduModeActive: string;
      switchToEdu: string;
      switchToEduVerify: string;
      openEduLab: string;
    };
    profile: {
      heading: string;
      skinPrefix: string;
      changeSkin: string;
      achievements: string;
      view: string;
      accountCenterPrefix: string;
      loggedInFallback: string;
      eduSignInCenter: string;
      googleSignInCenter: string;
      manage: string;
      signIn: string;
      friendsSystem: string;
      cloudDrive: string;
      mailbox: string;
      installAppTitle: string;
      installAppDesc: string;
      publicUrlTitle: string;
      copiedPublicUrl: string;
      copyPublicUrl: string;
      openPublicUrl: string;
      marketLocked: string;
      loginUnlock: string;
      market: string;
      go: string;
    };
    video: {
      heading: string;
      cameraPerspective: string;
      viewModes: {
        first_person: string;
        third_person_back: string;
        third_person_front: string;
      };
      fov: string;
      fovStandard: string;
      renderDistance: string;
      chunkUnit: string;
      renderOptions: {
        d2: string;
        d3: string;
        d4: string;
        d5: string;
        d6: string;
      };
      viewBobbing: string;
      viewBobbingDesc: string;
      clouds: string;
      cloudsDesc: string;
      shadows: string;
      handLight: string;
    };
    audio: {
      heading: string;
      masterVolume: string;
      mute: string;
      bgm: string;
      bgmVolume: string;
      studioIntro: string;
      studioIntroDesc: string;
      introAudio: string;
      introAudioDesc: string;
      introColor: string;
      customColor: string;
      previewIntro: string;
    };
    language: {
      heading: string;
      subheading: string;
      currentLabel: string;
      activeBadge: string;
      liveSyncTip: string;
    };
    developer: {
      heading: string;
      showFps: string;
      showFpsDesc: string;
      fpsStatusTitle: string;
      fpsOn: string;
      fpsOff: string;
      fpsLegendPrefix: string;
      fpsGood: string;
      fpsMid: string;
      fpsHighLoad: string;
    };
  };
  sleep: {
    phaseFallingAsleep: string;
    phaseDreaming: string;
    phaseDawnComing: string;
    phaseWakingUp: string;
    spawnSetHint: string;
    leaveBedBtn: string;
  };
  credits: {
    headerTitle: string;
    subtitleBadge: string;
    poemTitle: string;
    specialThanksTitle: string;
    specialThanksBody: string;
    resume: string;
    pause: string;
    restart: string;
    muted: string;
    close: string;
    footerHint: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, AppTranslations> = {
  'zh-TW': {
    common: {
      on: '開',
      off: '關',
      open: '開啟',
      back: '返回',
      done: '完成',
      selected: '已選'
    },
    pwa: {
      installed: '已安裝為獨立軟體',
      installOneClick: '一鍵安裝 App',
      mobileApk: '手機 App / APK',
      titleAttr: '安裝為手機 App / 打包成 Android APK（支援離線全螢幕遊玩）',
      offlineBadge: '離線模式・可使用本機快取遊玩單人世界'
    },
    mainMenu: {
      topTitleOriginal: '盜版Rickie -2015 (體素 3D 版)',
      topTitleEdu: '盜版Rickie -2015 教育版 (Education Edition)',
      eduBadge: '教育版',
      guestMode: '訪客模式',
      ageSuffix: '歲',
      guestLockedSuffix: '市集／多人已鎖定',
      mailboxBtn: '📬 信箱・意見箱',
      youtubeBtnPrefix: '官方頻道',
      youtubeTitle: '前往 Rickie-2015 官方 YouTube 頻道',
      logoTitle: '盜版Rickie -2015',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 EDUCATION EDITION · 教育版',
      playBtn: '開始遊戲',
      playBtnEdu: '開始遊戲 (教育版)',
      eduLabBtn: '🎓 教育版實驗室與黑板/白板',
      marketBtn: '🛒 方塊市集',
      marketBtnLocked: '方塊市集（訪客模式已鎖定）',
      marketLockedToast: '🔒 訪客模式已鎖定方塊市集！請登入帳號解鎖。',
      skinsBtn: '人物造型',
      settingsBtn: '遊戲設定',
      creditsBtn: '📜 製作名單',
      bottomOriginal: '盜版Rickie -2015 Web Edition',
      bottomEdu: '盜版Rickie -2015 教育版 (已連結原版世界)',
      splashTexts: [
        '正宗 盜版Rickie -2015 經典方塊風格！',
        '支援 Firebase Google 帳號登入與雲端世界存檔！',
        '全新信箱與意見箱上線：直達作者信箱！',
        '全面適配 iPad 與各類平板觸控操作！',
        '全新生物與生怪蛋系統上線：蜘蛛、終界使者、鐵魔像！',
        '沙漠、雪地、沼澤多樣生態群系上線！',
        '方塊市集限時登場：造型、世界與會員特權！',
        '2015 經典懷舊回歸 • 100% WebGL 3D 冒險！'
      ],
      eduSplashTexts: [
        '盜版Rickie 教育版：支援教育部 @mail.edu.tw 帳號！',
        '全新「黑板 & 白板」上線：像真實黑板一樣自由書寫！',
        '化學元素、方塊程式、立體幾何與原版世界同步！',
        '教育版完美連結原版世界存檔與背包物品！'
      ],
      defaultLinkedWorldMainMenu: '原版主選單（隨時可進入世界）',
      defaultLinkedWorldInGame: '盜版Rickie -2015 原版世界'
    },
    settings: {
      title: '設定',
      titleEdu: '設定 · 教育版',
      closeAria: '關閉設定',
      navAria: '設定分類',
      saveAndQuit: '儲存並退出',
      tabs: {
        touch: '觸控按鍵',
        controls: '鍵盤滑鼠',
        game: '遊戲設定',
        profile: '個人與世界',
        video: '視訊畫面',
        audio: '音訊與開場',
        language: '語言',
        developer: '開發者設定'
      },
      touch: {
        heading: '觸控與移動按鈕設定',
        subheading: '選擇進入世界時的移動控制樣式，設定後立即生效',
        schemes: {
          dpad: { title: '十字方向鍵', subtitle: '左側經典十字方向鍵、點擊畫面互動／長按挖掘' },
          joystick_aim: { title: '搖桿與準心按鈕', subtitle: '左側虛擬搖桿、右側專用攻擊／放置／跳躍按鈕' },
          joystick_tap: { title: '搖桿與點擊互動', subtitle: '左側虛擬搖桿、右側跳躍／潛行、點擊畫面互動' }
        },
        touchModeLabel: '觸控按鈕顯示 (平板 / 手機觸控模式)',
        touchModeDescOn: '目前為觸控模式：進入世界顯示螢幕移動按鈕',
        touchModeDescOff: '目前為電腦鍵鼠模式：點擊開啟可於螢幕顯示移動按鈕',
        buttonSize: '移動與動作按鈕大小',
        autoJump: '自動跳躍 (Auto-Jump)',
        autoJumpDesc: '移動遇到 1 格高方塊時自動跳上去',
        swapJumpSneak: '交換跳躍與潛行按鈕位置',
        swapJumpSneakDesc: '對調右側「跳躍」與「潛行」的左右位置',
        splitControls: '分割控制 (準心互動)',
        splitControlsDesc: '使用中心準心瞄準方塊並顯示專用攻擊／放置按鈕'
      },
      controls: {
        heading: '鍵盤與滑鼠控制',
        currentMode: '目前操作方式',
        modeTouch: '平板 / 手機觸控',
        modeDesktop: '電腦鍵盤與滑鼠',
        mouseSensitivity: '滑鼠與視角靈敏度',
        viewHelp: '檢視鍵盤／合成／操作說明'
      },
      game: {
        heading: '遊戲設定',
        worldActions: '世界操作與模式',
        defaultGameMode: '預設遊戲模式',
        creative: '創造',
        survival: '生存',
        savedWorld: '已儲存世界',
        saveWorld: '儲存世界',
        quitWorld: '儲存並退出世界',
        difficulty: '遊戲難度',
        difficulties: {
          peaceful: '和平 (無怪物)',
          easy: '簡單 (傷害低)',
          normal: '一般 (經典)'
        },
        showCoords: '顯示座標 (F3)',
        showCoordsDesc: '在畫面上顯示目前玩家位置的 X / Y / Z 座標',
        autoJump: '自動跳躍',
        autoJumpDesc: '移動靠近單格方塊台階時自動向上跳躍',
        tutorialManual: '新手教學手冊',
        eduActive: '教育版模式啟用中',
        eduSwitch: '教育版切換通道',
        linkedWorldPrefix: '已連結世界：',
        scopeAdmin: '管理員 ({email}) 例外特權：可自由切換原版與教育版。',
        scopeEduOnly: '教育部帳號已自動鎖定「教育版」；一般 Google 帳號可切換回原版。',
        scopeGuestEdu: '訪客年齡驗證為未滿 18 歲，已分配至「教育版」（訪客模式鎖定市集與多人）；登入成人 Google 帳號可解鎖原版。',
        scopeGuestAdult: '訪客已驗證滿 18 歲使用「原版」（訪客模式已鎖定市集與多人連線）；登入帳號可全面解鎖。',
        scopeAdult: '成人帳號使用原版；切換教育版將播放動畫並驗證教育部帳號。',
        adminChannel: '管理員通道：',
        verifiedEduAccount: '已驗證教育部帳號：',
        requireEduDomain: '需使用教育部 @mail.edu.tw / @go.edu.tw / *.edu.tw 登入解鎖',
        verifying: '驗證中...',
        switchEduAccount: '切換教育部帳號',
        signInEduAccount: '使用教育部帳號登入',
        originalActive: '● 原版模式 (使用中)',
        switchToOriginal: '切換回原版模式',
        unlockOriginalWithAccount: '改登一般帳號解鎖原版',
        eduModeActive: '● 教育版模式 (使用中)',
        switchToEdu: '切換至教育版',
        switchToEduVerify: '切換至教育版 (驗證帳號)',
        openEduLab: '開啟教育版實驗室與黑板 / 白板'
      },
      profile: {
        heading: '個人外觀與帳號檔案',
        skinPrefix: '人物外觀造型：',
        changeSkin: '更換外觀',
        achievements: '成就進度',
        view: '查看',
        accountCenterPrefix: '帳號與安全中心',
        loggedInFallback: '已登入',
        eduSignInCenter: '教育部帳號登入 / 安全中心',
        googleSignInCenter: 'Google 登入 / 雲端存檔與安全中心',
        manage: '管理',
        signIn: '登入',
        friendsSystem: '好友系統與世界邀請',
        cloudDrive: '世界存檔與雲端備份',
        mailbox: '信箱・意見箱',
        installAppTitle: '安裝成獨立桌面 / 手機軟體',
        installAppDesc: '支持離線單人模式與獨立視窗啟動',
        publicUrlTitle: '公開網頁連結（可供外部網址檢查與分享）',
        copiedPublicUrl: '已複製公開網址',
        copyPublicUrl: '複製公開網址',
        openPublicUrl: '在獨立視窗開啟公開網頁',
        marketLocked: '方塊市集（訪客模式已鎖定）',
        loginUnlock: '登入解鎖',
        market: '方塊市集',
        go: '前往'
      },
      video: {
        heading: '視訊與畫面設定',
        cameraPerspective: '攝影機視角',
        viewModes: {
          first_person: '第一人稱',
          third_person_back: '第三人稱背面',
          third_person_front: '第三人稱正面'
        },
        fov: '視野廣度 (FOV)',
        fovStandard: '標準 (75°)',
        renderDistance: '能見度渲染距離',
        chunkUnit: '區塊',
        renderOptions: {
          d2: '2 區塊 (流暢)',
          d3: '3 區塊 (標準)',
          d4: '4 區塊 (遠景)',
          d5: '5 區塊 (超遠)',
          d6: '6 區塊 (極遠)'
        },
        viewBobbing: '畫面搖晃 (View Bobbing)',
        viewBobbingDesc: '行走時模擬第一人稱步態起伏',
        clouds: '天空與 3D 雲層',
        cloudsDesc: '關閉可提升低階平板或手機幀率',
        shadows: '即時光影陰影',
        handLight: '手持火把動態光源'
      },
      audio: {
        heading: '音訊與進遊戲開場設定',
        masterVolume: '主音量',
        mute: '靜音',
        bgm: '背景音樂 (BGM)',
        bgmVolume: '背景音樂音量',
        studioIntro: '進遊戲開場動畫 (預設開啟)',
        studioIntroDesc: '啟動遊戲時播放 Rickie-2015 拼字開場動畫，想關閉可在此切換',
        introAudio: '進遊戲開場動畫音效 (預設開啟)',
        introAudioDesc: '啟動遊戲時播放地下城風格拼字與標誌音效，想關閉可在此切換',
        introColor: '開場動畫背景顏色',
        customColor: '自訂',
        previewIntro: '預覽動畫'
      },
      language: {
        heading: '語言設定 (Language)',
        subheading: '點選任何國家／地區語言後，設定頁面與遊戲主畫面文字將立即同步切換',
        currentLabel: '目前使用語言',
        activeBadge: '使用中',
        liveSyncTip: '已即時同步更新主畫面與設定介面語言'
      },
      developer: {
        heading: '開發者設定 (Developer Settings)',
        showFps: '顯示即時幀率 (FPS)',
        showFpsDesc: '在畫面右上方即時顯示目前每秒渲染幀數 (FPS)',
        fpsStatusTitle: '右上方幀率顯示狀態',
        fpsOn: '已開啟顯示',
        fpsOff: '已關閉',
        fpsLegendPrefix: '開啟後會在畫面右上方顯示即時 FPS：',
        fpsGood: '≥ 50 流暢',
        fpsMid: '30–49 一般',
        fpsHighLoad: '< 30 負載偏高'
      }
    },
    sleep: {
      phaseFallingAsleep: '正在閉上雙眼進入夢鄉…',
      phaseDreaming: '夜色星空流轉，安穩沉睡中…',
      phaseDawnComing: '黎明曙光將至，即將迎來天亮…',
      phaseWakingUp: '早安！精神飽滿地醒來了',
      spawnSetHint: '已設定床鋪重生點 · 睡滿 10 秒將迎來晴朗清晨',
      leaveBedBtn: '離開床鋪'
    },
    credits: {
      headerTitle: '《盜版Rickie -2015》製作名單 · CREDITS',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: '星辰與方塊的詩篇 · THE ENDLESS JOURNEY',
      specialThanksTitle: '特別鳴謝 · SPECIAL THANKS',
      specialThanksBody: '感謝每一位進入《盜版Rickie -2015》打造家園、探索遠古遺跡與古剎神社、地底天界神殿並與好友同樂的玩家！',
      resume: '繼續',
      pause: '暫停',
      restart: '回到開頭',
      muted: '已靜音',
      close: '關閉名單',
      footerHint: '按住畫面或 [空白鍵] 加速捲動 · 滾輪可自由上下瀏覽 · [ESC] 關閉'
    }
  },
  'zh-CN': {
    common: {
      on: '开',
      off: '关',
      open: '打开',
      back: '返回',
      done: '完成',
      selected: '已选'
    },
    pwa: {
      installed: '已安装为独立应用',
      installOneClick: '一键安装 App',
      mobileApk: '手机 App / APK',
      titleAttr: '安装为手机 App / 打包 Android APK（支持离线全屏游玩）',
      offlineBadge: '离线模式・可使用本地缓存游玩单人世界'
    },
    mainMenu: {
      topTitleOriginal: '盗版Rickie -2015 (体素 3D 版)',
      topTitleEdu: '盗版Rickie -2015 教育版 (Education Edition)',
      eduBadge: '教育版',
      guestMode: '访客模式',
      ageSuffix: '岁',
      guestLockedSuffix: '市集／多人已锁定',
      mailboxBtn: '📬 信箱・意见箱',
      youtubeBtnPrefix: '官方频道',
      youtubeTitle: '前往 Rickie-2015 官方 YouTube 频道',
      logoTitle: '盗版Rickie -2015',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 EDUCATION EDITION · 教育版',
      playBtn: '开始游戏',
      playBtnEdu: '开始游戏 (教育版)',
      eduLabBtn: '🎓 教育版实验室与黑板/白板',
      marketBtn: '🛒 方块市集',
      marketBtnLocked: '方块市集（访客模式已锁定）',
      marketLockedToast: '🔒 访客模式已锁定方块市集！请登录账号解锁。',
      skinsBtn: '人物造型',
      settingsBtn: '游戏设置',
      creditsBtn: '📜 制作名单',
      bottomOriginal: '盗版Rickie -2015 Web Edition',
      bottomEdu: '盗版Rickie -2015 教育版 (已连接原版世界)',
      splashTexts: [
        '正宗 盗版Rickie -2015 经典方块风格！',
        '支持 Firebase Google 账号登录与云端世界存档！',
        '全新信箱与意见箱上线：直达作者信箱！',
        '全面适配 iPad 与各类平板触控操作！',
        '全新生物与刷怪蛋系统上线：蜘蛛、末影人、铁傀儡！',
        '沙漠、雪地、沼泽多样生态群系上线！',
        '方块市集限时登场：造型、世界与会员特权！',
        '2015 经典怀旧回归 • 100% WebGL 3D 冒险！'
      ],
      eduSplashTexts: [
        '盗版Rickie 教育版：支持教育机构 @mail.edu.tw 账号！',
        '全新「黑板 & 白板」上线：像真实黑板一样自由书写！',
        '化学元素、方块编程、立体几何与原版世界同步！',
        '教育版完美连接原版世界存档与背包物品！'
      ],
      defaultLinkedWorldMainMenu: '原版主菜单（随时可进入世界）',
      defaultLinkedWorldInGame: '盗版Rickie -2015 原版世界'
    },
    settings: {
      title: '设置',
      titleEdu: '设置 · 教育版',
      closeAria: '关闭设置',
      navAria: '设置分类',
      saveAndQuit: '保存并退出',
      tabs: {
        touch: '触控按键',
        controls: '键盘鼠标',
        game: '游戏设置',
        profile: '个人与世界',
        video: '视频画面',
        audio: '音频与开场',
        language: '语言',
        developer: '开发者设置'
      },
      touch: {
        heading: '触控与移动按键设置',
        subheading: '选择进入世界时的移动控制样式，设置后立即生效',
        schemes: {
          dpad: { title: '十字方向键', subtitle: '左侧经典十字方向键、点击屏幕互动／长按挖掘' },
          joystick_aim: { title: '摇杆与准心按钮', subtitle: '左侧虚拟摇杆、右侧专用攻击／放置／跳跃按钮' },
          joystick_tap: { title: '摇杆与点击互动', subtitle: '左侧虚拟摇杆、右侧跳跃／潜行、点击屏幕互动' }
        },
        touchModeLabel: '触控按钮显示 (平板 / 手机触控模式)',
        touchModeDescOn: '当前为触控模式：进入世界显示屏幕移动按钮',
        touchModeDescOff: '当前为电脑键鼠模式：点击开启可在屏幕显示移动按钮',
        buttonSize: '移动与动作按钮大小',
        autoJump: '自动跳跃 (Auto-Jump)',
        autoJumpDesc: '移动遇到 1 格高方块时自动跳上去',
        swapJumpSneak: '交换跳跃与潜行按钮位置',
        swapJumpSneakDesc: '对调右侧「跳跃」与「潜行」的左右位置',
        splitControls: '分割控制 (准心互动)',
        splitControlsDesc: '使用中心准心瞄准方块并显示专用攻击／放置按钮'
      },
      controls: {
        heading: '键盘与鼠标控制',
        currentMode: '当前操作方式',
        modeTouch: '平板 / 手机触控',
        modeDesktop: '电脑键盘与鼠标',
        mouseSensitivity: '鼠标与视角灵敏度',
        viewHelp: '查看键盘／合成／操作说明'
      },
      game: {
        heading: '游戏设置',
        worldActions: '世界操作与模式',
        defaultGameMode: '默认游戏模式',
        creative: '创造',
        survival: '生存',
        savedWorld: '已保存世界',
        saveWorld: '保存世界',
        quitWorld: '保存并退出世界',
        difficulty: '游戏难度',
        difficulties: {
          peaceful: '和平 (无怪物)',
          easy: '简单 (伤害低)',
          normal: '普通 (经典)'
        },
        showCoords: '显示坐标 (F3)',
        showCoordsDesc: '在屏幕上显示当前玩家位置的 X / Y / Z 坐标',
        autoJump: '自动跳跃',
        autoJumpDesc: '移动靠近单格方块台阶时自动向上跳跃',
        tutorialManual: '新手教学手册',
        eduActive: '教育版模式启用中',
        eduSwitch: '教育版切换通道',
        linkedWorldPrefix: '已连接世界：',
        scopeAdmin: '管理员 ({email}) 例外特权：可自由切换原版与教育版。',
        scopeEduOnly: '教育账号已自动锁定「教育版」；普通 Google 账号可切换回原版。',
        scopeGuestEdu: '访客年龄验证为未满 18 岁，已分配至「教育版」（访客模式锁定市集与多人）；登录成人 Google 账号可解锁原版。',
        scopeGuestAdult: '访客已验证满 18 岁使用「原版」（访客模式已锁定市集与多人联机）；登录账号可全面解锁。',
        scopeAdult: '成人账号使用原版；切换教育版将播放动画并验证教育账号。',
        adminChannel: '管理员通道：',
        verifiedEduAccount: '已验证教育账号：',
        requireEduDomain: '需使用教育域名 @mail.edu.tw / @go.edu.tw / *.edu.tw 登录解锁',
        verifying: '验证中...',
        switchEduAccount: '切换教育账号',
        signInEduAccount: '使用教育账号登录',
        originalActive: '● 原版模式 (使用中)',
        switchToOriginal: '切换回原版模式',
        unlockOriginalWithAccount: '改登普通账号解锁原版',
        eduModeActive: '● 教育版模式 (使用中)',
        switchToEdu: '切换至教育版',
        switchToEduVerify: '切换至教育版 (验证账号)',
        openEduLab: '打开教育版实验室与黑板 / 白板'
      },
      profile: {
        heading: '个人外观与账号档案',
        skinPrefix: '人物外观造型：',
        changeSkin: '更换外观',
        achievements: '成就进度',
        view: '查看',
        accountCenterPrefix: '账号与安全中心',
        loggedInFallback: '已登录',
        eduSignInCenter: '教育账号登录 / 安全中心',
        googleSignInCenter: 'Google 登录 / 云端存档与安全中心',
        manage: '管理',
        signIn: '登录',
        friendsSystem: '好友系统与世界邀请',
        cloudDrive: '世界存档与云端备份',
        mailbox: '信箱・意见箱',
        installAppTitle: '安装为独立桌面 / 手机应用',
        installAppDesc: '支持离线单人模式与独立窗口启动',
        publicUrlTitle: '公开网页链接（可供外部网址检查与分享）',
        copiedPublicUrl: '已复制公开网址',
        copyPublicUrl: '复制公开网址',
        openPublicUrl: '在独立窗口打开公开网页',
        marketLocked: '方块市集（访客模式已锁定）',
        loginUnlock: '登录解锁',
        market: '方块市集',
        go: '前往'
      },
      video: {
        heading: '视频与画面设置',
        cameraPerspective: '摄像机视角',
        viewModes: {
          first_person: '第一人称',
          third_person_back: '第三人称背面',
          third_person_front: '第三人称正面'
        },
        fov: '视野广度 (FOV)',
        fovStandard: '标准 (75°)',
        renderDistance: '能见度渲染距离',
        chunkUnit: '区块',
        renderOptions: {
          d2: '2 区块 (流畅)',
          d3: '3 区块 (标准)',
          d4: '4 区块 (远景)',
          d5: '5 区块 (超远)',
          d6: '6 区块 (极远)'
        },
        viewBobbing: '视角摇晃 (View Bobbing)',
        viewBobbingDesc: '行走时模拟第一人称步态起伏',
        clouds: '天空与 3D 云层',
        cloudsDesc: '关闭可提升低端平板或手机帧率',
        shadows: '实时光影阴影',
        handLight: '手持火把动态光源'
      },
      audio: {
        heading: '音频与开场动画设置',
        masterVolume: '主音量',
        mute: '静音',
        bgm: '背景音乐 (BGM)',
        bgmVolume: '背景音乐音量',
        studioIntro: '进游戏开场动画 (默认开启)',
        studioIntroDesc: '启动游戏时播放 Rickie-2015 拼字开场动画，想关闭可在此切换',
        introAudio: '进游戏开场动画音效 (默认开启)',
        introAudioDesc: '启动游戏时播放地下城风格拼字与标志音效，想关闭可在此切换',
        introColor: '开场动画背景颜色',
        customColor: '自定义',
        previewIntro: '预览动画'
      },
      language: {
        heading: '语言设置 (Language)',
        subheading: '点击任意国家／地区语言后，设置页面与游戏主界面文字将立即同步切换',
        currentLabel: '当前使用语言',
        activeBadge: '使用中',
        liveSyncTip: '已实时同步更新主界面与设置界面语言'
      },
      developer: {
        heading: '开发者设置 (Developer Settings)',
        showFps: '显示实时帧率 (FPS)',
        showFpsDesc: '在画面右上方实时显示当前每秒渲染帧数 (FPS)',
        fpsStatusTitle: '右上方帧率显示状态',
        fpsOn: '已开启显示',
        fpsOff: '已关闭',
        fpsLegendPrefix: '开启后会在画面右上方显示实时 FPS：',
        fpsGood: '≥ 50 流畅',
        fpsMid: '30–49 一般',
        fpsHighLoad: '< 30 负载偏高'
      }
    },
    sleep: {
      phaseFallingAsleep: '正在闭上双眼进入梦乡…',
      phaseDreaming: '夜色星空流转，安稳沉睡中…',
      phaseDawnComing: '黎明曙光将至，即将迎来天亮…',
      phaseWakingUp: '早安！精神饱满地醒来了',
      spawnSetHint: '已设置床铺重生点 · 睡满 10 秒将迎来晴朗清晨',
      leaveBedBtn: '离开床铺'
    },
    credits: {
      headerTitle: '《盗版Rickie -2015》制作名单 · CREDITS',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: '星辰与方块的诗篇 · THE ENDLESS JOURNEY',
      specialThanksTitle: '特别鸣谢 · SPECIAL THANKS',
      specialThanksBody: '感谢每一位进入《盗版Rickie -2015》打造家园、探索远古遗迹与古刹神社、地底天界神殿并与好友同乐的玩家！',
      resume: '继续',
      pause: '暂停',
      restart: '回到开头',
      muted: '已静音',
      close: '关闭名单',
      footerHint: '按住屏幕或 [空格键] 加速滚动 · 滚轮可自由上下浏览 · [ESC] 关闭'
    }
  },
  en: {
    common: {
      on: 'ON',
      off: 'OFF',
      open: 'Open',
      back: 'Back',
      done: 'Done',
      selected: 'Selected'
    },
    pwa: {
      installed: 'Installed as App',
      installOneClick: 'Install App',
      mobileApk: 'Mobile App / APK',
      titleAttr: 'Install as Mobile App / Export Android APK (Offline Fullscreen)',
      offlineBadge: 'Offline Mode · Cached Singleplayer Worlds Available'
    },
    mainMenu: {
      topTitleOriginal: 'Bootleg Rickie -2015 (Voxel 3D)',
      topTitleEdu: 'Bootleg Rickie -2015 Education Edition',
      eduBadge: 'Education',
      guestMode: 'Guest Mode',
      ageSuffix: ' yrs',
      guestLockedSuffix: 'Market / Multiplayer Locked',
      mailboxBtn: '📬 Mailbox & Feedback',
      youtubeBtnPrefix: 'Official Channel',
      youtubeTitle: 'Visit Rickie-2015 Official YouTube Channel',
      logoTitle: 'Bootleg Rickie -2015',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 EDUCATION EDITION',
      playBtn: 'Play Game',
      playBtnEdu: 'Play Game (Education)',
      eduLabBtn: '🎓 Education Lab & Chalkboard',
      marketBtn: '🛒 Block Marketplace',
      marketBtnLocked: 'Marketplace (Locked in Guest Mode)',
      marketLockedToast: '🔒 Marketplace is locked in Guest Mode! Sign in to unlock.',
      skinsBtn: 'Skins',
      settingsBtn: 'Settings',
      creditsBtn: '📜 Credits',
      bottomOriginal: 'Bootleg Rickie -2015 Web Edition',
      bottomEdu: 'Bootleg Rickie -2015 Education Edition (World Linked)',
      splashTexts: [
        'Authentic Bootleg Rickie -2015 voxel craft vibes!',
        'Cloud world saves with Firebase Google Sign-In!',
        'New Mailbox & Feedback box: message the creator!',
        'Full touch controls tailored for iPad & tablets!',
        'Spiders, Endermen, Iron Golems & Spawn Eggs!',
        'Explore Deserts, Snowy Peaks & Swamps!',
        'Grand Villages, Markets & Underground Heaven Temples!',
        '2015 Retro Spirit • 100% WebGL 3D Sandbox!'
      ],
      eduSplashTexts: [
        'Bootleg Rickie Education Edition: supports .edu accounts!',
        'New Chalkboard & Whiteboard: draw freely in 3D!',
        'Chemistry, Block Coding & Geometry synced with worlds!',
        'Seamlessly linked with your Original Edition saves!'
      ],
      defaultLinkedWorldMainMenu: 'Original Main Menu (Ready to Play)',
      defaultLinkedWorldInGame: 'Bootleg Rickie -2015 World'
    },
    settings: {
      title: 'Settings',
      titleEdu: 'Settings · Education',
      closeAria: 'Close Settings',
      navAria: 'Settings Categories',
      saveAndQuit: 'Save & Quit',
      tabs: {
        touch: 'Touch',
        controls: 'Keyboard & Mouse',
        game: 'Game',
        profile: 'Profile & World',
        video: 'Video',
        audio: 'Audio & Intro',
        language: 'Language',
        developer: 'Developer'
      },
      touch: {
        heading: 'Touch & Movement Controls',
        subheading: 'Choose your on-screen movement layout. Changes apply immediately.',
        schemes: {
          dpad: { title: 'D-Pad', subtitle: 'Classic left directional pad; tap to interact / hold to mine' },
          joystick_aim: { title: 'Joystick & Crosshair', subtitle: 'Left virtual joystick with dedicated Attack / Place / Jump buttons' },
          joystick_tap: { title: 'Joystick & Tap', subtitle: 'Left virtual joystick, Jump / Sneak on right, tap anywhere to interact' }
        },
        touchModeLabel: 'Touch Controls Overlay (Tablet / Phone Mode)',
        touchModeDescOn: 'Touch mode active: on-screen controls visible in-world',
        touchModeDescOff: 'Desktop keyboard & mouse mode: toggle on to show touch buttons',
        buttonSize: 'Touch Button Scale',
        autoJump: 'Auto-Jump',
        autoJumpDesc: 'Automatically jump up 1-block ledges when walking forward',
        swapJumpSneak: 'Swap Jump and Sneak',
        swapJumpSneakDesc: 'Swap the left/right positions of Jump and Sneak buttons',
        splitControls: 'Split Controls (Crosshair Aim)',
        splitControlsDesc: 'Aim with center crosshair and show dedicated Attack / Place buttons'
      },
      controls: {
        heading: 'Keyboard & Mouse Controls',
        currentMode: 'Current Input Method',
        modeTouch: 'Tablet / Mobile Touch',
        modeDesktop: 'Desktop Keyboard & Mouse',
        mouseSensitivity: 'Mouse & Look Sensitivity',
        viewHelp: 'View Controls & Crafting Guide'
      },
      game: {
        heading: 'Game Settings',
        worldActions: 'World Actions & Mode',
        defaultGameMode: 'Default Game Mode',
        creative: 'Creative',
        survival: 'Survival',
        savedWorld: 'World Saved',
        saveWorld: 'Save World',
        quitWorld: 'Save & Quit World',
        difficulty: 'Difficulty',
        difficulties: {
          peaceful: 'Peaceful (No Mobs)',
          easy: 'Easy (Low Damage)',
          normal: 'Normal (Classic)'
        },
        showCoords: 'Show Coordinates (F3)',
        showCoordsDesc: 'Display current X / Y / Z coordinates on screen',
        autoJump: 'Auto-Jump',
        autoJumpDesc: 'Automatically climb single-block steps while moving',
        tutorialManual: 'Starter Tutorial Handbook',
        eduActive: 'Education Edition Active',
        eduSwitch: 'Education Edition Switch',
        linkedWorldPrefix: 'Linked World: ',
        scopeAdmin: 'Admin ({email}) privilege: switch freely between Original and Education editions.',
        scopeEduOnly: 'Education account locked to Education Edition; use a standard Google account for Original.',
        scopeGuestEdu: 'Guest verified under 18: assigned to Education Edition. Sign in with an adult Google account to unlock Original.',
        scopeGuestAdult: 'Adult guest using Original Edition (Market & Multiplayer locked). Sign in to unlock all features.',
        scopeAdult: 'Adult account using Original Edition; switching to Education verifies an education account.',
        adminChannel: 'Admin Channel: ',
        verifiedEduAccount: 'Verified Education Account: ',
        requireEduDomain: 'Requires @mail.edu.tw / @go.edu.tw / *.edu.tw to unlock',
        verifying: 'Verifying...',
        switchEduAccount: 'Switch Edu Account',
        signInEduAccount: 'Sign In with Edu Account',
        originalActive: '● Original Edition (Active)',
        switchToOriginal: 'Switch to Original',
        unlockOriginalWithAccount: 'Sign In to Unlock Original',
        eduModeActive: '● Education Edition (Active)',
        switchToEdu: 'Switch to Education',
        switchToEduVerify: 'Switch to Education (Verify)',
        openEduLab: 'Open Education Lab & Chalkboard'
      },
      profile: {
        heading: 'Profile & Account',
        skinPrefix: 'Character Skin: ',
        changeSkin: 'Change Skin',
        achievements: 'Achievements',
        view: 'View',
        accountCenterPrefix: 'Account & Security',
        loggedInFallback: 'Signed In',
        eduSignInCenter: 'Education Sign-In / Security Center',
        googleSignInCenter: 'Google Sign-In / Cloud Saves & Security',
        manage: 'Manage',
        signIn: 'Sign In',
        friendsSystem: 'Friends & World Invites',
        cloudDrive: 'World Saves & Cloud Backup',
        mailbox: 'Mailbox & Feedback',
        installAppTitle: 'Install as Standalone Desktop / Mobile App',
        installAppDesc: 'Supports offline singleplayer & standalone window mode',
        publicUrlTitle: 'Public Web Link (for sharing & external preview)',
        copiedPublicUrl: 'Public URL Copied',
        copyPublicUrl: 'Copy Public URL',
        openPublicUrl: 'Open Public Web App',
        marketLocked: 'Block Marketplace (Locked in Guest Mode)',
        loginUnlock: 'Sign In to Unlock',
        market: 'Block Marketplace',
        go: 'Open'
      },
      video: {
        heading: 'Video & Graphics',
        cameraPerspective: 'Camera Perspective',
        viewModes: {
          first_person: 'First Person',
          third_person_back: 'Third Person Back',
          third_person_front: 'Third Person Front'
        },
        fov: 'Field of View (FOV)',
        fovStandard: 'Standard (75°)',
        renderDistance: 'Render Distance',
        chunkUnit: 'Chunks',
        renderOptions: {
          d2: '2 Chunks (Fast)',
          d3: '3 Chunks (Standard)',
          d4: '4 Chunks (Far)',
          d5: '5 Chunks (Ultra)',
          d6: '6 Chunks (Horizon)'
        },
        viewBobbing: 'View Bobbing',
        viewBobbingDesc: 'Simulate natural camera bobbing while walking',
        clouds: 'Sky & 3D Clouds',
        cloudsDesc: 'Turn off to boost FPS on lower-end tablets or phones',
        shadows: 'Real-Time Shadows',
        handLight: 'Dynamic Held Torch Light'
      },
      audio: {
        heading: 'Audio & Studio Intro',
        masterVolume: 'Master Volume',
        mute: 'Muted',
        bgm: 'Background Music (BGM)',
        bgmVolume: 'Music Volume',
        studioIntro: 'Startup Studio Intro (Default ON)',
        studioIntroDesc: 'Play the Rickie-2015 letter assembly intro on launch',
        introAudio: 'Startup Intro Sound (Default ON)',
        introAudioDesc: 'Play dungeon-style chime and percussion during startup intro',
        introColor: 'Intro Background Color',
        customColor: 'Custom',
        previewIntro: 'Preview Intro'
      },
      language: {
        heading: 'Language Settings',
        subheading: 'Click any language below to immediately update both Settings and the Main Menu.',
        currentLabel: 'Current Language',
        activeBadge: 'Active',
        liveSyncTip: 'Main Menu & Settings UI updated in real time'
      },
      developer: {
        heading: 'Developer Settings',
        showFps: 'Show Real-Time FPS',
        showFpsDesc: 'Display live frames-per-second counter in the top-right corner',
        fpsStatusTitle: 'Top-Right FPS Counter Status',
        fpsOn: 'Enabled',
        fpsOff: 'Disabled',
        fpsLegendPrefix: 'Live FPS readout indicators: ',
        fpsGood: '≥ 50 Smooth',
        fpsMid: '30–49 Fair',
        fpsHighLoad: '< 30 Heavy Load'
      }
    },
    sleep: {
      phaseFallingAsleep: 'Closing eyes and drifting off…',
      phaseDreaming: 'Starlight glides across the night sky…',
      phaseDawnComing: 'Golden dawn approaches on the horizon…',
      phaseWakingUp: 'Good morning! Feeling refreshed',
      spawnSetHint: 'Bed spawn point set · Sleep 10s to wake at clear dawn',
      leaveBedBtn: 'Leave Bed'
    },
    credits: {
      headerTitle: 'Bootleg Rickie -2015 · CREDITS',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: 'VERSE OF STARS & VOXELS',
      specialThanksTitle: 'SPECIAL THANKS',
      specialThanksBody: 'Thank you to every adventurer building worlds, discovering ancient ruins, shrines, and underground Heaven Temples, and playing together!',
      resume: 'Resume',
      pause: 'Pause',
      restart: 'Restart',
      muted: 'Muted',
      close: 'Close',
      footerHint: 'Hold click or [SPACE] to fast-forward · Mouse wheel to scroll · [ESC] to close'
    }
  },
  ja: {
    common: {
      on: 'オン',
      off: 'オフ',
      open: '開く',
      back: '戻る',
      done: '完了',
      selected: '選択中'
    },
    pwa: {
      installed: 'アプリとしてインストール済み',
      installOneClick: 'アプリをインストール',
      mobileApk: 'スマホアプリ / APK',
      titleAttr: 'スマホアプリとしてインストール / Android APK 化（オフライン対応）',
      offlineBadge: 'オフラインモード・ローカル保存ワールドをプレイ可能'
    },
    mainMenu: {
      topTitleOriginal: 'パチモンRickie -2015 (ボクセル 3D 版)',
      topTitleEdu: 'パチモンRickie -2015 教育版 (Education Edition)',
      eduBadge: '教育版',
      guestMode: 'ゲストモード',
      ageSuffix: '歳',
      guestLockedSuffix: 'マーケット・マルチ制限中',
      mailboxBtn: '📬 メール・ご意見箱',
      youtubeBtnPrefix: '公式チャンネル',
      youtubeTitle: 'Rickie-2015 公式 YouTube チャンネルへ',
      logoTitle: 'パチモンRickie -2015',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 EDUCATION EDITION · 教育版',
      playBtn: 'ゲームを始める',
      playBtnEdu: 'ゲームを始める (教育版)',
      eduLabBtn: '🎓 教育版ラボ・黒板/ホワイトボード',
      marketBtn: '🛒 ブロックマーケット',
      marketBtnLocked: 'マーケット（ゲスト制限中）',
      marketLockedToast: '🔒 ゲストモードではマーケットはロックされています。ログインしてください。',
      skinsBtn: 'スキン',
      settingsBtn: '設定',
      creditsBtn: '📜 スタッフロール',
      bottomOriginal: 'パチモンRickie -2015 Web Edition',
      bottomEdu: 'パチモンRickie -2015 教育版 (通常ワールド連携)',
      splashTexts: [
        '王道 パチモンRickie -2015 クラシックボクセル！',
        'Firebase Google アカウント連携＆クラウドセーブ対応！',
        '新機能メール・ご意見箱：作者に直接メッセージ！',
        'iPad・タブレットのタッチ操作に完全対応！',
        'クモ・エンダーマン・アイアンゴーレム＆スポーンエッグ登場！',
        '砂漠・雪原・沼地など多彩なバイオームを探検！',
        '大規模な村・マーケット＆地下の天界神殿が登場！',
        '2015 レトロの魂 • 100% WebGL 3D 冒険！'
      ],
      eduSplashTexts: [
        'パチモンRickie 教育版：教育機関アカウント対応！',
        '新登場「黒板＆ホワイトボード」で自由に書こう！',
        '化学元素・ブロックプログラミング・幾何学に対応！',
        '通常版ワールドのセーブと持ち物をそのまま連携！'
      ],
      defaultLinkedWorldMainMenu: 'メインメニュー（いつでもワールドへ）',
      defaultLinkedWorldInGame: 'パチモンRickie -2015 ワールド'
    },
    settings: {
      title: '設定',
      titleEdu: '設定 · 教育版',
      closeAria: '設定を閉じる',
      navAria: '設定カテゴリ',
      saveAndQuit: '保存して終了',
      tabs: {
        touch: 'タッチ操作',
        controls: 'キーボード',
        game: 'ゲーム',
        profile: 'プロフィール',
        video: 'ビデオ',
        audio: 'サウンド・演出',
        language: '言語',
        developer: '開発者'
      },
      touch: {
        heading: 'タッチ＆移動ボタン設定',
        subheading: 'ワールド内の移動コントロール方式を選択します（即時反映）',
        schemes: {
          dpad: { title: '十字キー', subtitle: '左側にクラシック十字キー、タップで操作／長押しで採掘' },
          joystick_aim: { title: 'スティック＆照準', subtitle: '左に仮想スティック、右に攻撃・設置・ジャンプ専用ボタン' },
          joystick_tap: { title: 'スティック＆タップ', subtitle: '左に仮想スティック、右にジャンプ・スニーク、画面タップ操作' }
        },
        touchModeLabel: 'タッチボタン表示（タブレット / スマホ用）',
        touchModeDescOn: '現在タッチモード：ワールド内で画面ボタンを表示',
        touchModeDescOff: '現在PC操作モード：オンにすると画面ボタンを表示',
        buttonSize: '移動・アクションボタンの大きさ',
        autoJump: 'オートジャンプ (Auto-Jump)',
        autoJumpDesc: '1ブロックの段差に近づくと自動でジャンプします',
        swapJumpSneak: 'ジャンプとスニークを入れ替え',
        swapJumpSneakDesc: '右側のジャンプとスニークボタンの左右位置を入れ替えます',
        splitControls: '分割操作（中央クロスヘア）',
        splitControlsDesc: '中央の照準で狙いを定め専用ボタンで攻撃・設置します'
      },
      controls: {
        heading: 'キーボード・マウス設定',
        currentMode: '現在の操作方式',
        modeTouch: 'タブレット / スマホタッチ',
        modeDesktop: 'PC キーボード＆マウス',
        mouseSensitivity: 'マウス・視点感度',
        viewHelp: '操作・クラフトガイドを見る'
      },
      game: {
        heading: 'ゲーム設定',
        worldActions: 'ワールド操作とモード',
        defaultGameMode: 'ゲームモード',
        creative: 'クリエイティブ',
        survival: 'サバイバル',
        savedWorld: '保存しました',
        saveWorld: 'ワールドを保存',
        quitWorld: '保存してタイトルへ',
        difficulty: '難易度',
        difficulties: {
          peaceful: 'ピースフル (敵なし)',
          easy: 'イージー (低ダメージ)',
          normal: 'ノーマル (標準)'
        },
        showCoords: '座標を表示 (F3)',
        showCoordsDesc: '画面上に現在の X / Y / Z 座標を表示します',
        autoJump: 'オートジャンプ',
        autoJumpDesc: '1段のブロックに向かって歩くと自動で飛び越えます',
        tutorialManual: '初心者チュートリアル',
        eduActive: '教育版モード有効',
        eduSwitch: '教育版切り替え',
        linkedWorldPrefix: '連携ワールド：',
        scopeAdmin: '管理者 ({email}) 特権：通常版と教育版を自由に切り替えできます。',
        scopeEduOnly: '教育機関アカウントのため教育版に固定されています。通常版は一般 Google アカウントをご利用ください。',
        scopeGuestEdu: '18歳未満のゲストとして教育版に設定されています。成人アカウントでログインすると通常版が解放されます。',
        scopeGuestAdult: '成人ゲストとして通常版を使用中（マーケット・マルチ制限）。ログインで全機能が解放されます。',
        scopeAdult: '通常版を使用中。教育版への切り替えには教育機関アカウント認証が必要です。',
        adminChannel: '管理者チャンネル：',
        verifiedEduAccount: '認証済み教育アカウント：',
        requireEduDomain: '@mail.edu.tw / @go.edu.tw / *.edu.tw が必要です',
        verifying: '認証中...',
        switchEduAccount: '教育アカウント切替',
        signInEduAccount: '教育アカウントでログイン',
        originalActive: '● 通常版 (使用中)',
        switchToOriginal: '通常版へ切替',
        unlockOriginalWithAccount: '一般アカウントで通常版を解放',
        eduModeActive: '● 教育版 (使用中)',
        switchToEdu: '教育版へ切替',
        switchToEduVerify: '教育版へ切替 (認証)',
        openEduLab: '教育版ラボ・黒板 / ホワイトボードを開く'
      },
      profile: {
        heading: 'プロフィールとワールド',
        skinPrefix: 'キャラクタースキン：',
        changeSkin: 'スキン変更',
        achievements: '実績進捗',
        view: '見る',
        accountCenterPrefix: 'アカウント＆セキュリティ',
        loggedInFallback: 'ログイン済み',
        eduSignInCenter: '教育アカウントログイン / 安全センター',
        googleSignInCenter: 'Google ログイン / クラウド保存',
        manage: '管理',
        signIn: 'ログイン',
        friendsSystem: 'フレンド＆ワールド招待',
        cloudDrive: 'ワールド保存＆クラウドバックアップ',
        mailbox: 'メール・ご意見箱',
        installAppTitle: 'デスクトップ / スマホアプリとしてインストール',
        installAppDesc: 'オフラインシングルプレイ＆独立ウィンドウ対応',
        publicUrlTitle: '公開ウェブリンク（共有・プレビュー用）',
        copiedPublicUrl: 'URLをコピーしました',
        copyPublicUrl: '公開URLをコピー',
        openPublicUrl: '別ウィンドウで開く',
        marketLocked: 'マーケット（ゲスト制限中）',
        loginUnlock: 'ログインして解放',
        market: 'ブロックマーケット',
        go: '開く'
      },
      video: {
        heading: 'ビデオ・描画設定',
        cameraPerspective: 'カメラ視点',
        viewModes: {
          first_person: '一人称視点',
          third_person_back: '三人称（背面）',
          third_person_front: '三人称（正面）'
        },
        fov: '視野角 (FOV)',
        fovStandard: '標準 (75°)',
        renderDistance: '描画距離',
        chunkUnit: 'チャンク',
        renderOptions: {
          d2: '2 チャンク (軽量)',
          d3: '3 チャンク (標準)',
          d4: '4 チャンク (遠景)',
          d5: '5 チャンク (超遠景)',
          d6: '6 チャンク (極遠)'
        },
        viewBobbing: '画面の揺れ (View Bobbing)',
        viewBobbingDesc: '歩行時の自然な上下の揺れを再現します',
        clouds: '空と 3D 雲',
        cloudsDesc: 'オフにすると端末のフレームレートが向上します',
        shadows: 'リアルタイム影',
        handLight: '手持ち松明の動的ライト'
      },
      audio: {
        heading: 'サウンド・オープニング設定',
        masterVolume: 'マスター音量',
        mute: 'ミュート',
        bgm: 'BGM (背景音楽)',
        bgmVolume: 'BGM 音量',
        studioIntro: '起動時イントロアニメ (標準オン)',
        studioIntroDesc: '起動時に Rickie-2015 ロゴアニメーションを再生します',
        introAudio: '起動時イントロ効果音 (標準オン)',
        introAudioDesc: '起動アニメーションに合わせて効果音を再生します',
        introColor: 'イントロ背景カラー',
        customColor: 'カスタム',
        previewIntro: 'プレビュー'
      },
      language: {
        heading: '言語設定 (Language)',
        subheading: '言語をクリックすると、設定画面とメインメニューの表示言語が即座に切り替わります',
        currentLabel: '現在の言語',
        activeBadge: '使用中',
        liveSyncTip: 'メインメニューと設定画面の言語をリアルタイム更新しました'
      },
      developer: {
        heading: '開発者設定 (Developer Settings)',
        showFps: 'リアルタイム FPS 表示',
        showFpsDesc: '画面右上に現在のフレームレート (FPS) を表示します',
        fpsStatusTitle: '右上 FPS 表示ステータス',
        fpsOn: '表示中',
        fpsOff: 'オフ',
        fpsLegendPrefix: '右上に表示される FPS の目安：',
        fpsGood: '≥ 50 快適',
        fpsMid: '30–49 普通',
        fpsHighLoad: '< 30 高負荷'
      }
    },
    sleep: {
      phaseFallingAsleep: '目を閉じて眠りについています…',
      phaseDreaming: '満天の星空が夜空をめぐっています…',
      phaseDawnComing: 'まもなく黄金色の夜明けが訪れます…',
      phaseWakingUp: 'おはようございます！爽やかな朝です',
      spawnSetHint: 'リスポーン地点を設定済み・10秒眠ると晴れた朝になります',
      leaveBedBtn: 'ベッドから出る'
    },
    credits: {
      headerTitle: '《パチモンRickie -2015》スタッフロール · CREDITS',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: '星とブロックの詩篇',
      specialThanksTitle: 'SPECIAL THANKS',
      specialThanksBody: '世界を創り、古の遺跡や神社、地下の天界神殿を探検し、フレンドと楽しんでくださった全てのプレイヤーに感謝いたします！',
      resume: '再開',
      pause: '一時停止',
      restart: '最初へ',
      muted: 'ミュート',
      close: '閉じる',
      footerHint: '長押しまたは [SPACE] で早送り・ホイールで自由スクロール・[ESC] で閉じる'
    }
  },
  ko: {
    common: {
      on: '켜짐',
      off: '꺼짐',
      open: '열기',
      back: '뒤로',
      done: '완료',
      selected: '선택됨'
    },
    pwa: {
      installed: '독립 앱으로 설치됨',
      installOneClick: '원클릭 앱 설치',
      mobileApk: '모바일 앱 / APK',
      titleAttr: '모바일 앱으로 설치 / Android APK 변환 (오프라인 전체 화면 지원)',
      offlineBadge: '오프라인 모드 · 로컬 캐시 싱글플레이 가능'
    },
    mainMenu: {
      topTitleOriginal: '짝퉁 Rickie -2015 (복셀 3D 에디션)',
      topTitleEdu: '짝퉁 Rickie -2015 교육용 에디션 (Education)',
      eduBadge: '교육용',
      guestMode: '게스트 모드',
      ageSuffix: '세',
      guestLockedSuffix: '마켓/멀티 잠김',
      mailboxBtn: '📬 우편함 · 건의함',
      youtubeBtnPrefix: '공식 채널',
      youtubeTitle: 'Rickie-2015 공식 YouTube 채널 방문',
      logoTitle: '짝퉁 Rickie -2015',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 EDUCATION EDITION · 교육용',
      playBtn: '게임 시작',
      playBtnEdu: '게임 시작 (교육용)',
      eduLabBtn: '🎓 교육용 연구실 & 칠판/화이트보드',
      marketBtn: '🛒 블록 마켓플레이스',
      marketBtnLocked: '블록 마켓 (게스트 잠김)',
      marketLockedToast: '🔒 게스트 모드에서는 마켓이 잠겨 있습니다. 로그인해 주세요.',
      skinsBtn: '캐릭터 스킨',
      settingsBtn: '게임 설정',
      creditsBtn: '📜 제작진',
      bottomOriginal: '짝퉁 Rickie -2015 Web Edition',
      bottomEdu: '짝퉁 Rickie -2015 교육용 (오리지널 월드 연동)',
      splashTexts: [
        '오리지널 짝퉁 Rickie -2015 클래식 복셀 감성!',
        'Firebase Google 로그인 및 클라우드 월드 저장 지원!',
        '새로운 우편함 & 건의함: 제작자에게 직접 메시지!',
        'iPad 및 모든 태블릿 터치 조작 완벽 지원!',
        '거미, 엔더맨, 철 골렘 & 스폰 알 업데이트!',
        '사막, 설원, 늪지 등 다양한 바이옴 탐험!',
        '대규모 마을·시장과 지하 천계 신전 추가!',
        '2015 레트로 감성 • 100% WebGL 3D 모험!'
      ],
      eduSplashTexts: [
        'Rickie 교육용 에디션: 교육 기관 계정 지원!',
        '새로운 칠판 & 화이트보드: 자유롭게 필기하세요!',
        '화학 원소, 블록 코딩, 기하학을 월드와 연동!',
        '기존 월드 세이브 및 인벤토리와 완벽 호환!'
      ],
      defaultLinkedWorldMainMenu: '메인 메뉴 (언제든 입장 가능)',
      defaultLinkedWorldInGame: '짝퉁 Rickie -2015 월드'
    },
    settings: {
      title: '설정',
      titleEdu: '설정 · 교육용',
      closeAria: '설정 닫기',
      navAria: '설정 분류',
      saveAndQuit: '저장 후 나가기',
      tabs: {
        touch: '터치 조작',
        controls: '키보드/마우스',
        game: '게임 설정',
        profile: '프로필/월드',
        video: '비디오 화면',
        audio: '오디오/인트로',
        language: '언어',
        developer: '개발자 설정'
      },
      touch: {
        heading: '터치 및 이동 버튼 설정',
        subheading: '월드 입장 시 사용할 화면 이동 방식을 선택하세요 (즉시 적용)',
        schemes: {
          dpad: { title: '십자 방향키', subtitle: '왼쪽 클래식 십자키, 화면 터치로 상호작용 / 길게 눌러 채굴' },
          joystick_aim: { title: '조이스틱 & 조준 버튼', subtitle: '왼쪽 가상 조이스틱, 오른쪽 전용 공격/설치/점프 버튼' },
          joystick_tap: { title: '조이스틱 & 화면 터치', subtitle: '왼쪽 가상 조이스틱, 오른쪽 점프/웅크리기, 화면 탭 상호작용' }
        },
        touchModeLabel: '터치 버튼 표시 (태블릿 / 모바일 모드)',
        touchModeDescOn: '현재 터치 모드: 월드에서 화면 이동 버튼 표시',
        touchModeDescOff: '현재 PC 키보드/마우스 모드: 켜면 화면 버튼 표시',
        buttonSize: '이동 및 액션 버튼 크기',
        autoJump: '자동 점프 (Auto-Jump)',
        autoJumpDesc: '1블록 높이 장애물을 만나면 자동으로 점프합니다',
        swapJumpSneak: '점프와 웅크리기 위치 바꾸기',
        swapJumpSneakDesc: '오른쪽 점프와 웅크리기 버튼의 좌우 위치를 바꿉니다',
        splitControls: '분할 조작 (중앙 조준점)',
        splitControlsDesc: '중앙 조준점으로 블록을 겨냥하고 전용 버튼을 표시합니다'
      },
      controls: {
        heading: '키보드 및 마우스 제어',
        currentMode: '현재 조작 방식',
        modeTouch: '태블릿 / 모바일 터치',
        modeDesktop: 'PC 키보드 & 마우스',
        mouseSensitivity: '마우스 및 시점 감도',
        viewHelp: '조작법 및 조합법 안내 보기'
      },
      game: {
        heading: '게임 설정',
        worldActions: '월드 작업 및 모드',
        defaultGameMode: '기본 게임 모드',
        creative: '크리에이티브',
        survival: '서바이벌',
        savedWorld: '저장 완료',
        saveWorld: '월드 저장',
        quitWorld: '저장하고 나가기',
        difficulty: '게임 난이도',
        difficulties: {
          peaceful: '평화로움 (몬스터 없음)',
          easy: '쉬움 (낮은 피해)',
          normal: '보통 (클래식)'
        },
        showCoords: '좌표 표시 (F3)',
        showCoordsDesc: '화면에 현재 플레이어 X / Y / Z 좌표를 표시합니다',
        autoJump: '자동 점프',
        autoJumpDesc: '한 칸 높이 블록으로 이동할 때 자동으로 올라갑니다',
        tutorialManual: '초보자 튜토리얼 안내서',
        eduActive: '교육용 모드 활성화됨',
        eduSwitch: '교육용 에디션 전환',
        linkedWorldPrefix: '연결된 월드: ',
        scopeAdmin: '관리자 ({email}) 권한: 오리지널과 교육용을 자유롭게 전환할 수 있습니다.',
        scopeEduOnly: '교육 계정으로 교육용 에디션에 고정되었습니다. 일반 Google 계정으로 전환하세요.',
        scopeGuestEdu: '만 18세 미만 게스트로 교육용에 배정되었습니다. 성인 계정 로그인 시 오리지널이 해제됩니다.',
        scopeGuestAdult: '성인 게스트로 오리지널 이용 중 (마켓/멀티 잠금). 로그인 시 모든 기능이 해제됩니다.',
        scopeAdult: '오리지널 이용 중. 교육용 전환 시 교육 계정 인증이 필요합니다.',
        adminChannel: '관리자 채널: ',
        verifiedEduAccount: '인증된 교육 계정: ',
        requireEduDomain: '@mail.edu.tw / @go.edu.tw / *.edu.tw 인증 필요',
        verifying: '인증 중...',
        switchEduAccount: '교육 계정 변경',
        signInEduAccount: '교육 계정 로그인',
        originalActive: '● 오리지널 (사용 중)',
        switchToOriginal: '오리지널로 전환',
        unlockOriginalWithAccount: '일반 로그인으로 해제',
        eduModeActive: '● 교육용 (사용 중)',
        switchToEdu: '교육용으로 전환',
        switchToEduVerify: '교육용으로 전환 (인증)',
        openEduLab: '교육용 연구실 & 칠판 열기'
      },
      profile: {
        heading: '프로필 및 계정 정보',
        skinPrefix: '캐릭터 스킨: ',
        changeSkin: '스킨 변경',
        achievements: '도전 과제 진행도',
        view: '보기',
        accountCenterPrefix: '계정 및 보안 센터',
        loggedInFallback: '로그인됨',
        eduSignInCenter: '교육 계정 로그인 / 보안 센터',
        googleSignInCenter: 'Google 로그인 / 클라우드 저장',
        manage: '관리',
        signIn: '로그인',
        friendsSystem: '친구 시스템 & 월드 초대',
        cloudDrive: '월드 저장 & 클라우드 백업',
        mailbox: '우편함 · 건의함',
        installAppTitle: '독립 데스크톱 / 모바일 앱 설치',
        installAppDesc: '오프라인 싱글플레이 및 독립 창 실행 지원',
        publicUrlTitle: '공개 웹 링크 (공유 및 미리보기용)',
        copiedPublicUrl: '공개 URL 복사됨',
        copyPublicUrl: '공개 URL 복사',
        openPublicUrl: '새 창에서 열기',
        marketLocked: '블록 마켓 (게스트 잠금)',
        loginUnlock: '로그인하여 해제',
        market: '블록 마켓',
        go: '이동'
      },
      video: {
        heading: '비디오 및 그래픽 설정',
        cameraPerspective: '카메라 시점',
        viewModes: {
          first_person: '1인칭',
          third_person_back: '3인칭 후면',
          third_person_front: '3인칭 전면'
        },
        fov: '시야각 (FOV)',
        fovStandard: '표준 (75°)',
        renderDistance: '렌더링 거리',
        chunkUnit: '청크',
        renderOptions: {
          d2: '2 청크 (쾌적)',
          d3: '3 청크 (표준)',
          d4: '4 청크 (원경)',
          d5: '5 청크 (초원경)',
          d6: '6 청크 (극한)'
        },
        viewBobbing: '시점 흔들림 (View Bobbing)',
        viewBobbingDesc: '걸을 때 자연스러운 보행 흔들림을 표현합니다',
        clouds: '하늘 및 3D 구름',
        cloudsDesc: '끄면 저사양 기기에서 프레임이 향상됩니다',
        shadows: '실시간 그림자',
        handLight: '손에 든 횃불 동적 광원'
      },
      audio: {
        heading: '오디오 및 오프닝 설정',
        masterVolume: '마스터 음량',
        mute: '음소거',
        bgm: '배경 음악 (BGM)',
        bgmVolume: '배경 음악 음량',
        studioIntro: '게임 시작 인트로 애니메이션 (기본 켜짐)',
        studioIntroDesc: '실행 시 Rickie-2015 로고 인트로를 재생합니다',
        introAudio: '인트로 애니메이션 효과음 (기본 켜짐)',
        introAudioDesc: '인트로 재생 시 던전 스타일 효과음을 재생합니다',
        introColor: '인트로 배경 색상',
        customColor: '사용자 지정',
        previewIntro: '미리보기'
      },
      language: {
        heading: '언어 설정 (Language)',
        subheading: '언어를 선택하면 설정 화면과 메인 화면 텍스트가 즉시 해당 언어로 바뀝니다',
        currentLabel: '현재 선택된 언어',
        activeBadge: '사용 중',
        liveSyncTip: '메인 화면과 설정 UI 언어가 실시간으로 동기화되었습니다'
      },
      developer: {
        heading: '개발자 설정 (Developer Settings)',
        showFps: '실시간 FPS 표시',
        showFpsDesc: '화면 오른쪽 상단에 초당 프레임 수(FPS)를 표시합니다',
        fpsStatusTitle: '우측 상단 FPS 표시 상태',
        fpsOn: '표시 중',
        fpsOff: '꺼짐',
        fpsLegendPrefix: '실시간 FPS 표시 기준: ',
        fpsGood: '≥ 50 원활',
        fpsMid: '30–49 보통',
        fpsHighLoad: '< 30 부하 높음'
      }
    },
    sleep: {
      phaseFallingAsleep: '눈을 감고 잠들고 있습니다…',
      phaseDreaming: '밤하늘의 별빛이 천천히 흐릅니다…',
      phaseDawnComing: '황금빛 새벽이 곧 밝아옵니다…',
      phaseWakingUp: '좋은 아침입니다! 상쾌하게 일어났습니다',
      spawnSetHint: '침대 스폰 지점 설정됨 · 10초 수면 후 맑은 아침이 됩니다',
      leaveBedBtn: '침대에서 일어나기'
    },
    credits: {
      headerTitle: '《짝퉁 Rickie -2015》제작진 · CREDITS',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: '별과 블록의 시편',
      specialThanksTitle: 'SPECIAL THANKS',
      specialThanksBody: '월드를 건설하고 고대 유적과 신사, 지하 천계 신전을 탐험하며 함께 즐겨주신 모든 플레이어 여러분께 감사드립니다!',
      resume: '계속',
      pause: '일시정지',
      restart: '처음으로',
      muted: '음소거',
      close: '닫기',
      footerHint: '클릭 유지 또는 [SPACE]로 빨리감기 · 마우스 휠 스크롤 · [ESC] 닫기'
    }
  },
  es: {
    common: {
      on: 'SÍ',
      off: 'NO',
      open: 'Abrir',
      back: 'Volver',
      done: 'Listo',
      selected: 'Activo'
    },
    pwa: {
      installed: 'Instalado como App',
      installOneClick: 'Instalar App',
      mobileApk: 'App Móvil / APK',
      titleAttr: 'Instalar como App móvil o exportar Android APK (Modo sin conexión)',
      offlineBadge: 'Modo sin conexión · Mundos locales disponibles'
    },
    mainMenu: {
      topTitleOriginal: 'Rickie Pirata -2015 (Voxel 3D)',
      topTitleEdu: 'Rickie Pirata -2015 Edición Educativa',
      eduBadge: 'Educación',
      guestMode: 'Invitado',
      ageSuffix: ' años',
      guestLockedSuffix: 'Mercado y Multijugador bloqueados',
      mailboxBtn: '📬 Buzón y Sugerencias',
      youtubeBtnPrefix: 'Canal Oficial',
      youtubeTitle: 'Ir al canal oficial de YouTube de Rickie-2015',
      logoTitle: 'Rickie Pirata -2015',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 EDICIÓN EDUCATIVA',
      playBtn: 'Jugar',
      playBtnEdu: 'Jugar (Educación)',
      eduLabBtn: '🎓 Laboratorio y Pizarra Educativa',
      marketBtn: '🛒 Mercado de Bloques',
      marketBtnLocked: 'Mercado (Bloqueado para invitados)',
      marketLockedToast: '🔒 El Mercado está bloqueado en modo invitado. Inicia sesión.',
      skinsBtn: 'Aspectos',
      settingsBtn: 'Ajustes',
      creditsBtn: '📜 Créditos',
      bottomOriginal: 'Rickie Pirata -2015 Web Edition',
      bottomEdu: 'Rickie Pirata -2015 Educación (Mundos vinculados)',
      splashTexts: [
        '¡Auténtico estilo de bloques Rickie -2015!',
        '¡Guardado en la nube con Firebase y Google!',
        '¡Nuevo Buzón para escribir directo al creador!',
        '¡Controles táctiles optimizados para iPad y tablets!',
        '¡Arañas, Endermen, Gólems de Hierro y Huevos!',
        '¡Explora desiertos, montañas nevadas y pantanos!',
        '¡Grandes Aldeas, Mercados y Templos Celestiales!',
        '¡Espíritu retro 2015 • Aventura 3D 100% WebGL!'
      ],
      eduSplashTexts: [
        'Edición Educativa Rickie: ¡compatible con cuentas escolares!',
        '¡Nueva Pizarra 3D para dibujar y enseñar libremente!',
        '¡Química, programación por bloques y geometría!',
        '¡Sincronizado con tus mundos e inventario originales!'
      ],
      defaultLinkedWorldMainMenu: 'Menú Principal (Listo para jugar)',
      defaultLinkedWorldInGame: 'Mundo Rickie Pirata -2015'
    },
    settings: {
      title: 'Ajustes',
      titleEdu: 'Ajustes · Educación',
      closeAria: 'Cerrar ajustes',
      navAria: 'Categorías de ajustes',
      saveAndQuit: 'Guardar y salir',
      tabs: {
        touch: 'Táctil',
        controls: 'Teclado/Ratón',
        game: 'Juego',
        profile: 'Perfil',
        video: 'Video',
        audio: 'Audio e Intro',
        language: 'Idioma',
        developer: 'Desarrollador'
      },
      touch: {
        heading: 'Controles Táctiles',
        subheading: 'Elige tu diseño de control en pantalla. Se aplica al instante.',
        schemes: {
          dpad: { title: 'Cruceta (D-Pad)', subtitle: 'Cruceta clásica a la izquierda; toca para usar o mantén para picar' },
          joystick_aim: { title: 'Joystick y Mira', subtitle: 'Joystick izquierdo con botones dedicados de Atacar / Colocar / Saltar' },
          joystick_tap: { title: 'Joystick y Toque', subtitle: 'Joystick izquierdo, Saltar/Agacharse a la derecha y toque libre' }
        },
        touchModeLabel: 'Controles Táctiles en Pantalla (Tablet / Móvil)',
        touchModeDescOn: 'Modo táctil activo: botones visibles dentro del mundo',
        touchModeDescOff: 'Modo teclado y ratón: activa esto para mostrar botones táctiles',
        buttonSize: 'Tamaño de botones táctiles',
        autoJump: 'Salto Automático',
        autoJumpDesc: 'Salta automáticamente al caminar frente a un bloque de altura',
        swapJumpSneak: 'Intercambiar Saltar y Agacharse',
        swapJumpSneakDesc: 'Invierte la posición izquierda/derecha de Saltar y Agacharse',
        splitControls: 'Controles Divididos (Cruceta)',
        splitControlsDesc: 'Apunta con la mira central y usa botones dedicados'
      },
      controls: {
        heading: 'Teclado y Ratón',
        currentMode: 'Método de entrada actual',
        modeTouch: 'Tablet / Móvil Táctil',
        modeDesktop: 'Teclado y Ratón de PC',
        mouseSensitivity: 'Sensibilidad del ratón',
        viewHelp: 'Ver guía de controles y fabricación'
      },
      game: {
        heading: 'Ajustes del Juego',
        worldActions: 'Acciones del Mundo',
        defaultGameMode: 'Modo de juego',
        creative: 'Creativo',
        survival: 'Supervivencia',
        savedWorld: 'Mundo guardado',
        saveWorld: 'Guardar mundo',
        quitWorld: 'Guardar y salir',
        difficulty: 'Dificultad',
        difficulties: {
          peaceful: 'Pacífico (Sin monstruos)',
          easy: 'Fácil (Poco daño)',
          normal: 'Normal (Clásico)'
        },
        showCoords: 'Mostrar Coordenadas (F3)',
        showCoordsDesc: 'Muestra tu posición actual X / Y / Z en pantalla',
        autoJump: 'Salto Automático',
        autoJumpDesc: 'Sube automáticamente escalones de un bloque al avanzar',
        tutorialManual: 'Manual de Tutorial',
        eduActive: 'Edición Educativa Activa',
        eduSwitch: 'Cambiar a Edición Educativa',
        linkedWorldPrefix: 'Mundo vinculado: ',
        scopeAdmin: 'Privilegio Admin ({email}): cambia libremente entre Original y Educativa.',
        scopeEduOnly: 'Cuenta educativa bloqueada en Edición Educativa. Usa cuenta Google estándar para Original.',
        scopeGuestEdu: 'Invitado menor de 18 años asignado a Edición Educativa. Inicia sesión adulta para Original.',
        scopeGuestAdult: 'Invitado adulto en Edición Original (Mercado bloqueado). Inicia sesión para desbloquear.',
        scopeAdult: 'Cuenta adulta en Original; cambiar a Educativa verifica cuenta escolar.',
        adminChannel: 'Canal Admin: ',
        verifiedEduAccount: 'Cuenta Educativa verificada: ',
        requireEduDomain: 'Requiere dominio @mail.edu.tw / @go.edu.tw / *.edu.tw',
        verifying: 'Verificando...',
        switchEduAccount: 'Cambiar cuenta edu',
        signInEduAccount: 'Entrar con cuenta edu',
        originalActive: '● Edición Original (En uso)',
        switchToOriginal: 'Cambiar a Original',
        unlockOriginalWithAccount: 'Iniciar sesión para Original',
        eduModeActive: '● Edición Educativa (En uso)',
        switchToEdu: 'Cambiar a Educativa',
        switchToEduVerify: 'Cambiar a Educativa (Verificar)',
        openEduLab: 'Abrir Laboratorio y Pizarra'
      },
      profile: {
        heading: 'Perfil y Cuenta',
        skinPrefix: 'Aspecto del personaje: ',
        changeSkin: 'Cambiar',
        achievements: 'Logros',
        view: 'Ver',
        accountCenterPrefix: 'Cuenta y Seguridad',
        loggedInFallback: 'Conectado',
        eduSignInCenter: 'Inicio Educativo / Seguridad',
        googleSignInCenter: 'Google Sign-In / Nube y Seguridad',
        manage: 'Gestionar',
        signIn: 'Entrar',
        friendsSystem: 'Amigos e Invitaciones',
        cloudDrive: 'Guardado y Copia en la Nube',
        mailbox: 'Buzón y Sugerencias',
        installAppTitle: 'Instalar como App independiente',
        installAppDesc: 'Soporta juego sin conexión y ventana propia',
        publicUrlTitle: 'Enlace web público (para compartir)',
        copiedPublicUrl: 'URL copiada',
        copyPublicUrl: 'Copiar URL pública',
        openPublicUrl: 'Abrir enlace público',
        marketLocked: 'Mercado (Bloqueado en invitado)',
        loginUnlock: 'Entrar para desbloquear',
        market: 'Mercado de Bloques',
        go: 'Ir'
      },
      video: {
        heading: 'Video y Gráficos',
        cameraPerspective: 'Perspectiva de Cámara',
        viewModes: {
          first_person: 'Primera Persona',
          third_person_back: 'Tercera (Atrás)',
          third_person_front: 'Tercera (Frente)'
        },
        fov: 'Campo de Visión (FOV)',
        fovStandard: 'Estándar (75°)',
        renderDistance: 'Distancia de Renderizado',
        chunkUnit: 'Chunks',
        renderOptions: {
          d2: '2 Chunks (Rápido)',
          d3: '3 Chunks (Estándar)',
          d4: '4 Chunks (Lejano)',
          d5: '5 Chunks (Ultra)',
          d6: '6 Chunks (Horizonte)'
        },
        viewBobbing: 'Balanceo al Caminar',
        viewBobbingDesc: 'Simula el movimiento natural al caminar en primera persona',
        clouds: 'Cielo y Nubes 3D',
        cloudsDesc: 'Desactiva para mejorar el rendimiento en móviles',
        shadows: 'Sombras en Tiempo Real',
        handLight: 'Luz Dinámica de Antorcha en Mano'
      },
      audio: {
        heading: 'Audio e Introducción',
        masterVolume: 'Volumen Maestro',
        mute: 'Silencio',
        bgm: 'Música de Fondo (BGM)',
        bgmVolume: 'Volumen de Música',
        studioIntro: 'Animación de Inicio (Activado)',
        studioIntroDesc: 'Reproduce la animación del logotipo Rickie-2015 al iniciar',
        introAudio: 'Sonido de Intro (Activado)',
        introAudioDesc: 'Reproduce efectos sonoros épicos durante la intro inicial',
        introColor: 'Color de Fondo de Intro',
        customColor: 'Personalizado',
        previewIntro: 'Vista Previa'
      },
      language: {
        heading: 'Idioma (Language)',
        subheading: 'Pulsa cualquier idioma para actualizar al instante tanto los Ajustes como el Menú Principal.',
        currentLabel: 'Idioma actual',
        activeBadge: 'En uso',
        liveSyncTip: 'Menú Principal y Ajustes sincronizados en tiempo real'
      },
      developer: {
        heading: 'Ajustes de Desarrollador',
        showFps: 'Mostrar FPS en Tiempo Real',
        showFpsDesc: 'Muestra los fotogramas por segundo en la esquina superior derecha',
        fpsStatusTitle: 'Estado del contador FPS',
        fpsOn: 'Activado',
        fpsOff: 'Desactivado',
        fpsLegendPrefix: 'Indicadores de FPS en vivo: ',
        fpsGood: '≥ 50 Fluido',
        fpsMid: '30–49 Normal',
        fpsHighLoad: '< 30 Carga alta'
      }
    },
    sleep: {
      phaseFallingAsleep: 'Cerrando los ojos y durmiendo…',
      phaseDreaming: 'Las estrellas cruzan el cielo nocturno…',
      phaseDawnComing: 'El amanecer dorado se acerca…',
      phaseWakingUp: '¡Buenos días! Despertaste con energía',
      spawnSetHint: 'Punto de aparición guardado · Duerme 10s hasta el alba',
      leaveBedBtn: 'Salir de la cama'
    },
    credits: {
      headerTitle: 'Rickie Pirata -2015 · CRÉDITOS',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: 'POEMA DE ESTRELLAS Y BLOQUES',
      specialThanksTitle: 'AGRADECIMIENTOS ESPECIALES',
      specialThanksBody: '¡Gracias a cada jugador por construir mundos, explorar ruinas antiguas, santuarios y templos celestiales subterráneos!',
      resume: 'Reanudar',
      pause: 'Pausar',
      restart: 'Reiniciar',
      muted: 'Silenciado',
      close: 'Cerrar',
      footerHint: 'Mantén clic o [ESPACIO] para acelerar · Rueda para desplazar · [ESC] cerrar'
    }
  },
  fr: {
    common: {
      on: 'OUI',
      off: 'NON',
      open: 'Ouvrir',
      back: 'Retour',
      done: 'Terminé',
      selected: 'Choisi'
    },
    pwa: {
      installed: 'Installé en application',
      installOneClick: 'Installer l’App',
      mobileApk: 'App Mobile / APK',
      titleAttr: 'Installer comme App mobile / Exporter en APK Android (hors-ligne)',
      offlineBadge: 'Mode hors-ligne · Mondes locaux disponibles'
    },
    mainMenu: {
      topTitleOriginal: 'Rickie Piraté -2015 (Voxel 3D)',
      topTitleEdu: 'Rickie Piraté -2015 Édition Éducative',
      eduBadge: 'Éducation',
      guestMode: 'Mode Invité',
      ageSuffix: ' ans',
      guestLockedSuffix: 'Boutique / Multi verrouillés',
      mailboxBtn: '📬 Boîte aux lettres & Avis',
      youtubeBtnPrefix: 'Chaîne Officielle',
      youtubeTitle: 'Visiter la chaîne YouTube officielle Rickie-2015',
      logoTitle: 'Rickie Piraté -2015',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 ÉDITION ÉDUCATIVE',
      playBtn: 'Jouer',
      playBtnEdu: 'Jouer (Éducation)',
      eduLabBtn: '🎓 Labo Éducatif & Tableau',
      marketBtn: '🛒 Boutique de Blocs',
      marketBtnLocked: 'Boutique (Verrouillée en invité)',
      marketLockedToast: '🔒 La boutique est verrouillée en mode invité. Connectez-vous.',
      skinsBtn: 'Apparences',
      settingsBtn: 'Paramètres',
      creditsBtn: '📜 Crédits',
      bottomOriginal: 'Rickie Piraté -2015 Web Edition',
      bottomEdu: 'Rickie Piraté -2015 Éducation (Mondes liés)',
      splashTexts: [
        'Authentique style cubique Rickie -2015 !',
        'Sauvegarde cloud Firebase avec compte Google !',
        'Nouvelle boîte aux lettres : écrivez au créateur !',
        'Commandes tactiles optimisées pour iPad et tablettes !',
        'Araignées, Endermen, Golems de fer & Œufs !',
        'Explorez déserts, montagnes enneigées et marais !',
        'Grands Villages, Marchés et Temples Célestes !',
        'Esprit rétro 2015 • Aventure 3D 100% WebGL !'
      ],
      eduSplashTexts: [
        'Édition Éducative Rickie : compatible comptes scolaires !',
        'Nouveau Tableau Noir & Blanc pour dessiner en 3D !',
        'Chimie, programmation par blocs et géométrie !',
        'Synchronisé avec vos sauvegardes et inventaires !'
      ],
      defaultLinkedWorldMainMenu: 'Menu Principal (Prêt à jouer)',
      defaultLinkedWorldInGame: 'Monde Rickie Piraté -2015'
    },
    settings: {
      title: 'Paramètres',
      titleEdu: 'Paramètres · Éducation',
      closeAria: 'Fermer les paramètres',
      navAria: 'Catégories',
      saveAndQuit: 'Enregistrer et quitter',
      tabs: {
        touch: 'Tactile',
        controls: 'Clavier/Souris',
        game: 'Jeu',
        profile: 'Profil',
        video: 'Vidéo',
        audio: 'Audio & Intro',
        language: 'Langue',
        developer: 'Développeur'
      },
      touch: {
        heading: 'Commandes Tactiles',
        subheading: 'Choisissez le mode de déplacement tactile. Effet immédiat.',
        schemes: {
          dpad: { title: 'Croix (D-Pad)', subtitle: 'Croix classique à gauche ; toucher pour interagir / maintenir pour miner' },
          joystick_aim: { title: 'Joystick & Viseur', subtitle: 'Joystick gauche avec boutons dédiés Attaquer / Poser / Sauter' },
          joystick_tap: { title: 'Joystick & Toucher', subtitle: 'Joystick gauche, Sauter/Accroupir à droite, toucher libre' }
        },
        touchModeLabel: 'Commandes tactiles à l’écran (Tablette / Mobile)',
        touchModeDescOn: 'Mode tactile actif : boutons visibles en jeu',
        touchModeDescOff: 'Mode clavier/souris : activez pour afficher les boutons tactiles',
        buttonSize: 'Taille des boutons tactiles',
        autoJump: 'Saut Automatique',
        autoJumpDesc: 'Saute automatiquement face à un bloc de 1 de haut',
        swapJumpSneak: 'Inverser Saut et S’accroupir',
        swapJumpSneakDesc: 'Échange la position gauche/droite des boutons Saut et Accroupir',
        splitControls: 'Commandes Divisées (Viseur)',
        splitControlsDesc: 'Vise avec la croix centrale et affiche les boutons d’action'
      },
      controls: {
        heading: 'Clavier et Souris',
        currentMode: 'Mode de contrôle actuel',
        modeTouch: 'Tablette / Mobile Tactile',
        modeDesktop: 'Clavier & Souris PC',
        mouseSensitivity: 'Sensibilité de la souris',
        viewHelp: 'Voir le guide des touches et crafts'
      },
      game: {
        heading: 'Paramètres du Jeu',
        worldActions: 'Actions du Monde',
        defaultGameMode: 'Mode de jeu',
        creative: 'Créatif',
        survival: 'Survie',
        savedWorld: 'Monde sauvegardé',
        saveWorld: 'Sauvegarder',
        quitWorld: 'Sauvegarder et quitter',
        difficulty: 'Difficulté',
        difficulties: {
          peaceful: 'Paisible (Sans monstres)',
          easy: 'Facile (Dégâts réduits)',
          normal: 'Normal (Classique)'
        },
        showCoords: 'Afficher Coordonnées (F3)',
        showCoordsDesc: 'Affiche votre position X / Y / Z à l’écran',
        autoJump: 'Saut Automatique',
        autoJumpDesc: 'Grimpe automatiquement les marches d’un bloc',
        tutorialManual: 'Manuel du Débutant',
        eduActive: 'Édition Éducative Active',
        eduSwitch: 'Basculer Édition Éducative',
        linkedWorldPrefix: 'Monde lié : ',
        scopeAdmin: 'Privilège Admin ({email}) : basculez librement entre Originale et Éducative.',
        scopeEduOnly: 'Compte scolaire verrouillé en Édition Éducative. Utilisez un compte Google standard pour l’Originale.',
        scopeGuestEdu: 'Invité de moins de 18 ans assigné à l’Édition Éducative. Connectez-vous pour l’Originale.',
        scopeGuestAdult: 'Invité adulte en Édition Originale (Boutique verrouillée). Connectez-vous pour tout débloquer.',
        scopeAdult: 'Compte adulte en Originale ; passer en Éducative vérifie un compte scolaire.',
        adminChannel: 'Canal Admin : ',
        verifiedEduAccount: 'Compte Éducatif vérifié : ',
        requireEduDomain: 'Requiert @mail.edu.tw / @go.edu.tw / *.edu.tw',
        verifying: 'Vérification...',
        switchEduAccount: 'Changer de compte édu',
        signInEduAccount: 'Connexion compte édu',
        originalActive: '● Édition Originale (Active)',
        switchToOriginal: 'Passer à l’Originale',
        unlockOriginalWithAccount: 'Connexion pour l’Originale',
        eduModeActive: '● Édition Éducative (Active)',
        switchToEdu: 'Passer en Éducative',
        switchToEduVerify: 'Passer en Éducative (Vérif)',
        openEduLab: 'Ouvrir Labo & Tableau Éducatif'
      },
      profile: {
        heading: 'Profil et Compte',
        skinPrefix: 'Apparence : ',
        changeSkin: 'Changer',
        achievements: 'Succès',
        view: 'Voir',
        accountCenterPrefix: 'Compte et Sécurité',
        loggedInFallback: 'Connecté',
        eduSignInCenter: 'Connexion Éducative / Sécurité',
        googleSignInCenter: 'Connexion Google / Sauvegardes Cloud',
        manage: 'Gérer',
        signIn: 'Connexion',
        friendsSystem: 'Amis & Invitations',
        cloudDrive: 'Sauvegardes & Cloud',
        mailbox: 'Boîte aux lettres & Avis',
        installAppTitle: 'Installer comme application autonome',
        installAppDesc: 'Jeu hors-ligne et fenêtre indépendante pris en charge',
        publicUrlTitle: 'Lien web public (partage et aperçu)',
        copiedPublicUrl: 'URL copiée',
        copyPublicUrl: 'Copier l’URL publique',
        openPublicUrl: 'Ouvrir dans une nouvelle fenêtre',
        marketLocked: 'Boutique (Verrouillée en invité)',
        loginUnlock: 'Connexion requise',
        market: 'Boutique de Blocs',
        go: 'Ouvrir'
      },
      video: {
        heading: 'Vidéo et Graphismes',
        cameraPerspective: 'Point de vue caméra',
        viewModes: {
          first_person: 'Première personne',
          third_person_back: '3e personne (Dos)',
          third_person_front: '3e personne (Face)'
        },
        fov: 'Champ de vision (FOV)',
        fovStandard: 'Standard (75°)',
        renderDistance: 'Distance d’affichage',
        chunkUnit: 'Chunks',
        renderOptions: {
          d2: '2 Chunks (Rapide)',
          d3: '3 Chunks (Standard)',
          d4: '4 Chunks (Loin)',
          d5: '5 Chunks (Ultra)',
          d6: '6 Chunks (Horizon)'
        },
        viewBobbing: 'Mouvement de tête',
        viewBobbingDesc: 'Simule le balancement naturel en marchant',
        clouds: 'Ciel et Nuages 3D',
        cloudsDesc: 'Désactiver pour augmenter les FPS sur mobile',
        shadows: 'Ombres en temps réel',
        handLight: 'Lumière dynamique de torche'
      },
      audio: {
        heading: 'Audio et Intro',
        masterVolume: 'Volume principal',
        mute: 'Muet',
        bgm: 'Musique de fond (BGM)',
        bgmVolume: 'Volume musique',
        studioIntro: 'Animation de démarrage (Activée)',
        studioIntroDesc: 'Joue l’animation du logo Rickie-2015 au lancement',
        introAudio: 'Son de l’intro (Activé)',
        introAudioDesc: 'Joue les effets sonores durant l’animation de démarrage',
        introColor: 'Couleur de fond de l’intro',
        customColor: 'Perso',
        previewIntro: 'Aperçu'
      },
      language: {
        heading: 'Langue (Language)',
        subheading: 'Cliquez sur une langue ci-dessous pour changer instantanément les Paramètres et le Menu Principal.',
        currentLabel: 'Langue active',
        activeBadge: 'Utilisée',
        liveSyncTip: 'Menu Principal et Paramètres mis à jour en direct'
      },
      developer: {
        heading: 'Paramètres Développeur',
        showFps: 'Afficher les FPS en direct',
        showFpsDesc: 'Affiche le compteur d’images par seconde en haut à droite',
        fpsStatusTitle: 'État du compteur FPS',
        fpsOn: 'Activé',
        fpsOff: 'Désactivé',
        fpsLegendPrefix: 'Légende FPS en direct : ',
        fpsGood: '≥ 50 Fluide',
        fpsMid: '30–49 Correct',
        fpsHighLoad: '< 30 Charge élevée'
      }
    },
    sleep: {
      phaseFallingAsleep: 'Fermeture des yeux et endormissement…',
      phaseDreaming: 'Les étoiles défilent dans la nuit calme…',
      phaseDawnComing: 'L’aube dorée approche à l’horizon…',
      phaseWakingUp: 'Bonjour ! Vous êtes bien reposé',
      spawnSetHint: 'Point de réapparition défini · Dormez 10s jusqu’à l’aube',
      leaveBedBtn: 'Quitter le lit'
    },
    credits: {
      headerTitle: 'Rickie Piraté -2015 · CRÉDITS',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: 'POÈME DES ÉTOILES ET DES BLOCS',
      specialThanksTitle: 'REMERCIEMENTS SPÉCIAUX',
      specialThanksBody: 'Merci à chaque joueur qui bâtit des mondes, explore les ruines anciennes, les sanctuaires et les temples célestes souterrains !',
      resume: 'Reprendre',
      pause: 'Pause',
      restart: 'Début',
      muted: 'Muet',
      close: 'Fermer',
      footerHint: 'Maintenez clic ou [ESPACE] pour accélérer · Molette pour défiler · [ESC] fermer'
    }
  },
  de: {
    common: {
      on: 'EIN',
      off: 'AUS',
      open: 'Öffnen',
      back: 'Zurück',
      done: 'Fertig',
      selected: 'Aktiv'
    },
    pwa: {
      installed: 'Als App installiert',
      installOneClick: 'App installieren',
      mobileApk: 'Mobile App / APK',
      titleAttr: 'Als mobile App installieren / Android APK exportieren (Offline-fähig)',
      offlineBadge: 'Offline-Modus · Lokale Welten spielbar'
    },
    mainMenu: {
      topTitleOriginal: 'Raubkopie Rickie -2015 (Voxel 3D)',
      topTitleEdu: 'Raubkopie Rickie -2015 Education Edition',
      eduBadge: 'Bildung',
      guestMode: 'Gastmodus',
      ageSuffix: ' J.',
      guestLockedSuffix: 'Shop / Mehrspieler gesperrt',
      mailboxBtn: '📬 Postfach & Feedback',
      youtubeBtnPrefix: 'Offizieller Kanal',
      youtubeTitle: 'Zum offiziellen YouTube-Kanal von Rickie-2015',
      logoTitle: 'Rickie -2015 Edition',
      subtitleOriginal: 'VOXEL SANDBOX EDITION',
      subtitleEdu: '🎓 EDUCATION EDITION',
      playBtn: 'Spiel starten',
      playBtnEdu: 'Starten (Education)',
      eduLabBtn: '🎓 Bildungslabor & Tafel',
      marketBtn: '🛒 Block-Marktplatz',
      marketBtnLocked: 'Marktplatz (Im Gastmodus gesperrt)',
      marketLockedToast: '🔒 Der Marktplatz ist im Gastmodus gesperrt. Bitte anmelden.',
      skinsBtn: 'Skins',
      settingsBtn: 'Einstellungen',
      creditsBtn: '📜 Mitwirkende',
      bottomOriginal: 'Rickie -2015 Web Edition',
      bottomEdu: 'Rickie -2015 Education (Mit Welt verknüpft)',
      splashTexts: [
        'Echter Rickie -2015 Retro-Block-Stil!',
        'Cloud-Speicherstände mit Firebase & Google!',
        'Neues Postfach: Schreib direkt dem Entwickler!',
        'Voll optimierte Touch-Steuerung für Tablets!',
        'Spinnen, Endermen, Eisengolems & Spawn-Eier!',
        'Entdecke Wüsten, Schneegipfel & Sümpfe!',
        'Große Dörfer, Märkte & Untergrund-Tempel!',
        '2015 Retro-Feeling • 100% WebGL 3D Abenteuer!'
      ],
      eduSplashTexts: [
        'Rickie Education Edition: für Schulkonten!',
        'Neue 3D-Tafel & Whiteboard zum freien Zeichnen!',
        'Chemie, Block-Programmierung & Geometrie!',
        'Nahtlos mit deinen Standard-Welten verknüpft!'
      ],
      defaultLinkedWorldMainMenu: 'Hauptmenü (Bereit zum Spielen)',
      defaultLinkedWorldInGame: 'Rickie -2015 Welt'
    },
    settings: {
      title: 'Einstellungen',
      titleEdu: 'Einstellungen · Education',
      closeAria: 'Einstellungen schließen',
      navAria: 'Kategorien',
      saveAndQuit: 'Speichern & Beenden',
      tabs: {
        touch: 'Touch',
        controls: 'Tastatur/Maus',
        game: 'Spiel',
        profile: 'Profil',
        video: 'Grafik',
        audio: 'Audio & Intro',
        language: 'Sprache',
        developer: 'Entwickler'
      },
      touch: {
        heading: 'Touch- & Bewegungssteuerung',
        subheading: 'Wähle das Touch-Layout für die Spielwelt. Sofort wirksam.',
        schemes: {
          dpad: { title: 'Steuerkreuz', subtitle: 'Klassisches Steuerkreuz links; Tippen zum Nutzen / Halten zum Abbauen' },
          joystick_aim: { title: 'Joystick & Fadenkreuz', subtitle: 'Joystick links mit eigenen Tasten für Angriff / Bauen / Springen' },
          joystick_tap: { title: 'Joystick & Tippen', subtitle: 'Joystick links, Springen/Schleichen rechts, freies Tippen' }
        },
        touchModeLabel: 'Touch-Tasten anzeigen (Tablet / Mobil)',
        touchModeDescOn: 'Touch-Modus aktiv: Bildschirmtasten werden angezeigt',
        touchModeDescOff: 'Desktop-Modus: aktivieren, um Touch-Tasten anzuzeigen',
        buttonSize: 'Größe der Touch-Tasten',
        autoJump: 'Auto-Sprung',
        autoJumpDesc: 'Springt automatisch über 1 Block hohe Hindernisse',
        swapJumpSneak: 'Springen & Schleichen tauschen',
        swapJumpSneakDesc: 'Vertauscht die Position von Springen und Schleichen rechts',
        splitControls: 'Geteilte Steuerung (Fadenkreuz)',
        splitControlsDesc: 'Ziele mit dem Fadenkreuz und zeige eigene Aktionstasten'
      },
      controls: {
        heading: 'Tastatur & Maus',
        currentMode: 'Aktuelle Eingabemethode',
        modeTouch: 'Tablet / Mobil Touch',
        modeDesktop: 'PC Tastatur & Maus',
        mouseSensitivity: 'Mausempfindlichkeit',
        viewHelp: 'Steuerung & Rezepte ansehen'
      },
      game: {
        heading: 'Spieleinstellungen',
        worldActions: 'Welt-Aktionen & Modus',
        defaultGameMode: 'Spielmodus',
        creative: 'Kreativ',
        survival: 'Überleben',
        savedWorld: 'Gespeichert',
        saveWorld: 'Welt speichern',
        quitWorld: 'Speichern & Beenden',
        difficulty: 'Schwierigkeit',
        difficulties: {
          peaceful: 'Friedlich (Keine Monster)',
          easy: 'Leicht (Wenig Schaden)',
          normal: 'Normal (Klassisch)'
        },
        showCoords: 'Koordinaten anzeigen (F3)',
        showCoordsDesc: 'Zeigt die aktuelle X / Y / Z Position auf dem Bildschirm',
        autoJump: 'Auto-Sprung',
        autoJumpDesc: 'Klettert automatisch über einzelne Blockstufen',
        tutorialManual: 'Anfänger-Handbuch',
        eduActive: 'Education Edition aktiv',
        eduSwitch: 'Education Edition wechseln',
        linkedWorldPrefix: 'Verknüpfte Welt: ',
        scopeAdmin: 'Admin ({email}): frei zwischen Original und Education wechseln.',
        scopeEduOnly: 'Schulkonto auf Education Edition festgelegt. Normales Google-Konto für Original nutzen.',
        scopeGuestEdu: 'Gast unter 18 Jahren der Education Edition zugewiesen. Erwachsenenkonto entsperrt Original.',
        scopeGuestAdult: 'Erwachsener Gast in Original (Shop gesperrt). Anmelden zum Entsperren.',
        scopeAdult: 'Erwachsenenkonto in Original; Education erfordert ein Schulkonto.',
        adminChannel: 'Admin-Kanal: ',
        verifiedEduAccount: 'Verifiziertes Schulkonto: ',
        requireEduDomain: 'Benötigt @mail.edu.tw / @go.edu.tw / *.edu.tw',
        verifying: 'Prüfe...',
        switchEduAccount: 'Schulkonto wechseln',
        signInEduAccount: 'Mit Schulkonto anmelden',
        originalActive: '● Original (Aktiv)',
        switchToOriginal: 'Zu Original wechseln',
        unlockOriginalWithAccount: 'Für Original anmelden',
        eduModeActive: '● Education (Aktiv)',
        switchToEdu: 'Zu Education wechseln',
        switchToEduVerify: 'Zu Education (Prüfen)',
        openEduLab: 'Bildungslabor & Tafel öffnen'
      },
      profile: {
        heading: 'Profil & Konto',
        skinPrefix: 'Charakter-Skin: ',
        changeSkin: 'Ändern',
        achievements: 'Erfolge',
        view: 'Ansehen',
        accountCenterPrefix: 'Konto & Sicherheit',
        loggedInFallback: 'Angemeldet',
        eduSignInCenter: 'Schulkonto / Sicherheitszentrum',
        googleSignInCenter: 'Google-Login / Cloud-Speicher',
        manage: 'Verwalten',
        signIn: 'Anmelden',
        friendsSystem: 'Freunde & Welteinladungen',
        cloudDrive: 'Speicherstände & Cloud-Backup',
        mailbox: 'Postfach & Feedback',
        installAppTitle: 'Als eigenständige App installieren',
        installAppDesc: 'Unterstützt Offline-Einzelspieler & eigenes Fenster',
        publicUrlTitle: 'Öffentlicher Web-Link (zum Teilen)',
        copiedPublicUrl: 'URL kopiert',
        copyPublicUrl: 'Öffentliche URL kopieren',
        openPublicUrl: 'In neuem Fenster öffnen',
        marketLocked: 'Marktplatz (Im Gastmodus gesperrt)',
        loginUnlock: 'Zum Entsperren anmelden',
        market: 'Block-Marktplatz',
        go: 'Öffnen'
      },
      video: {
        heading: 'Grafik & Video',
        cameraPerspective: 'Kameraperspektive',
        viewModes: {
          first_person: 'Erste Person',
          third_person_back: 'Dritte (Hinten)',
          third_person_front: 'Dritte (Vorne)'
        },
        fov: 'Sichtfeld (FOV)',
        fovStandard: 'Standard (75°)',
        renderDistance: 'Sichtweite',
        chunkUnit: 'Chunks',
        renderOptions: {
          d2: '2 Chunks (Schnell)',
          d3: '3 Chunks (Standard)',
          d4: '4 Chunks (Weit)',
          d5: '5 Chunks (Ultra)',
          d6: '6 Chunks (Horizont)'
        },
        viewBobbing: 'Gehbewegung',
        viewBobbingDesc: 'Simuliert natürliches Wippen beim Laufen',
        clouds: 'Himmel & 3D-Wolken',
        cloudsDesc: 'Ausschalten für mehr FPS auf Mobilgeräten',
        shadows: 'Echtzeit-Schatten',
        handLight: 'Dynamisches Fackellicht in der Hand'
      },
      audio: {
        heading: 'Audio & Start-Intro',
        masterVolume: 'Gesamtlautstärke',
        mute: 'Stumm',
        bgm: 'Hintergrundmusik (BGM)',
        bgmVolume: 'Musiklautstärke',
        studioIntro: 'Start-Animation (Standard EIN)',
        studioIntroDesc: 'Zeigt die Rickie-2015 Logo-Animation beim Spielstart',
        introAudio: 'Intro-Soundeffekte (Standard EIN)',
        introAudioDesc: 'Spielt Soundeffekte während der Start-Animation',
        introColor: 'Intro-Hintergrundfarbe',
        customColor: 'Eigene',
        previewIntro: 'Vorschau'
      },
      language: {
        heading: 'Sprache (Language)',
        subheading: 'Wähle eine Sprache, um die Einstellungen und das Hauptmenü sofort umzustellen.',
        currentLabel: 'Aktuelle Sprache',
        activeBadge: 'Aktiv',
        liveSyncTip: 'Hauptmenü und Einstellungen werden live aktualisiert'
      },
      developer: {
        heading: 'Entwicklereinstellungen',
        showFps: 'Echtzeit-FPS anzeigen',
        showFpsDesc: 'Zeigt die aktuelle Bildrate (FPS) oben rechts an',
        fpsStatusTitle: 'FPS-Anzeigestatus',
        fpsOn: 'Aktiviert',
        fpsOff: 'Deaktiviert',
        fpsLegendPrefix: 'Live-FPS-Bewertung: ',
        fpsGood: '≥ 50 Flüssig',
        fpsMid: '30–49 Normal',
        fpsHighLoad: '< 30 Hohe Last'
      }
    },
    sleep: {
      phaseFallingAsleep: 'Augen schließen und einschlafen…',
      phaseDreaming: 'Sterne ziehen ruhig über den Nachthimmel…',
      phaseDawnComing: 'Die goldene Morgendämmerung naht…',
      phaseWakingUp: 'Guten Morgen! Ausgeruht erwacht',
      spawnSetHint: 'Spawnpunkt gesetzt · 10s schlafen bis zum klaren Morgen',
      leaveBedBtn: 'Bett verlassen'
    },
    credits: {
      headerTitle: 'Rickie -2015 · MITWIRKENDE',
      subtitleBadge: 'VOXEL SANDBOX · REMASTERED CREDITS',
      poemTitle: 'LIED DER STERNE & BLÖCKE',
      specialThanksTitle: 'BESONDERER DANK',
      specialThanksBody: 'Danke an alle Spieler, die Welten erschaffen, alte Ruinen, Schreine und unterirdische Himmelstempel entdecken!',
      resume: 'Weiter',
      pause: 'Pause',
      restart: 'Anfang',
      muted: 'Stumm',
      close: 'Schließen',
      footerHint: 'Klick oder [LEERTASTE] halten zum Vorspulen · Mausrad zum Scrollen · [ESC] schließen'
    }
  }
};

export function getTranslations(language?: AppLanguage): AppTranslations {
  if (language && language in TRANSLATIONS) {
    return TRANSLATIONS[language];
  }
  return TRANSLATIONS['zh-TW'];
}
