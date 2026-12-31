# Security policy

## Supported versions

Security fixes go into the latest version on npm. Please update before you
report a problem.

## Report a vulnerability

Please do not open a public issue. Use
[Report a vulnerability](https://github.com/geek4teck/tambola/security/advisories/new)
on GitHub, or email the author at the address in
[package.json](package.json).

Include the version, the steps to reproduce the problem and what an attacker
could do with it.

## Randomness

Tickets and draw sequences use `Math.random()`, which is predictable by design.
This is a known limit, not a vulnerability. Do not use this package for
regulated gambling or anywhere a predictable draw would cause harm.
