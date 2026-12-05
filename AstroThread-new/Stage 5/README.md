# AstroThread Final Report: Results and Lessons Learned

**Team:** Alaa Aldwasari, Bothaina Albedah, Dana Alharbi  
**Program:** Holberton School, Graduation Project  
**Date:** September - December 2026

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Results Summary](#2-results-summary)
3. [Lessons Learned](#3-lessons-learned)
4. [Team Retrospective](#4-team-retrospective)
5. [Conclusion and Future Work](#5-conclusion-and-future-work)

---

## 1. Project Overview

AstroThread is a research discovery platform for astronomy and physics. The idea came from a problem we all had: scientific research is scattered across many sites and is hard to read if you are not an expert. With AstroThread you search a topic and follow it like a thread, from where the idea started to the newest papers.

We built the MVP over three two-week sprints (October 15 to November 25, 2026), as part of a 12-week plan. The frontend uses React, TypeScript and Vite, and the backend is a Flask REST API with a Neon PostgreSQL database. The app gets papers from OpenAlex, images from the NASA Image Library, and paper explanations from Groq AI.

- Live site: [astrothread-app.vercel.app](https://astrothread-app.vercel.app)
- Repository: [github.com/Bothainakb/holberton-AstroThread](https://github.com/Bothainakb/holberton-AstroThread)

## 2. Results Summary

Overall, we delivered a working MVP that is live online, and we met all three objectives from our Project Charter. The only thing we did not build was the optional physics simulations feature, which we moved to future work.

### 2.1 MVP Core Features

1. **Research search:** users search a topic (for example "Black Holes") and get real research papers from OpenAlex, with filters and sorting.
2. **AI research summaries:** each paper page explains the method, the findings and why the paper matters. Users can also ask the Research Assistant questions about that paper.
3. **Timeline and data views:** for any topic, users can see how the research developed over time, with charts by decade, research type and journal.
4. **NASA image gallery:** related space images for each topic.
5. **My Thread:** users save a topic, follow a learning path from beginner to advanced, and mark papers as read.
6. **Passwordless sign-in:** users log in with a code sent to their email, and they stay logged in after refreshing the page.
7. **Profile and admin dashboard:** users manage their profile, and admins can review users and the papers that came from searches.

### 2.2 Outcomes Compared to the Project Charter

| Objective from the Project Charter | What we achieved | Status |
| --- | --- | --- |
| Build and launch a usable MVP within three months | The app is live on Vercel with a production database on Neon | Achieved |
| Make research interactive with a timeline and data views | Timeline and Data tabs work for any topic the user searches | Achieved |
| Use AI as a focused aid that explains scientific papers | Paper explanations and an assistant that answers based on the paper | Achieved |
| Interactive physics simulations (optional) | Not built, moved to future work | Not achieved |

We also kept to our scope. Nothing from the out-of-scope list (mobile app, payments, social features, our own AI model) was added, which helped us finish on time.

### 2.3 Key Metrics

We tested the app at three levels before the final submission:

- **Backend unit tests:** 132 out of 132 passed (pytest).
- **Automated end-to-end tests:** 2 out of 2 passed (Playwright), with screenshots saved in the repository.
- **Manual end-to-end tests on the live site:** 4 out of 4 passed (search, Research Assistant, sign-in, My Thread).
- **Code quality:** the frontend has 0 lint errors (8 warnings left), and the production build passes.
- **Project Charter objectives:** 3 out of 3 achieved.

The full testing evidence is in the README and the `testing-evidence` folder.

## 3. Lessons Learned

### 3.1 What Went Well

- **Clear roles from the start.** Each of us owned a part of the app. Alaa worked on the frontend design, search views and My Thread UI. Bothaina worked on email sign-in, admin, profile and learning paths. Dana worked on NASA images, the AI assistant, integration and deployment. This meant we rarely worked on the same thing twice.
- **A small, clear scope.** Writing an out-of-scope list in the Project Charter helped us say no to extra features and focus on finishing the MVP.
- **Working with external APIs.** Connecting OpenAlex, NASA and Groq went smoothly because only the backend talks to them. This also kept our API keys safe on the server.
- **Caching.** Saving papers for 7 days and saving each AI explanation once made the app faster and reduced the number of API calls.

### 3.2 Challenges and How We Solved Them

| Challenge | How we solved it |
| --- | --- |
| Sign-up worked locally but failed in production | We found the production database was missing tables and ran the Neon migrations |
| The API was stuck in a forwarding loop on Vercel | We fixed the Vercel configuration for the backend project |
| The Groq AI model we used was retired | We switched to a newer supported Groq model |
| Our email provider needed a custom domain | We kept Gmail SMTP for sending sign-in codes |
| Connecting the frontend and backend took longer than planned | We agreed on an API contract document and tested each endpoint together |

Most of these problems only showed up after we deployed. Testing on the live site taught us more than testing on our own laptops.

### 3.3 What We Would Improve Next Time

- Connect the frontend and backend in the first sprint, not later.
- Deploy early and often, so production bugs show up sooner.
- Start writing tests from the beginning instead of near the end.
- Keep a shared log of bugs and how we fixed them, so we do not solve the same problem twice.
- Leave more time at the end for testing and bug fixing.

## 4. Team Retrospective

We held a team meeting to look back at the project. All three team members attended. We used the guiding questions below, and these are the main points we agreed on.

**What worked well as a team?**

- We communicated well and helped each other when someone was stuck.
- Splitting the work by feature gave everyone clear ownership.
- Integrating the external APIs was one of our strongest areas.

**What challenges did we face, and how were they resolved?**

- Frontend and backend integration was the hardest part. We solved it by sticking to a shared API contract and debugging together.
- Deployment caused problems we did not expect, like the missing production tables and the Vercel loop. We fixed them one by one and wrote down the fixes in the README.
- Time was tight near the end, so we focused on the core features and moved the simulations to future work.

**How can we improve collaboration in the future?**

- Have short check-ins more often, not only at the start and end of a sprint.
- Review each other's pull requests before merging.
- Share one task board so everyone can see who is working on what.
- Agree on the API and the database design together before coding starts.

## 5. Conclusion and Future Work

AstroThread taught us how to take an idea all the way from a charter to a live product. We are proud that the MVP works on the live site and does what we promised in the Project Charter. If we continue the project, we would like to add:

- Interactive physics simulations
- Educational games and quizzes
- More scientific fields beyond astronomy and physics
- More automated end-to-end tests, especially for My Thread and the Research Assistant

We would like to thank Holberton School and our mentors for their guidance and feedback throughout the project.
