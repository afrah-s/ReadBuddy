import type { MoodId } from "./moods";
import type { ReadingLanguage } from "./readingHistory";

export interface UIStrings {
  // Header
  musicOn: string;
  musicOff: string;
  signOut: string;
  home: string;
  closeBook: string;

  // Dashboard hero
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroDescription: string;
  scanBookPage: string;
  uploadPhoto: string;
  continueReading: string;
  heroMicroTags: string;
  play: string;
  pause: string;
  readArrow: string;

  // Mood shelf
  chooseMoodTitle: string;
  readMoodStory: (moodLabel: string) => string;

  // Reading hub
  readingHubTitle: string;
  scanAndUpload: string;
  scanAndUploadSub: string;
  takePhoto: string;
  chooseFile: string;
  extractAndOpen: string;
  clear: string;
  readingPageLoader: string;
  myReadingStats: string;
  quizAccuracy: string;
  pagesRead: (count: number) => string;
  daysStreak: (count: number) => string;
  favoriteMood: string;
  recentSessions: string;
  resumePrefix: string;
  openPrefix: string;
  sampleStoryTag: string;
  samplePageTag: string;

  // Reader chrome
  chapters: [string, string, string, string];
  pageOfFour: (page: number) => string;
  previousPage: string;
  nextPage: string;
  readAlongTitle: (moodLabel: string) => string;
  ambientSyncNote: string;
  generateStoryAudio: string;
  generatingNarration: (moodLabel: string) => string;
  unableToGenerateAudio: string;
  pressPlayToReadAlong: (soundLabel: string) => string;
  scannedPhotoLabel: string;
  scannedEnglishNotice: string;
  translateAndReadInLang: string;

  // Page 2 Explain
  listenToStoryTitle: string;
  voiceMoodLabel: string;
  readOriginalBtn: (moodLabel: string) => string;
  storyAudioReady: string;
  needExplainedTitle: string;
  needExplainedSub: string;
  refresh: string;
  explainBtn: string;
  explainingLoader: string;
  summaryLabel: string;
  summaryAudioReady: string;
  readSummaryAloud: string;
  emotionSoundtrackTitle: (soundLabel: string) => string;
  emotionSoundtrackDesc: string;

  // Page 3 Recall
  recallTitle: string;
  recallSub: (maxSec: number) => string;
  listening: string;
  stopAndCheck: string;
  checkingRecall: string;
  recordAgain: string;
  startRecording: string;
  whatYouSaid: string;
  whatYouGotRight: string;
  worthRemembering: string;
  recallEmptyQuote: string;
  recallPoweredBy: string;

  // Page 4 Quiz
  quizTitle: string;
  quizSub: string;
  newQuiz: string;
  startQuiz: string;
  buildingQuiz: string;
  finalScore: string;
  tryAgain: string;
  questionOf: (current: number, total: number) => string;
  correct: string;
  notQuite: string;
  nextQuestion: string;
  seeScore: string;
  proofFromPage: string;

  // Mood names & captions
  moodShort: Record<MoodId, string>;
  moodSound: Record<MoodId, string>;
  moodVoice: Record<MoodId, string>;
  moodCue: Record<MoodId, string>;
  moodSceneCaption: Record<MoodId, string>;
  moodKinetic: Record<MoodId, [string, string, string]>;
}

