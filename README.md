# Plotlight Reading Studio

A Grade 6 English reading site for students who benefit from short passages, explicit modeling, and guided practice. It includes 28 illustrated decks, 177 slides, 56 practice questions, and 28 independent reading missions.

## Deploy from GitHub to Netlify

1. In Netlify, import the GitHub repository `Fatima1964/SPgrade6`. Select the `main` branch. The included `netlify.toml` supplies the build command (`npm run build`), publish directory (`dist`), Node version, and Functions directory.
2. Create or choose a dedicated PostgreSQL database. In its SQL editor, run [the initial classroom schema](database/schema.sql) once on an empty database. If the four classroom tables already exist from this project, keep them. Copy the provider’s TLS-enabled, pooled connection string.
3. In Netlify project environment variables, add `DATABASE_URL` (the connection string) and `TEACHER_SETUP_CODE` (a private phrase of at least 12 characters) for the production Functions runtime. Keep these values out of GitHub. Use a separate database for a development deployment.
4. Deploy the project. The normal build publishes the lesson library without requesting a Netlify-managed database. Classroom sign-in becomes available when the database connection is configured.
5. Open **Teacher sign in**, enter the setup code, and choose your display name, username, and teacher passcode. In **Class roster**, choose **Add student**. Give each learner their own username and passcode. Editing those sign-in details preserves the student's past work.

## Classroom routine

Students may preview *The Lighthouse Lantern* before signing in. Signed-in learners can open every deck. Most decks teach a skill in six slides: learning goal, reading passage, worked example, two practice questions with hints, and a written exit ticket. Read-aloud uses a voice available in the student's browser. The library includes filters and search. Story elements includes eight additional explanations and a final quick quiz.

Teachers can download a PowerPoint or PDF from **Teacher space → Lesson downloads** or from the lesson viewer. PDFs show one slide per landscape page. PowerPoints include the teacher answer keys and assessment checklist in the speaker notes.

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

For local full-stack development, initialize a separate PostgreSQL database with `database/schema.sql`, put its connection string and a teacher setup phrase in an untracked `.env`, then run `netlify dev`. The test suite uses in-memory SQLite and requires no hosting credentials.

The source text and artwork are course materials. Student records, passcodes, and feedback live in the deployment database. Sessions use HTTP-only cookies. Changing a username or passcode invalidates previous sessions for that account. Conditional updates keep simultaneous reviews from overwriting one another.

