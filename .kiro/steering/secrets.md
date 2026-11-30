---
inclusion: always
---

# Off-limits files

`.env.local` is strictly off-limits. Never read, grep, view, search, print, copy or edit this file, or echo any value that came from it.

One exception: a script may be started with `node --env-file=.env.local <script>`. That hands the values to the script without showing them to you. The script itself must never print them.

`npm run dev` and `npm run build` load the file on their own and need nothing from you. To see which variable names exist, read `.env.example`.