export const UI_TEXT: Record<ReadingLanguage, UIStrings> = {
  en: {
    musicOn: "Music On",
    musicOff: "Music Off",
    signOut: "Sign out",
    home: "Home",
    closeBook: "Close book",

    heroTitleLine1: "Feel every",
    heroTitleLine2: "page",
    heroDescription:
      "Photograph any English book page and step into its atmosphere: narrated aloud with Sarvam voices, live ambient soundscapes, voice recall, and grounded quizzes in English, Kannada, or Hindi.",
    scanBookPage: "Scan a Book Page",
    uploadPhoto: "Upload Photo / PNG",
    continueReading: "Continue reading",
    heroMicroTags: "Immersive soundscapes · Sarvam narration · AI quizzes",
    play: "Play",
    pause: "Pause",
    readArrow: "Read →",

    chooseMoodTitle: "Choose your mood and story",
    readMoodStory: (m) => `Read ${m} Story →`,

    readingHubTitle: "Your reading hub",
    scanAndUpload: "Scan and upload",
    scanAndUploadSub: "Take a photo or upload a JPG / PNG",
    takePhoto: "Take Photo",
    chooseFile: "Choose File",
    extractAndOpen: "Extract & open book",
    clear: "Clear",
    readingPageLoader: "Reading page…",
    myReadingStats: "My reading stats",
    quizAccuracy: "Quiz accuracy",
    pagesRead: (n) => `${n} ${n === 1 ? "page" : "pages"} read`,
    daysStreak: (n) => `${n} ${n === 1 ? "day" : "days"} streak`,
    favoriteMood: "Favorite mood",
    recentSessions: "Recent sessions",
    resumePrefix: "Resume",
    openPrefix: "Open",
    sampleStoryTag: "Sample story",
    samplePageTag: "Sample page",

    chapters: ["1. Page", "2. Story & Listen", "3. Recall", "4. Quiz"],
    pageOfFour: (p) => `Page ${p} of 4`,
    previousPage: "← Previous page",
    nextPage: "Next page →",
    readAlongTitle: (m) => `Read Along (${m} voice)`,
    ambientSyncNote: "ambient music syncs on play",
    generateStoryAudio: "Generate story audio",
    generatingNarration: (m) => `Generating ${m} narration…`,
    unableToGenerateAudio: "Unable to generate audio",
    pressPlayToReadAlong: (s) => `Press play to read along with ${s}.`,
    scannedPhotoLabel: "Original scanned photo",
    scannedEnglishNotice:
      "This page was scanned in English. Generate a Kannada/Hindi audio version below.",
    translateAndReadInLang: "Generate audio in selected language",

    listenToStoryTitle: "Listen to the Story",
    voiceMoodLabel: "Voice mood",
    readOriginalBtn: (m) => `Read story aloud (${m} voice)`,
    storyAudioReady: "Story audio ready below",
    needExplainedTitle: "Need it explained simply in English?",
    needExplainedSub: "Optional 100–150 word summary using only this page.",
    refresh: "Refresh",
    explainBtn: "Explain simply in English",
    explainingLoader: "Explaining in English…",
    summaryLabel: "English summary",
    summaryAudioReady: "Summary audio ready",
    readSummaryAloud: "Read summary aloud",
    emotionSoundtrackTitle: (s) => `Emotion Soundtrack: ${s}`,
    emotionSoundtrackDesc:
      "Pressing play on the narrator automatically fades in a soft, ducked Web Audio soundscape underneath the voice. Use the floating sound button in the bottom-right corner to adjust volume or preview cues like knocks.",

    recallTitle: "Say What You Remember",
    recallSub: (max) => `Speak in English (up to ${max} seconds).`,
    listening: "Listening…",
    stopAndCheck: "Stop & check my answer",
    checkingRecall: "Listening & checking against the page…",
    recordAgain: "Record again",
    startRecording: "Start recording",
    whatYouSaid: "What you said",
    whatYouGotRight: "What you got right",
    worthRemembering: "Worth remembering",
    recallEmptyQuote:
      "Retelling a page in your own voice locks the story into memory.",
    recallPoweredBy: "Powered by Sarvam Saaras v4 + Sarvam 105B.",

    quizTitle: "Quick Quiz",
    quizSub: "3 comprehension questions in English with verbatim proof lines.",
    newQuiz: "New quiz",
    startQuiz: "Start 3-question quiz",
    buildingQuiz: "Building quiz in English…",
    finalScore: "Final Score",
    tryAgain: "Try again",
    questionOf: (c, t) => `Question ${c} of ${t}`,
    correct: "Correct!",
    notQuite: "Not quite.",
    nextQuestion: "Next question",
    seeScore: "See score",
    proofFromPage: "Proof from page",

    moodShort: {
      horror: "Horror",
      mystery: "Mystery",
      adventure: "Adventure",
      warm: "Warm",
      calm: "Study",
    },
    moodSound: {
      horror: "Eerie drone & wind",
      mystery: "Midnight rain & pulse",
      adventure: "Starlit wind & shimmer",
      warm: "Warm hearth chords",
      calm: "Soft focus tone",
    },
    moodVoice: {
      horror: "Slow dramatic whisper-cadence",
      mystery: "Measured suspenseful storyteller",
      adventure: "Bright, lively narrator pace",
      warm: "Gentle, heartfelt storyteller",
      calm: "Clear, steady study narration",
    },
    moodCue: {
      horror: "Play knocks",
      mystery: "Play suspense cue",
      adventure: "Play wonder chime",
      warm: "Play gentle chord",
      calm: "Play soft tone",
    },
    moodSceneCaption: {
      horror: "2:14 a.m. · Crimson mist curls from the cracked closet door",
      mystery: "October rain · A solitary brass lantern glows over cobblestones",
      adventure: "Hillside breeze · The compass locks onto the mist ridge",
      warm: "Monsoon afternoon · Steaming tea beside a worn notebook",
      calm: "Mountain snowmelt · Rivers carve meanders and fertile plains",
    },
    moodKinetic: {
      horror: ["Knock.", "Knock.", "Knock."],
      mystery: ["Clue.", "Silence.", "Truth."],
      adventure: ["Beyond.", "Rise.", "Discover."],
      warm: ["Listen.", "Breathe.", "Remember."],
      calm: ["Focus.", "Read.", "Recall."],
    },
  },

  kn: {
    musicOn: "ಸಂಗೀತ ಆನ್",
    musicOff: "ಸಂಗೀತ ಆಫ್",
    signOut: "ಸೈನ್ ಔಟ್",
    home: "ಮುಖಪುಟ",
    closeBook: "ಪುಸ್ತಕ ಮುಚ್ಚಿ",

    heroTitleLine1: "ಪ್ರತಿ ಪುಟವನ್ನು",
    heroTitleLine2: "ಅನುಭವಿಸಿ",
    heroDescription:
      "ಯಾವುದೇ ಪುಸ್ತಕದ ಪುಟದ ಫೋಟೋ ತೆಗೆದು ಅದರ ಭಾವನಾತ್ಮಕ ಜಗತ್ತಿಗೆ ಪ್ರವೇಶಿಸಿ: ಸರ್ವಮ್ ಧ್ವನಿಯಲ್ಲಿ ಕಥೆ ಕೇಳಿ, ಹಿನ್ನೆಲೆ ಸಂಗೀತ, ಧ್ವನಿ ಸ್ಮರಣೆ ಮತ್ತು ಕನ್ನಡದಲ್ಲೇ ರಸಪ್ರಶ್ನೆ ಪಡೆಯಿರಿ.",
    scanBookPage: "ಪುಟವನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    uploadPhoto: "ಫೋಟೋ / PNG ಅಪ್‌ಲೋಡ್",
    continueReading: "ಓದುವುದನ್ನು ಮುಂದುವರಿಸಿ",
    heroMicroTags: "ಭಾವನಾತ್ಮಕ ಸಂಗೀತ · ಸರ್ವಮ್ ಧ್ವನಿ · AI ರಸಪ್ರಶ್ನೆ",
    play: "ಪ್ಲೇ",
    pause: "ವಿರಾಮ",
    readArrow: "ಓದಿ →",

    chooseMoodTitle: "ನಿಮ್ಮ ಭಾವನೆ ಮತ್ತು ಕಥೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    readMoodStory: (m) => `${m} ಕಥೆ ಓದಿ →`,

    readingHubTitle: "ನಿಮ್ಮ ಓದುವ ಕೇಂದ್ರ",
    scanAndUpload: "ಸ್ಕ್ಯಾನ್ & ಅಪ್‌ಲೋಡ್",
    scanAndUploadSub: "ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ JPG / PNG ಆಯ್ಕೆಮಾಡಿ",
    takePhoto: "ಫೋಟೋ ತೆಗೆಯಿರಿ",
    chooseFile: "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ",
    extractAndOpen: "ಪಠ್ಯ ತೆಗೆದು ಪುಸ್ತಕ ತೆರೆಯಿರಿ",
    clear: "ಅಳಿಸಿ",
    readingPageLoader: "ಪುಟ ಓದಲಾಗುತ್ತಿದೆ…",
    myReadingStats: "ನನ್ನ ಓದುವ ಅಂಕಿಅಂಶ",
    quizAccuracy: "ರಸಪ್ರಶ್ನೆ ನಿಖರತೆ",
    pagesRead: (n) => `${n} ಪುಟಗಳನ್ನು ಓದಿದ್ದೀರಿ`,
    daysStreak: (n) => `${n} ದಿನಗಳ ನಿರಂತರ ಓದು`,
    favoriteMood: "ನೆಚ್ಚಿನ ಭಾವನೆ",
    recentSessions: "ಇತ್ತೀಚಿನ ಓದುಗಳು",
    resumePrefix: "ಮತ್ತೆ ಓದಿ:",
    openPrefix: "ತೆರೆಯಿರಿ:",
    sampleStoryTag: "ಮಾದರಿ ಕಥೆ",
    samplePageTag: "ಮಾದರಿ ಪುಟ",

    chapters: ["1. ಪುಟ", "2. ಕಥೆ & ಆಡಿಯೋ", "3. ಸ್ಮರಣೆ", "4. ರಸಪ್ರಶ್ನೆ"],
    pageOfFour: (p) => `ಪುಟ ${p} / 4`,
    previousPage: "← ಹಿಂದಿನ ಪುಟ",
    nextPage: "ಮುಂದಿನ ಪುಟ →",
    readAlongTitle: (m) => `ಜೊತೆಗೆ ಕೇಳಿ (${m} ಧ್ವನಿ)`,
    ambientSyncNote: "ಪ್ಲೇ ಮಾಡಿದಾಗ ಸಂಗೀತ ತಾನೇ ಆರಂಭವಾಗುತ್ತದೆ",
    generateStoryAudio: "ಕನ್ನಡ ಆಡಿಯೋ ತಯಾರಿಸಿ",
    generatingNarration: (m) => `${m} ಕನ್ನಡ ಧ್ವನಿ ತಯಾರಿಸಲಾಗುತ್ತಿದೆ…`,
    unableToGenerateAudio: "ಆಡಿಯೋ ತಯಾರಿಸಲು ಆಗಲಿಲ್ಲ",
    pressPlayToReadAlong: (s) => `${s} ಜೊತೆಗೆ ಕೇಳಲು ಪ್ಲೇ ಒತ್ತಿ.`,
    scannedPhotoLabel: "ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ಮೂಲ ಫೋಟೋ",
    scannedEnglishNotice:
      "ಈ ಪುಟವನ್ನು ಇಂಗ್ಲಿಷ್‌ನಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಲಾಗಿದೆ. ಕನ್ನಡದಲ್ಲಿ ಕೇಳಲು ಪುಟ 2ರಲ್ಲಿ ಸಾರಾಂಶ ತಯಾರಿಸಿ.",
    translateAndReadInLang: "ಕನ್ನಡದಲ್ಲಿ ಆಡಿಯೋ ತಯಾರಿಸಿ",

    listenToStoryTitle: "ಕಥೆಯನ್ನು ಕೇಳಿ",
    voiceMoodLabel: "ಧ್ವನಿಯ ಶೈಲಿ",
    readOriginalBtn: (m) => `ಕನ್ನಡದಲ್ಲೇ ಕಥೆ ಕೇಳಿ (${m} ಧ್ವನಿ)`,
    storyAudioReady: "ಕನ್ನಡ ಆಡಿಯೋ ಕೆಳಗೆ ಸಿದ್ಧವಿದೆ",
    needExplainedTitle: "ಕನ್ನಡದಲ್ಲಿ ಸರಳವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಬೇಕೆ?",
    needExplainedSub: "ಈ ಪುಟದ ಆಧಾರದ ಮೇಲೆ 100–150 ಪದಗಳ ಸರಳ ವಿವರಣೆ.",
    refresh: "ಮತ್ತೆ ತಯಾರಿಸಿ",
    explainBtn: "ಕನ್ನಡದಲ್ಲಿ ಸರಳವಾಗಿ ವಿವರಿಸಿ",
    explainingLoader: "ಕನ್ನಡದಲ್ಲಿ ವಿವರಣೆ ತಯಾರಿಸಲಾಗುತ್ತಿದೆ…",
    summaryLabel: "ಕನ್ನಡ ಸಾರಾಂಶ",
    summaryAudioReady: "ಸಾರಾಂಶದ ಆಡಿಯೋ ಸಿದ್ಧ",
    readSummaryAloud: "ಸಾರಾಂಶವನ್ನು ಕೇಳಿ",
    emotionSoundtrackTitle: (s) => `ಹಿನ್ನೆಲೆ ಸಂಗೀತ: ${s}`,
    emotionSoundtrackDesc:
      "ನಿರೂಪಕ ಆಡಿಯೋ ಪ್ಲೇ ಮಾಡಿದಾಗ ಹಿನ್ನೆಲೆ ಸಂಗೀತ ತಾನಾಗಿಯೇ ಮೃದುವಾಗಿ ಶುರುವಾಗುತ್ತದೆ. ಕೆಳಗಿನ ಬಲಭಾಗದ ಧ್ವನಿ ಬಟನ್ ಮೂಲಕ ವಾಲ್ಯೂಮ್ ಅಥವಾ ಸೌಂಡ್ ಎಫೆಕ್ಟ್ ಪರೀಕ್ಷಿಸಿ.",

    recallTitle: "ನಿಮಗೆ ನೆನಪಿರುವುದನ್ನು ಹೇಳಿ",
    recallSub: (max) => `ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ (${max} ಸೆಕೆಂಡುಗಳವರೆಗೆ).`,
    listening: "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ…",
    stopAndCheck: "ನಿಲ್ಲಿಸಿ & ಪರೀಕ್ಷಿಸಿ",
    checkingRecall: "ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಪುಟದೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತಿದೆ…",
    recordAgain: "ಮತ್ತೆ ರೆಕಾರ್ಡ್ ಮಾಡಿ",
    startRecording: "ರೆಕಾರ್ಡಿಂಗ್ ಆರಂಭಿಸಿ",
    whatYouSaid: "ನೀವು ಹೇಳಿದ್ದು",
    whatYouGotRight: "ನೀವು ಸರಿಯಾಗಿ ಹೇಳಿದ್ದು",
    worthRemembering: "ನೆನಪಿಡಬೇಕಾದ ಅಂಶಗಳು",
    recallEmptyQuote: "ಕಥೆಯನ್ನು ನಿಮ್ಮ ಧ್ವನಿಯಲ್ಲಿ ಮತ್ತೆ ಹೇಳುವುದರಿಂದ ಅದು ಚೆನ್ನಾಗಿ ನೆನಪಿನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.",
    recallPoweredBy: "ಸರ್ವಮ್ Saaras v4 + Sarvam 105B ನಿಂದ ಚಾಲಿತ.",

    quizTitle: "ತ್ವರಿತ ರಸಪ್ರಶ್ನೆ",
    quizSub: "ಪುಟದ ಸಾಕ್ಷ್ಯ ವಾಕ್ಯಗಳೊಂದಿಗೆ ಕನ್ನಡದಲ್ಲಿ 3 ಪ್ರಶ್ನೆಗಳು.",
    newQuiz: "ಹೊಸ ರಸಪ್ರಶ್ನೆ",
    startQuiz: "3 ಪ್ರಶ್ನೆಗಳ ರಸಪ್ರಶ್ನೆ ಆರಂಭಿಸಿ",
    buildingQuiz: "ಕನ್ನಡದಲ್ಲಿ ರಸಪ್ರಶ್ನೆ ತಯಾರಿಸಲಾಗುತ್ತಿದೆ…",
    finalScore: "ಅಂತಿಮ ಅಂಕ",
    tryAgain: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    questionOf: (c, t) => `ಪ್ರಶ್ನೆ ${c} / ${t}`,
    correct: "ಸರಿ ಉತ್ತರ!",
    notQuite: "ಸ್ವಲ್ಪ ತಪ್ಪಾಗಿದೆ.",
    nextQuestion: "ಮುಂದಿನ ಪ್ರಶ್ನೆ",
    seeScore: "ಅಂಕ ನೋಡಿ",
    proofFromPage: "ಪುಟದ ಸಾಕ್ಷ್ಯ",

    moodShort: {
      horror: "ಭಯಾನಕ",
      mystery: "ರಹಸ್ಯ",
      adventure: "ಸಾಹಸ",
      warm: "ಭಾವನಾತ್ಮಕ",
      calm: "ಅಧ್ಯಯನ",
    },
    moodSound: {
      horror: "ಭಯಾನಕ ಗಾಳಿ & ಪ್ರತಿಧ್ವನಿ",
      mystery: "ಮಧ್ಯರಾತ್ರಿ ಮಳೆ & ತಾಳ",
      adventure: "ನಕ್ಷತ್ರ ಗಾಳಿ & ಮಿನುಗು",
      warm: "ಬೆಚ್ಚಗಿನ ಮಧುರ ಸ್ವರಗಳು",
      calm: "ಶಾಂತ ಏಕಾಗ್ರತೆ ಧ್ವನಿ",
    },
    moodVoice: {
      horror: "ನಿಧಾನವಾದ ನಾಟಕೀಯ ಭಯಾನಕ ಧ್ವನಿ",
      mystery: "ಕುತೂಹಲ ಮೂಡಿಸುವ ನಿರೂಪಣೆ",
      adventure: "ಚೈತನ್ಯದಾಯಕ ಸಾಹಸ ನಿರೂಪಣೆ",
      warm: "ಮೃದುವಾದ ಹೃದಯಸ್ಪರ್ಶಿ ಧ್ವನಿ",
      calm: "ಸ್ಪಷ್ಟ ಮತ್ತು ಶಾಂತ ಅಧ್ಯಯನ ಧ್ವನಿ",
    },
    moodCue: {
      horror: "ಬಾಗಿಲು ತಟ್ಟುವ ಶಬ್ದ",
      mystery: "ರಹಸ್ಯ ಶಬ್ದ ಕೇಳಿ",
      adventure: "ಸಾಹಸ ಸ್ವರ ಕೇಳಿ",
      warm: "ಮೃದು ಸ್ವರ ಕೇಳಿ",
      calm: "ಶಾಂತ ಸ್ವರ ಕೇಳಿ",
    },
    moodSceneCaption: {
      horror: "ರಾತ್ರಿ 2:14 · ಕಪಾಟಿನ ಬಾಗಿಲಿನಿಂದ ಕೆಂಪು ಹೊಗೆ",
      mystery: "ಅಕ್ಟೋಬರ್ ಮಳೆ · ಕಲ್ಲುಹಾಸಿನ ಬೀದಿಯಲ್ಲಿ ಒಂಟಿ ಲಾಂಟೀನ್",
      adventure: "ಬೆಟ್ಟದ ಗಾಳಿ · ಮಂಜಿನ ಶಿಖರದತ್ತ ದಿಕ್ಸೂಚಿ",
      warm: "ಮಳೆಗಾಲದ ಸಂಜೆ · ಬಿಸಿ ಏಲಕ್ಕಿ ಚಹಾ ಮತ್ತು ಪುಸ್ತಕ",
      calm: "ಹಿಮದ ಕರಗುವಿಕೆ · ಕಣಿವೆಗಳನ್ನು ಕೆತ್ತುವ ನದಿಗಳು",
    },
    moodKinetic: {
      horror: ["ಠಕ್.", "ಠಕ್.", "ಠಕ್."],
      mystery: ["ಸುಳಿವು.", "ಮೌನ.", "ಸತ್ಯ."],
      adventure: ["ಮುಂದೆ.", "ಏಳಿ.", "ಅನ್ವೇಷಿಸಿ."],
      warm: ["ಕೇಳಿ.", "ಉಸಿರಾಡಿ.", "ನೆನಪಿಡಿ."],
      calm: ["ಗಮನ.", "ಓದು.", "ಸ್ಮರಣೆ."],
    },
  },

  hi: {
    musicOn: "संगीत चालू",
    musicOff: "संगीत बंद",
    signOut: "साइन आउट",
    home: "होम",
    closeBook: "किताब बंद करें",

    heroTitleLine1: "हर पन्ने को",
    heroTitleLine2: "महसूस करें",
    heroDescription:
      "किसी भी किताब के पन्ने की फोटो लें और उसकी दुनिया में उतरें: सर्वम आवाज़ में कहानी सुनें, जीवंत संगीत, वॉइस रीकॉल और हिन्दी में सटीक क्विज़।",
    scanBookPage: "पन्ना स्कैन करें",
    uploadPhoto: "फोटो / PNG अपलोड",
    continueReading: "आगे पढ़ें",
    heroMicroTags: "जीवंत संगीत · सर्वम आवाज़ · AI क्विज़",
    play: "चलाएँ",
    pause: "रोकें",
    readArrow: "पढ़ें →",

    chooseMoodTitle: "अपना मूड और कहानी चुनें",
    readMoodStory: (m) => `${m} कहानी पढ़ें →`,

    readingHubTitle: "आपका रीडिंग हब",
    scanAndUpload: "स्कैन और अपलोड",
    scanAndUploadSub: "फोटो लें या JPG / PNG चुनें",
    takePhoto: "फोटो लें",
    chooseFile: "फ़ाइल चुनें",
    extractAndOpen: "टेक्स्ट निकालकर किताब खोलें",
    clear: "हटाएँ",
    readingPageLoader: "पन्ना पढ़ा जा रहा है…",
    myReadingStats: "मेरे पढ़ने के आँकड़े",
    quizAccuracy: "क्विज़ सटीकता",
    pagesRead: (n) => `${n} ${n === 1 ? "पन्ना" : "पन्ने"} पढ़े`,
    daysStreak: (n) => `${n} दिन की स्ट्रीक`,
    favoriteMood: "पसंदीदा मूड",
    recentSessions: "हाल की कहानियाँ",
    resumePrefix: "फिर से पढ़ें:",
    openPrefix: "खोलें:",
    sampleStoryTag: "नमूना कहानी",
    samplePageTag: "नमूना पन्ना",

    chapters: ["1. पन्ना", "2. कहानी & ऑडियो", "3. याद दोहराएँ", "4. क्विज़"],
    pageOfFour: (p) => `पन्ना ${p} / 4`,
    previousPage: "← पिछला पन्ना",
    nextPage: "अगला पन्ना →",
    readAlongTitle: (m) => `साथ में सुनें (${m} आवाज़)`,
    ambientSyncNote: "चलाते ही संगीत अपने आप जुड़ जाएगा",
    generateStoryAudio: "हिन्दी ऑडियो बनाएँ",
    generatingNarration: (m) => `${m} हिन्दी आवाज़ तैयार हो रही है…`,
    unableToGenerateAudio: "ऑडियो तैयार नहीं हो सका",
    pressPlayToReadAlong: (s) => `${s} के साथ सुनने के लिए प्ले दबाएँ।`,
    scannedPhotoLabel: "स्कैन की गई असली फोटो",
    scannedEnglishNotice:
      "यह पन्ना अंग्रेज़ी से स्कैन हुआ है। हिन्दी में सुनने के लिए पन्ना 2 पर सारांश बनाएँ।",
    translateAndReadInLang: "हिन्दी में ऑडियो बनाएँ",

    listenToStoryTitle: "कहानी सुनें",
    voiceMoodLabel: "आवाज़ का अंदाज़",
    readOriginalBtn: (m) => `हिन्दी में पूरी कहानी सुनें (${m} आवाज़)`,
    storyAudioReady: "हिन्दी ऑडियो नीचे तैयार है",
    needExplainedTitle: "क्या सरल हिन्दी में समझना है?",
    needExplainedSub: "सिर्फ़ इसी पन्ने पर आधारित 100–150 शब्दों का सरल सारांश।",
    refresh: "ताज़ा करें",
    explainBtn: "सरल हिन्दी में समझाएँ",
    explainingLoader: "हिन्दी में व्याख्या तैयार हो रही है…",
    summaryLabel: "हिन्दी सारांश",
    summaryAudioReady: "सारांश ऑडियो तैयार",
    readSummaryAloud: "सारांश सुनें",
    emotionSoundtrackTitle: (s) => `बैकग्राउंड संगीत: ${s}`,
    emotionSoundtrackDesc:
      "आवाज़ चलाते ही बैकग्राउंड संगीत अपने आप धीरे-धीरे सुनाई देने लगता है। नीचे दाएँ कोने के बटन से वॉल्यूम या साउंड इफेक्ट बदलें।",

    recallTitle: "जो याद रहा वह बोलें",
    recallSub: (max) => `हिन्दी में बोलें (अधिकतम ${max} सेकंड)।`,
    listening: "सुन रहा है…",
    stopAndCheck: "रोकें & जाँचें",
    checkingRecall: "आपकी बात को पन्ने से मिलाया जा रहा है…",
    recordAgain: "फिर रिकॉर्ड करें",
    startRecording: "रिकॉर्डिंग शुरू करें",
    whatYouSaid: "आपने कहा",
    whatYouGotRight: "आपने सही याद रखा",
    worthRemembering: "याद रखने योग्य बातें",
    recallEmptyQuote: "अपनी आवाज़ में कहानी दोहराने से वह लंबे समय तक याद रहती है।",
    recallPoweredBy: "सर्वम Saaras v4 + Sarvam 105B द्वारा संचालित।",

    quizTitle: "त्वरित क्विज़",
    quizSub: "पन्ने के सटीक प्रमाण के साथ हिन्दी में 3 प्रश्न।",
    newQuiz: "नया क्विज़",
    startQuiz: "3 प्रश्नों का क्विज़ शुरू करें",
    buildingQuiz: "हिन्दी में क्विज़ बन रहा है…",
    finalScore: "अंतिम स्कोर",
    tryAgain: "फिर प्रयास करें",
    questionOf: (c, t) => `प्रश्न ${c} / ${t}`,
    correct: "बिल्कुल सही!",
    notQuite: "थोड़ा चूक गए।",
    nextQuestion: "अगला प्रश्न",
    seeScore: "स्कोर देखें",
    proofFromPage: "पन्ने से प्रमाण",

    moodShort: {
      horror: "डरावनी",
      mystery: "रहस्य",
      adventure: "रोमांच",
      warm: "भावनात्मक",
      calm: "अध्ययन",
    },
    moodSound: {
      horror: "डरावनी गूँज & हवा",
      mystery: "आधी रात की बारिश & धड़कन",
      adventure: "तारों भरी हवा & चमक",
      warm: "गुनगुनी मधुर धुनें",
      calm: "शांत एकाग्रता धुन",
    },
    moodVoice: {
      horror: "धीमी नाटकीय डरावनी आवाज़",
      mystery: "सस्पेंस से भरी कहानी सुनाने की शैली",
      adventure: "ऊर्जावान रोमांचक आवाज़",
      warm: "कोमल, आत्मीय आवाज़",
      calm: "साफ़ और शांत अध्ययन आवाज़",
    },
    moodCue: {
      horror: "दस्तक सुनें",
      mystery: "सस्पेंस धुन सुनें",
      adventure: "रोमांचक धुन सुनें",
      warm: "मधुर स्वर सुनें",
      calm: "शांत स्वर सुनें",
    },
    moodSceneCaption: {
      horror: "रात 2:14 · खुली अलमारी से लाल धुआँ उठ रहा है",
      mystery: "अक्टूबर की बारिश · पत्थरों पर चमकता अकेला लैंटर्न",
      adventure: "पहाड़ी हवा · कोहरे वाली चोटी की ओर कम्पास",
      warm: "मानसून की शाम · भाप उठती चाय और खुली नोटबुक",
      calm: "पहाड़ों की बर्फ़ · घाटियाँ बनाती बहती नदियाँ",
    },
    moodKinetic: {
      horror: ["ठक.", "ठक.", "ठक."],
      mystery: ["सुराग.", "खामोशी.", "सच."],
      adventure: ["आगे.", "उठो.", "खोजो."],
      warm: ["सुनो.", "साँस लो.", "याद रखो."],
      calm: ["ध्यान.", "पढ़ो.", "दोहराओ."],
    },
  },
};
