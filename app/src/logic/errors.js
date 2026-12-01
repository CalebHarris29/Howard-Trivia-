/** A rule was broken (e.g. tile already closed, out-of-turn answer). `code` is stable for tests and UI. */
export class RuleError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'RuleError';
    this.code = code;
  }
}

/** A board could not be built from the given settings or question bank. */
export class BoardError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'BoardError';
    this.code = code;
  }
}
