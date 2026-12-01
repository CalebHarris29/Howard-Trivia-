// All user-facing text lives here so the app can be translated later.
export const strings = {
  appName: 'Howard Trivia',
  tagline: 'A Jeopardy-style game about Howard University: its history, people, places and traditions.',

  skipToContent: 'Skip to main content',
  nav: {
    label: 'Main',
    solo: 'Solo Trivia',
    team: 'Team Trivia',
    create: 'Create Your Own',
    help: 'How to Play',
    login: 'Log in',
    openMenu: 'Open menu',
  },
  crumbs: {
    home: 'Home',
    soloSetup: 'Solo setup',
    teamSetup: 'Team setup',
    create: 'Create Your Own',
    play: 'Game board',
    results: 'Results',
    help: 'How to Play',
    login: 'Log in',
    notFound: 'Page not found',
  },
  footer: {
    privacy:
      'What we store: only the name or team names you type and your scores, and only in this browser tab while you play. Nothing is saved on a server, there is no tracking, and refreshing the page clears the game.',
    facts: 'Extra facts come from Wikipedia; only the topic of the question is sent.',
  },
  home: {
    intro: 'Pick questions by category and point value. Harder questions are worth more points.',
    solo: 'Solo Trivia',
    soloHint: 'Play on your own and see how many points you can earn.',
    team: 'Team Trivia',
    teamHint: '2 to 4 teams take turns on one screen and can steal missed questions.',
    create: 'Create Your Own',
    createHint: 'Choose categories, difficulty and board size.',
    help: 'How to Play',
    helpHint: 'Rules, scoring and stealing explained.',
  },
  help: {
    title: 'How to Play',
    sections: [
      {
        heading: 'The goal',
        body: [
          'Answer trivia questions about Howard University to earn points. Pick a tile on the board: the column is the category and the number is the points.',
        ],
      },
      {
        heading: 'Ways to play',
        body: [
          'Solo Trivia: enter a username and play on your own.',
          'Team Trivia: 2 to 4 teams take turns on the same screen (pass-and-play).',
          'Create Your Own: choose 2 to 4 categories, the difficulty and the number of rows, and give your game a name if you like.',
          'Online play with game codes is coming later.',
        ],
      },
      {
        heading: 'Scoring',
        body: [
          'Row 1 is easy (100 points), row 2 is medium (200) and row 3 is hard (300).',
          'A correct answer earns the tile\'s points. A wrong answer earns 0; you never lose points.',
          'Once a question has been played, its tile is marked Done and cannot be chosen again.',
          'The game ends when every tile is done, or when you choose Exit Game and confirm.',
        ],
      },
      {
        heading: 'Teams and stealing',
        body: [
          'The team shown as Picking chooses a tile and answers first.',
          'If that team is wrong, the correct answer stays hidden and the next team in order can steal for the full points. Each team gets one try per question.',
          'The question closes when a team is right or every team has tried. The next team in order picks the next tile.',
          'The team with the most points wins. If the top scores are equal, the game is a tie.',
        ],
      },
      {
        heading: 'Learn more',
        body: [
          'After each question, a short extra fact from Wikipedia appears. If it cannot load within 3 seconds, you will see a message and can keep playing.',
        ],
      },
      {
        heading: 'Keyboard',
        body: [
          'Everything works with a keyboard: Tab moves between controls, Enter or Space activates them, and the arrow keys move between answer options.',
        ],
      },
      {
        heading: 'What is saved',
        body: [
          'Only the names you type and your scores, and only in this browser tab while you play. Nothing is sent to a server and there is no tracking.',
          'Refreshing or closing the page clears the game. Accounts and saved results are coming later.',
        ],
      },
    ],
    start: 'Start a solo game',
  },

  login: {
    title: 'Log in',
    comingSoon: 'Accounts are coming soon.',
    body: 'For now you can play without an account. When accounts arrive, they will let you keep your past results. We will only store a username, a securely hashed password and your scores, and you will be able to delete your account at any time.',
  },
  notFound: {
    title: 'Page not found',
    body: 'We could not find that page. Check the address, or go back to the home page.',
  },
  errorBoundary: {
    title: 'Something went wrong',
    body: 'An unexpected error stopped this page. Your game could not be recovered. Go back to the home page and start a new game.',
  },
  returnHome: 'Return Home',
  back: 'Back',
  cancel: 'Cancel',
  resetNotice:
    'Your game was reset. Games live only in this browser tab, so refreshing or reopening the page starts over.',
  refreshNote: 'Your game lives only in this tab. Refreshing the page resets it.',

  soloSetup: {
    title: 'Solo Trivia',
    intro: 'Enter a username, then press Start to see the board.',
    nameLabel: 'Username',
    nameHint: "1 to 20 characters: letters, numbers, spaces and _ . ' -",
    start: 'Start',
  },

  teamSetup: {
    title: 'Team Trivia',
    intro: 'Pass-and-play on one screen: 2 to 4 teams take turns. If a team misses, the next team can steal.',
    online: 'Online play with game codes is coming later. For now, all teams share this screen.',
    count: 'Number of teams',
    teamLabel: (n) => `Team ${n} name`,
    start: 'Start',
  },

  play: {
    title: 'Game board',
    boardCaption: (cats, rows) => `Game board: ${cats} categories, ${rows} rows. Choose a tile to answer its question.`,
    player: 'Player',
    score: 'Score',
    progress: (done, total) => `${done} of ${total} questions done`,
    picking: 'Picking',
    turnToPick: (name) => `${name}, pick a question.`,
    tileLabel: (category, points) => `${category}, ${points} points`,
    tileDone: (correct) => (correct ? 'answered correctly' : 'answered, no points'),
    tileDoneShort: (correct) => (correct ? '✓ Done' : '✗ Done'),
    exit: 'Exit Game',
    exitTitle: 'Exit this game?',
    exitBody: 'Your game will end now and you will see your results. Questions you have not answered will not count.',
    exitConfirm: 'Exit and see results',
    exitCancel: 'Keep playing',
  },

  question: {
    title: (category, points) => `${category} for ${points} points`,
    answering: (name) => `Answering: ${name}`,
    choose: 'Choose one answer',
    submit: 'Submit answer',
    continue: 'Continue',
    correct: (points) => `Correct! You earned ${points} points.`,
    correctTeam: (name, points) => `Correct! ${name} earned ${points} points.`,
    incorrect: (letter, text) => `Incorrect. The correct answer is ${letter}. ${text}. No points this time.`,
    incorrectTeam: (name) => `Incorrect for ${name}. The answer stays hidden so the next team can try.`,
    nobody: (letter, text) => `No team got it. The correct answer is ${letter}. ${text}. No points awarded.`,
    steal: (name, points) => `Steal! ${name}, choose an answer for ${points} points.`,
    submitError: 'Your answer could not be submitted. Choose an option and try Submit again.',
  },

  facts: {
    heading: 'Learn more',
    loading: 'Loading an extra fact…',
    source: 'Read more on Wikipedia',
    fallback: 'We could not load an extra fact right now. Keep playing; your score is not affected.',
  },

  results: {
    title: 'Results',
    finalScore: 'Final score',
    completed: (done, total) => `You completed ${done} of ${total} questions.`,
    winner: (name) => `Winner: ${name}`,
    tie: (names) => `It's a tie between ${names.join(' and ')}.`,
    explainSolo:
      'Your final score is the total of the points for every question you answered correctly. Wrong answers never take points away. Every game is a chance to learn something new about Howard.',
    explainTeam:
      'Each team scored the points for the questions it answered or stole correctly. The team with the most points wins; equal top scores are a tie. Well played, everyone.',
    playAgain: 'Play Again',
    playAgainHint: 'Same players and settings, new questions where possible.',
    newGame: 'New Game',
    noGame: 'There is no finished game to show yet.',
  },


  errors: {
    nameRequired: 'Enter a name (1 to 20 characters) to continue.',
    tooLong: (max, got) => `That name is ${got} characters. Use ${max} characters or fewer.`,
    invalidCharacters: "Use only letters, numbers, spaces and _ . ' - in the name.",
    blocked: 'That name is not allowed. Please choose a different, friendly name.',
    teamCount: (min, max) => `Add between ${min} and ${max} teams.`,
    duplicateTeam: (name) => `Another team is already called "${name}". Give each team a different name.`,
    fixTeams: 'Fix the highlighted team names, then press Start.',
    categories: (min, max) => `Pick at least ${min} and at most ${max} categories.`,
    rows: (min, max) => `Choose a board with ${min} to ${max} rows.`,
    difficulty: 'Choose a difficulty: Mixed, Easy, Medium or Hard.',
  },

  custom: {
    title: 'Create Your Own',
    intro: 'Choose categories, difficulty and board size on this one screen. Changing one setting keeps the others.',
    categories: 'Categories (choose 2 to 4)',
    difficulty: 'Difficulty',
    difficulties: {
      mixed: 'Mixed: row 1 easy, row 2 medium, row 3 hard',
      easy: 'Easy only (100 points each)',
      medium: 'Medium only (200 points each)',
      hard: 'Hard only (300 points each)',
    },
    rows: 'Board size: rows',
    rowsOption: (n) => `${n} ${n === 1 ? 'row' : 'rows'}`,
    gameName: 'Game name',
    gameNameHint: 'Optional, up to 50 characters.',
    review: 'Review and start',
    confirmTitle: 'Start this game?',
    confirmStart: 'Start game',
    confirmBack: 'Change settings',
    summary: (cats, rows, diff) => `${cats.join(', ')}; ${rows} ${rows === 1 ? 'row' : 'rows'}; difficulty: ${diff}.`,
    fixErrors: 'Fix the highlighted settings, then press Review and start.',
    preview: (cats, rows) =>
      `${cats} ${cats === 1 ? 'category' : 'categories'} x ${rows} ${rows === 1 ? 'row' : 'rows'} = ${cats * rows} ${
        cats * rows === 1 ? 'tile' : 'tiles'
      }`,
  },

};
