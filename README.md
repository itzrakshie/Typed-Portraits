# Typed Portraits
A photo rebuilt from your own words. Side Quests S1, Quest 01, by itzrakshie.

## Run
    npm ci
    npm run dev    # http://localhost:3000

## Push
Create an empty GitHub repo named `typed-portraits`, then:

    git init && git add . && git commit -m "Typed Portraits"
    git branch -M main
    git remote add origin https://github.com/sreeraksha0123/typed-portraits.git
    git push -u origin main

## Deploy
On vercel.com: Add New, Project, import the repo, keep the Next.js defaults, Deploy. No env variables.

## How it works
The photo is downsampled to one pixel per character cell. Luminance is percentile-stretched and
edge-boosted, then sets each character's brightness, size and weight; colour comes from the photo.
Spaces are dropped so phrases leave no holes. Transparent pixels stay blank.

## Architecture
Rendering and validation run in the browser. A server route would only add upload latency,
size limits and a privacy risk, so there is none.
