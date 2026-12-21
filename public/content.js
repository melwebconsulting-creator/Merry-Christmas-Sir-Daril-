/**
 * =====================================================================
 *  THE CHRISTMAS STARLIGHT EXPRESS — EDITABLE CONTENT FILE
 * =====================================================================
 *
 *  HOW TO EDIT THIS FILE:
 *  1. Change any text inside the quotation marks " ... "
 *  2. Keep the commas (,) at the end of each line and the quotes intact.
 *  3. To ADD a new paragraph to a letter, add a new quoted line with a
 *     comma, like this:
 *       "First paragraph.",
 *       "Second paragraph.",
 *       "Third paragraph.",
 *  4. To REMOVE a paragraph, simply delete that entire line.
 *  5. Save this file and upload it to GitHub — the website updates
 *     automatically with your new text! (No browser edit mode needed.)
 *
 *  NOTE: If you want an apostrophe inside double quotes, just type it
 *  normally (for example: "your students' journey").
 * =====================================================================
 */

window.STORY_CONTENT = {

  // -------------------------------------------------------------------
  // SECTION 1: WEBSITE TITLE, TEACHER'S NAME, SIGNATURE & CREDIT
  // -------------------------------------------------------------------
  siteTitle: "The Christmas Starlight Express",
  siteDescription:
    "A little Christmas and New Year surprise for Sir Daril Formanes, with heartfelt letters and wishes.",
  teacherName: "Sir Daril Formanes",
  signature: "Your Student, Emelyn! ♡",
  footerCredit: "Made by Emelyn Yase",

  // -------------------------------------------------------------------
  // SECTION 2: LOADING SCREEN & INTERFACE LABELS
  // -------------------------------------------------------------------
  loadingMessage: "Preparing a special delivery...",
  musicButtonPlayLabel: "Play Music",
  musicTitle: "Star Ng Pasko",
  chaptersMenuTitle: "Pages",
  defaultCloseLabel: "Close Message",

  // Background music file paths
  music: {
    primaryTrack: "./assets/audio/star-ng-pasko.m4a",
    fallbackTrack: "./assets/aistudio/melsic8_-_7680522081469009159_359d358f.mp4",
  },

  // Decorative text on the 3D scene props
  sceneProps: {
    postOfficeSign: "STARLIGHT POST",
    snowGlobePlaque: "Christmas · 2027",
  },

  // -------------------------------------------------------------------
  // SECTION 3: PAGE LIST
  // -------------------------------------------------------------------
  chapters: [
    { id: "opening", shortLabel: "Opening", chapterTitle: "A Letter from the Stars" },
    { id: "post-office", shortLabel: "Post Office", chapterTitle: "The Christmas Post Office" },
    { id: "letters", shortLabel: "Letters", chapterTitle: "The Three Magical Letters" },
    { id: "wishing-tree", shortLabel: "Wishing Tree", chapterTitle: "The Wishing Tree" },
    { id: "snow-globe", shortLabel: "Snow Globe", chapterTitle: "The Christmas Magic Moment" },
    { id: "midnight-clock", shortLabel: "Midnight", chapterTitle: "The Transition to 2027" },
    { id: "fireworks", shortLabel: "Fireworks", chapterTitle: "The Fireworks Finale" },
    { id: "final-letter", shortLabel: "Final Note", chapterTitle: "The Final Letter" },
  ],

  // Navigation hints
  tapHints: {
    postOfficeBeforeOpen: "Could you please tap the mailbox · or tap sky to continue, sir?",
    postOfficeAfterOpen: "Tap anywhere to continue",
    letters: "Open each letter · Tap outside to continue",
    wishingTree: "Tap an ornament · or tap sky to continue",
    snowGlobeBeforeShake: "Tap the globe to shake · Tap sky to continue",
    snowGlobeAfterShake: "Tap globe to shake again · Tap sky to continue",
    midnightBeforeStrike: "Tap anywhere to strike midnight",
    midnightAfterStrike: "Tap anywhere for the fireworks finale",
    fireworks: "Tap sky for golden fireworks",
  },

  // -------------------------------------------------------------------
  // SECTION 4: OPENING — A LETTER FROM THE STARS
  // -------------------------------------------------------------------
  opening: {
    envelopeCardLabel: "For You",
    smallText: "Some letters are too special to be delivered by ordinary mail...",
    heading: "Hello, Sir Daril! Merry Christmas and an Early Happy New Year, po!",
    supportingText:
      "This holiday season, a little Christmas magic has something special waiting for you.",
    recipient: "Prepared especially for {TEACHER}",
    buttonLabel: "Open Your Special Delivery",
    openingStateLabel: "Unsealing Your Story...",
  },

  // -------------------------------------------------------------------
  // SECTION 5: THE CHRISTMAS POST OFFICE
  // -------------------------------------------------------------------
  postOffice: {
    eyebrow: "",
    title: "The Christmas Post Office",
    prompt: "Select the vintage golden mailbox to receive your first Christmas message.",
    buttonLabel: "Open the Mailbox",
    reopenButtonLabel: "Reopen Mailbox Message",
    messageTitle: "A Little Message of Appreciation",
    salutation: "Dear {TEACHER},",
    paragraphs: [
      "Hello, Sir Daril! Thank you so much po for teaching us, we really appreciate the time and effort you put into teaching us. Galing n'yo po magturo, Sir, and it’s easy to see how much you know and how well you share that knowledge with your students. Thank you for making your lessons worth listening to and for sharing what you know with us.",
    ],
  },

  // -------------------------------------------------------------------
  // SECTION 6: THE THREE MAGICAL LETTERS
  // -------------------------------------------------------------------
  lettersSection: {
    eyebrow: "",
    title: "The Three Magical Letters",
    prompt: "Could you please Select each envelope po to unfold its message. You may close and reopen them at any time.",
    openedLabel: "Opened",
    sealedLabel: "Sealed",
    readAgainLabel: "Read again",
    unfoldLabel: "Unfold letter",
    foldButtonLabel: "Fold Letter",
  },

  letters: [

    // --- LETTER ONE: APPRECIATION ---
    {
      id: "appreciation",
      label: "Letter One",
      title: "A Little Thank You",
      theme: "ivory",
      waxInitial: "D",
      salutation: "Dear {TEACHER},",
      paragraphs: [
        "Even though you came from the main campus as our instructor, you made the time we had in class meaningful. We appreciate how you explain the lessons and share your knowledge with us. Ang galing n’yo po magturo, Sir, and we can tell that you really know your subject.",
        "Thank you for being patient with us and for making the lessons easier to understand. We learned a lot from you, and we're glad we had the chance to be your students.",
      ],
      closing: "With sincere appreciation,",
    },

    // --- LETTER TWO: CHRISTMAS WISH ---
    {
      id: "christmas-wish",
      label: "Letter Two",
      title: "A Christmas Wish",
      theme: "burgundy",
      waxInitial: "★",
      salutation: "Warmest Christmas Wishes,",
      paragraphs: [
        "Merry Christmas, Sir! Sana maging masaya at peaceful ang holiday season ninyo. I hope you get enough time to rest, spend time with the people you love, and enjoy the things that make you happy.",
        "Deserve n’yo rin po ng pahinga after all the hard work. Wishing you a Christmas full of good food, laughter, and little moments that make you smile.",
      ],
      closing: "Merry Christmas,",
    },

    // --- LETTER THREE: NEW YEAR NOTE ---
    {
      id: "new-year",
      label: "Letter Three",
      title: "Here's to a Brighter 2027",
      theme: "midnight",
      waxInitial: "27",
      salutation: "Dear Sir Daril,",
      paragraphs: [
        "As we welcome 2027, I hope the year brings you good health, happiness, and more opportunities to do the things you love. Sana mas marami pa kayong ma-achieve this coming year, and may all your hard work pay off.",
        "Thank you again for sharing your knowledge with us, Sir. Wishing you a year filled with good memories, success, and reasons to be proud.",
      ],
      closing: "Here is to 2027,",
    },
  ],

  // -------------------------------------------------------------------
  // SECTION 7: THE WISHING TREE
  // -------------------------------------------------------------------
  wishingTree: {
    eyebrow: "",
    title: "The Wishing Tree",
    prompt: "Hover and select any ornament on the tree to reveal a hidden wish.",
    wishButtonPrefix: "Wish",
    keepWishButton: "Keep This Wish",
    wishes: [
      {
        id: "ornament-1",
        label: "Wish One",
        colorName: "",
        hex: "#9e1f3a",
        wish: "May happiness find you in unexpected ways, Sir.",
      },
      {
        id: "ornament-2",
        label: "Wish Two",
        colorName: "",
        hex: "#d9ac52",
        wish: "Thank you for inspiring others through your knowledge and dedication po, Sir!",
      },
      {
        id: "ornament-3",
        label: "Wish Three",
        colorName: "",
        hex: "#edd6a7",
        wish: "May your hard work be rewarded with even greater opportunities.",
      },
      {
        id: "ornament-4",
        label: "Wish Four",
        colorName: "",
        hex: "#2b4c8c",
        wish: "Wishing you peace, good health, and plenty of time to rest, Sir Daril!",
      },
      {
        id: "ornament-5",
        label: "Wish Five",
        colorName: "",
        hex: "#f2ead8",
        wish: "May your days be filled with little things that make you smile.",
      },
      {
        id: "ornament-6",
        label: "Wish Six",
        colorName: "",
        hex: "#7a192c",
        wish: "Here's to a brighter, happier, and more beautiful year ahead!",
      },
    ],
  },

  // -------------------------------------------------------------------
  // SECTION 8: THE SNOW GLOBE
  // -------------------------------------------------------------------
  snowGlobe: {
    eyebrow: "",
    title: "The Christmas Magic Moment",
    prompt: "Could you please click the snow globe to shake it gently and summon a miniature snowstorm.",
    quote:
      "What I've learned abt you po is that sometimes, a simple lesson or a few words of encouragement can stay with a student for a long time. Thank you for sharing those with us, Sir.",
    buttonLabel: "Shake the Snow Globe",
    shakeAgainLabel: "Shake Again",
  },

  // -------------------------------------------------------------------
  // SECTION 9: THE TRANSITION TO 2027
  // -------------------------------------------------------------------
  midnightClock: {
    eyebrow: "",
    title: "The Transition to 2027",
    beforeMidnight: "One chapter ends, another beautiful one begins...",
    midnightReveal: "Happy New Year 2027!",
    midnightSub: "May every chime of the new year carry joy and peace to {TEACHER}.",
    strikeButton: "Strike Midnight",
    continueButton: "Watch the Fireworks Finale",
  },

  // -------------------------------------------------------------------
  // SECTION 10: THE FIREWORKS FINALE
  // -------------------------------------------------------------------
  fireworks: {
    eyebrow: "",
    heading: "Cheers to 2027!",
    message:
      "Cheers to 2027, Sir! Sana maging magaan, masaya, at full of blessings ang bagong taon para sa inyo. Wishing you good health, success, and many reasons to smile.",
    continueButton: "Read the Final Letter",
  },

  // -------------------------------------------------------------------
  // SECTION 11: THE FINAL LETTER
  // -------------------------------------------------------------------
  finalLetter: {
    heading: "One Last Note...",
    salutation: "Dear {TEACHER},",
    paragraphs: [
      "Before this little Christmas surprise ends, I just want to say thank you, Sir. We appreciate the knowledge you shared with us and the way you taught our class. Even if you came from the main campus and we only got to have you as our instructor for a time, you still made an impression on us.",
      "Ang galing n’yo po magturo, and we're thankful that we got to learn from you. I hope you know that your effort is appreciated.",
      "Merry Christmas and Happy New Year 2027, Sir! Sana maging masaya ang holidays ninyo, and may the coming year be kind to you.",
    ],
    closing: "With gratitude and appreciation,",
    signature: "",
    replayLabel: "Replay the Journey",
  },
};