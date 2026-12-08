# node-cicd-app

A small Express app deployed to EC2 with AWS CodePipeline and CodeDeploy.

## Run locally

```bash
npm install
npm start
```

The server listens on `PORT` (default `3000`). Check it with `curl http://localhost:3000/health`.

## Deploy

Pushes to `main` trigger the pipeline. CodeDeploy reads `appspec.yml` and runs the hook
scripts in `scripts/` to stop the old process and start the new one with PM2.
