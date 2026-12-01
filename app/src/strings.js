// All user-facing text lives here so the app can be translated later.
export const strings = {
  appName: 'Howard Trivia',
  tagline: 'A Jeopardy-style game about Howard University: its history, people, places and traditions.',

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
