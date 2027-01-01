# Changelog

Notable changes to this project are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [4.5.0] - 2027-01-01

### Added

- Print tickets: `-f html` on the command line and `ticketsToHtml()` in code make
  a page with 6 tickets on each sheet of A4 or US Letter paper. `--title` puts
  your event name on every ticket.
- A free [ticket maker web page](https://geek4teck.github.io/tambola/) for people
  who do not write code.
- `checkTicket()` finds the call that completed early five, each row, the corners
  and the full house.
- `withSeed()` and `--seed` give the same tickets and draws again, for example to
  reprint a lost sheet.
- TypeScript types.

### Changed

- New versions are published to npm from GitHub Actions, and are tested on
  Node.js 24 as well.

## [4.4.0] - 2026-12-31

### Added

- `generateStrip()` and `tambola strip` make strips of 6 tickets that use every
  number from 1 to 90 exactly once, in both column layouts.

## [4.3.0] - 2026-12-31

### Added

- `generateTicket({ columns: '1-9' })` and `tambola ticket --columns 1-9` make
  tickets with the columns 1-9, 10-19 ... 80-90. The default is still 1-10,
  11-20 ... 81-90.
- Changelog and security policy.

### Changed

- The license is now MIT. Until now `package.json` said ISC while the `LICENSE`
  file contained the GPL-3.0 text.
- Shorter README without unsupported claims.

### Removed

- Citations of governing bodies in the game rules that could not be verified.

## [4.2.0] - 2026-12-31

### Fixed

- The command line tool works on Linux when installed with Yarn 1. The
  published files now use LF line endings.
- A ticket column can hold 3 numbers. Before, it never held more than 2.
- `--count` is read as a number, and fractions are rejected.
- `--output` followed by another option is reported as an error.
- Ticket table borders are as wide as the rows.
- Documentation examples match what the package does.

## Earlier versions

Versions before 4.2.0 are listed on
[npm](https://www.npmjs.com/package/tambola?activeTab=versions).

[Unreleased]: https://github.com/geek4teck/tambola/compare/v4.5.0...master
[4.5.0]: https://github.com/geek4teck/tambola/releases/tag/v4.5.0
[4.4.0]: https://github.com/geek4teck/tambola/releases/tag/v4.4.0
[4.3.0]: https://github.com/geek4teck/tambola/releases/tag/v4.3.0
[4.2.0]: https://github.com/geek4teck/tambola/releases/tag/v4.2.0
