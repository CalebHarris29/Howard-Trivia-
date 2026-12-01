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
  comingNext: 'This screen is being built.',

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
    preview: (cats, rows) =>
      `${cats} ${cats === 1 ? 'category' : 'categories'} x ${rows} ${rows === 1 ? 'row' : 'rows'} = ${cats * rows} ${
        cats * rows === 1 ? 'tile' : 'tiles'
      }`,
  },

  facts: {
    fallback: 'We could not load an extra fact right now. Keep playing; your score is not affected.',
  },
};
