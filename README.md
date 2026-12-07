# Plotlight Reading Studio

A Grade 6 English reading site for students who benefit from short passages, explicit modeling, and guided practice. It includes 28 illustrated decks, 168 slides, 56 practice questions, and 28 independent reading missions.

## Deploy from GitHub to Netlify

1. In Netlify, import the GitHub repository `Fatima1964/SPgrade6`. Select the `main` branch. The included `netlify.toml` supplies the build command (`npm run build`), publish directory (`dist`), Node version, and Functions directory.
2. In the project environment variables, add `TEACHER_SETUP_CODE` for the Functions runtime. Pick a private phrase of at least 12 characters. Add it before deployment, or redeploy after adding it.
3. Deploy using a Netlify account with Netlify Database available. The project uses managed PostgreSQL and the included schema migration. Netlify Database requires a credit-based plan. [Netlify Database](https://docs.netlify.com/build/data-and-storage/netlify-database/)
4. Open the deployed site and choose **Teacher sign in**. On first use, enter the setup code and choose your own display name, username, and teacher passcode. Only one teacher account can claim the classroom. Keep the setup code out of GitHub.
5. Open **Class roster**, then **Add student**. Assign a username and passcode to each learner. Share the site URL and each learner’s own sign-in details with them. Students do not need email accounts. The teacher can change usernames and passcodes without losing past work.

## Classroom routine

Students may preview *The Lighthouse Lantern* before signing in. Signed-in learners can open every deck. Each deck teaches a skill in six slides: learning goal, reading passage, worked example, two practice questions with hints, and a written exit ticket. Read-aloud uses a voice available in the student's browser. The library includes filters and search.

After both practice questions, the student sends the exit ticket. In **Teacher space → Assessments**, select **Assess work**, rate all three criteria, and write feedback. **Return for revision** keeps the mission closed. **Release this mission** opens the independent passage for that student and lesson. Students view feedback in **My missions**. The teacher reviews the mission response and either requests another attempt or marks it complete. Use **Refresh** in either workspace to see work submitted on another device.

## Curriculum

This is a scaffolded Grade 6 English sequence informed by Grade 6 Common Core reading expectations. The class teacher selects the order and the additional grade-level texts. [Reading literature](https://www.thecorestandards.org/ELA-Literacy/RL/6/) · [Reading informational text](https://www.thecorestandards.org/ELA-Literacy/RI/6/)

| Strand | Decks |
| --- | --- |
| Story skills | Story elements, sequence, theme, character change, point of view, scene structure, drama, comparing genres |
| Reading strategies | Cause and effect, inference, text evidence, summarizing, fluency, prediction, sustained reading |
| Language and voice | Context clues, word choice and tone, figurative language, poetry and performance, word parts |
| Informational texts | Central idea and details, author’s purpose, text structure, claims and evidence, compare and contrast, reading visual information, comparing accounts, text features |

## Development

Use Node.js 22.13 or later. Run `npm ci`, `npm test`, then `npm run build`. The static output in `dist` includes the catalog and the first sample lesson. All remaining lesson content, mission authorization, and records are served by the function at `/api/studio`. Standard static-only hosting does not provide classroom sign-in.

For a local full-stack preview use Netlify CLI, set the setup code in an untracked local environment file, run `netlify dev`, and apply the local migration with `netlify database migrations apply`. [Local development](https://docs.netlify.com/build/data-and-storage/netlify-database/local-development/)

The source text and artwork are course materials. Student records, passcodes, and feedback live in the deployment database. Sessions use HTTP-only cookies. Changing a username or passcode invalidates previous sessions for that account. Conditional updates keep simultaneous reviews from overwriting one another.

