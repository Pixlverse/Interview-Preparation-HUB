// DevOps, Kubernetes & Terraform — IKEA System Engineer (Cloud, Data & IoT) section.
// Topics ordered basic -> intermediate -> advanced. See CONTENT_GUIDE.md for the format.

export default {
  id: 'devops-iac',
  title: 'DevOps, Kubernetes & Terraform',
  icon: '🛠️',
  section: 'ikea',
  description: 'CI/CD (GitHub Actions, Azure DevOps, GitLab), Docker for Python services, Kubernetes from zero, Terraform in depth, GitOps, secrets, observability, deployment strategies and pipeline security — angled at a smart-building data and IoT platform.',
  definitionTitle: 'What are DevOps, Kubernetes and Terraform?',
  definition: `**DevOps** is the way of working where the people who write code also own how it is built, tested, shipped and run. The tools are **CI/CD pipelines** (robots that build, test and deploy every change — GitHub Actions, Azure DevOps Pipelines, GitLab CI), **containers** (Docker packs an app with everything it needs) and **monitoring** (knowing when something breaks before users tell you).

**Kubernetes** (often written **K8s**) is a system that runs many containers across many machines for you. You tell it "I want 3 copies of my sensor-ingestion API, each with 512 MB of memory", and it keeps that true: it restarts crashed copies, spreads them over machines and routes traffic to them.

**Terraform** is an **Infrastructure as Code (IaC)** tool. Instead of clicking in the Azure, GCP or AWS web console, you write files that describe the infrastructure you want (a storage account, a Kubernetes cluster, a Databricks workspace). Terraform compares that description with what exists and creates, changes or deletes things to match. The files live in Git, so infrastructure gets code review, history and repeatable environments (dev, test, prod).

**One-line answer:** "DevOps is owning software from commit to production with automated CI/CD, containers and monitoring; Kubernetes runs and heals containers across a cluster; and Terraform describes cloud infrastructure as reviewed, versioned code so every environment is built the same way."`,
  topics: [
    {
      id: 'devops-cicd-basics',
      title: 'DevOps and CI/CD: Continuous Integration vs Delivery vs Deployment',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'CI = merge small changes often and test each one automatically; Continuous Delivery = every green build is ready to release with one click; Continuous Deployment = every green build goes to production automatically.',
      what: `**DevOps** is a culture plus a set of practices. "Dev" (people who write code) and "Ops" (people who run servers) stop throwing work over a wall and share one goal: ship changes **fast and safely**. The motto is "you build it, you run it".

**CI/CD** is the automation at the heart of DevOps. A **pipeline** is a list of automated steps (install, test, build, deploy) that runs on a server every time someone pushes code.

- **CI — Continuous Integration:** every developer merges small changes into the main branch often (at least daily). Each push triggers an automatic **build and test**. If tests fail, the team fixes it right away. "Integration" means joining everyone's code together.
- **CD — Continuous Delivery:** every change that passes CI is automatically packaged and deployed to test environments, so it is **always ready** to go to production. The final push to production is a **manual button** (a human approval).
- **CD — Continuous Deployment:** the same, but **no human button**: every green change goes straight to production automatically.

You already know a tiny version of this: when you push to GitHub and Vercel or Netlify builds and deploys your React app. That is continuous deployment.

#### Deeper version
- The goal of CI is a **fast feedback loop**: a broken build should be known within minutes, not at the end of a sprint. Long-lived feature branches break this ("merge hell").
- Continuous Delivery needs: one **immutable artifact** built once and promoted through environments (dev → test → prod), automated tests you trust, environment config kept outside the artifact, and a way to roll back.
- Continuous Deployment additionally needs very good automated tests, **progressive delivery** (canary, feature flags) and monitoring that can stop a bad rollout automatically.
- **DORA metrics** (from Google's DevOps Research and Assessment) measure delivery performance: **deployment frequency**, **lead time for changes** (commit → production), **change failure rate** and **time to restore service** (newer reports also track rework rate). Interviewers like hearing these.
- For a data platform (sensor ingestion, Databricks jobs), CI tests transformation logic with small sample data, and CD deploys jobs and infrastructure the same way it deploys an API.`,
      why: `Without CI/CD, releases are manual, rare and scary: someone copies files to a server on Friday night, forgets a step, and the building-energy dashboard is down all weekend. CI/CD gives:
- **Fewer bugs reaching production** — every change is tested automatically.
- **Small, frequent releases** — a small change is easy to review, test and roll back.
- **Repeatability** — the pipeline does the same steps every time; no "works on my machine".
- **Audit trail** — who changed what, who approved the production deploy, and when. Important for a company the size of IKEA.`,
      analogy: `Think of a car factory. **CI** is the quality check after each part is fitted: if a door is wrong, the line stops right away. **Continuous Delivery** means every car that leaves the line is fully finished and parked in the showroom, and a manager decides when to hand it to a customer. **Continuous Deployment** means the car drives itself straight to the customer as soon as it passes the final check.`,
      code: [
        {
          title: 'A minimal CI workflow for a Python sensor-ingestion service (GitHub Actions)',
          lang: 'yaml',
          code: `# .github/workflows/ci.yml — runs on every push and pull request
name: ci
on:
  push:
    branches: [main]
  pull_request:          # also run for every PR, so broken code cannot be merged

jobs:
  test:
    runs-on: ubuntu-latest           # a fresh virtual machine from GitHub
    steps:
      - uses: actions/checkout@v4    # get the code
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
          cache: pip                 # reuse downloaded packages between runs
      - run: pip install -r requirements.txt -r requirements-dev.txt
      - run: ruff check .            # lint: style and simple bugs
      - run: pytest -q               # unit tests for parsing sensor readings`,
        },
        {
          title: 'Delivery vs deployment: the only difference is the gate before prod',
          lang: 'yaml',
          code: `# Continuous DELIVERY: prod deploy waits for a human approval
deploy-prod:
  needs: deploy-test
  environment: production   # "production" environment has "required reviewers" set
  runs-on: ubuntu-latest
  steps:
    - run: ./deploy.sh prod

# Continuous DEPLOYMENT: same job, but the "production" environment has
# no required reviewers, so it runs as soon as deploy-test is green.`,
        },
      ],
      output: `On every push or pull request, GitHub starts a fresh Ubuntu machine, checks out the code, installs Python 3.12 (with a pip cache so it is fast), installs dependencies, runs the linter and then the tests. If any step fails, the run turns red and (with branch protection) the PR cannot be merged.

In the second example, the difference between delivery and deployment is just whether a human must approve the production job. Same pipeline, different gate.`,
      questions: [
        {
          q: 'What is the difference between continuous delivery and continuous deployment?',
          a: 'Both automatically build, test and prepare every change for release. In continuous delivery, the final step to production needs a manual approval. In continuous deployment, every change that passes the pipeline goes to production automatically with no human gate.',
        },
        {
          q: 'What is continuous integration, really?',
          a: 'Developers merge small changes into the main branch often, and every merge is automatically built and tested. The point is fast feedback: integration problems are found in minutes, not weeks.',
        },
        {
          q: 'What are the DORA metrics?',
          a: 'Four (now sometimes five) delivery metrics: deployment frequency, lead time for changes, change failure rate and time to restore service. Good teams deploy often, quickly, with few failures and fast recovery — speed and stability go together.',
        },
        {
          q: 'Why "build once, deploy many"?',
          a: 'You build one artifact (for example a Docker image tagged with the commit SHA) and promote that exact artifact from dev to test to prod, only changing configuration. If you rebuild per environment, prod might run code that was never tested.',
        },
      ],
      spoken: `"CI means everyone merges small changes into main often, and every change is automatically built and tested, so we find problems within minutes. Continuous delivery goes further: every green build is packaged and deployed to test, so it's always releasable, and production is one approved click. Continuous deployment removes that click — green builds go straight to prod, which needs strong tests, canary releases and monitoring. In practice I build one immutable artifact, like a Docker image tagged with the commit SHA, and promote it through dev, test and prod with approvals on prod."`,
      mistakes: [
        'Calling a nightly build "CI". If people still work on branches for weeks and merge rarely, it is not continuous integration, whatever the tool.',
        'Rebuilding the artifact separately for each environment. Build once, then promote the same image or package.',
        'Mixing up the two CDs. Delivery = ready to release, human decides. Deployment = released automatically.',
        'Follow-up trap: "Is continuous deployment always better?" No. Regulated systems or systems that control physical equipment (like building HVAC) often keep a human approval. The choice depends on risk and test confidence.',
      ],
      takeaway: 'CI tests every small change; continuous delivery keeps every change releasable; continuous deployment releases every green change automatically.',
    },
    {
      id: 'pipeline-anatomy',
      title: 'Pipeline Anatomy: Stages, Jobs, Artifacts, Environments and Approvals',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A pipeline is stages (build, test, deploy) made of jobs made of steps; it produces artifacts, deploys them to environments, and uses approvals and gates before risky stages.',
      what: `Every CI/CD tool uses the same building blocks, just with different names:

- **Trigger** — what starts the pipeline: a push, a pull request, a tag, a schedule (cron) or a manual button.
- **Stage** — a big phase: build, test, deploy-dev, deploy-prod. Stages usually run one after another.
- **Job** — a unit of work that runs on one machine (a **runner** or **agent**). Jobs in the same stage can run in **parallel**.
- **Step** — one command or one reusable action inside a job (\`pip install\`, \`pytest\`, \`docker build\`).
- **Artifact** — a file the pipeline produces and keeps: a Docker image, a Python wheel (\`.whl\`), a test report, a Terraform plan file. Later stages use the artifact instead of rebuilding.
- **Environment** — a place the app runs: dev, test (or staging), prod. Each has its own config and secrets.
- **Approval / gate** — a check before a stage runs: a human must click approve, or an automatic check (tests passed, no open incidents, change window open).

#### Deeper version
- **Typical stages for a service:** lint → unit test → build image → security scan → push to registry → deploy to dev → integration tests → deploy to test → approval → deploy to prod → smoke test.
- **Typical stages for infrastructure:** fmt/validate → tflint/checkov → \`terraform plan\` (saved as an artifact and posted on the PR) → approval → \`terraform apply\` of that exact plan.
- **Artifacts vs caches:** an artifact is an *output* you want to keep and promote (versioned, immutable). A cache is a *speed-up* (pip downloads, node_modules) that may disappear at any time; never depend on it for correctness.
- **Artifact repositories:** container registries (ACR, Artifact Registry, ECR), package feeds (Azure Artifacts, GitHub Packages, PyPI mirrors), or Databricks workspace files / Unity Catalog volumes for wheels.
- **Pipeline as code:** the pipeline is a YAML file in the repo (\`.github/workflows/*.yml\`, \`azure-pipelines.yml\`, \`.gitlab-ci.yml\`), so changes to the pipeline are reviewed like code.
- **Promotion** means moving the same artifact forward with a different config, not rebuilding.`,
      why: `Breaking the pipeline into stages and jobs makes it **fast** (parallel jobs), **clear** (you see exactly which stage failed) and **safe** (approvals before prod). Artifacts guarantee that what you tested is what you ship. Environments let you test a new version of the occupancy API with fake or copied data before it touches real buildings.`,
      analogy: `A pipeline is like an airport. **Stages** are check-in, security, boarding. **Jobs** are the separate counters working in parallel. **Steps** are the small actions at each counter (scan passport, weigh bag). Your **artifact** is the boarding pass — produced once and carried through every stage. **Environments** are the domestic and international terminals. The **approval** is the passport officer who must say yes before you fly.`,
      code: [
        {
          title: 'Stages as jobs with needs, an artifact and a protected prod environment',
          lang: 'yaml',
          code: `name: occupancy-api
on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - run: pip install build && python -m build      # creates dist/*.whl
      - uses: actions/upload-artifact@v4                # keep the wheel
        with:
          name: wheel
          path: dist/*.whl

  deploy-dev:
    needs: build                 # runs only after build succeeds
    runs-on: ubuntu-latest
    environment: dev
    steps:
      - uses: actions/download-artifact@v4
        with: { name: wheel }
      - run: echo "deploying the SAME wheel to dev"

  deploy-prod:
    needs: deploy-dev
    runs-on: ubuntu-latest
    environment: production      # required reviewers configured in repo settings
    steps:
      - uses: actions/download-artifact@v4
        with: { name: wheel }
      - run: echo "deploying the SAME wheel to prod"`,
        },
      ],
      output: `The \`build\` job creates a wheel file and uploads it as an artifact named \`wheel\`. \`deploy-dev\` waits for \`build\` (because of \`needs\`), downloads that exact wheel and deploys it. \`deploy-prod\` waits for dev, and because the \`production\` environment has required reviewers, GitHub pauses the run and shows a "Review deployments" button. Only after someone approves does the same wheel go to prod.`,
      questions: [
        {
          q: 'What is the difference between a stage, a job and a step?',
          a: 'A stage is a phase (build, test, deploy). A job is a set of steps that runs on one runner/agent; jobs can run in parallel. A step is a single command or action inside a job. GitHub Actions has no formal "stage" — you build stages from jobs linked with `needs`.',
        },
        {
          q: 'What is an artifact and why does it matter?',
          a: 'An artifact is a versioned output of the pipeline — a Docker image, wheel, or plan file. You build it once and promote it through environments, so prod runs exactly what was tested.',
        },
        {
          q: 'Artifact vs cache?',
          a: 'An artifact is a result you keep and deploy. A cache is just a speed-up (like pip downloads) that can be evicted at any time; the pipeline must still work without it.',
        },
        {
          q: 'How do you add a manual approval before production?',
          a: 'GitHub: an environment with required reviewers. Azure DevOps: approvals and checks on an Environment. GitLab: `when: manual` on the job plus protected environments with approval rules.',
        },
      ],
      spoken: `"Every CI/CD tool has the same shape: a trigger starts the pipeline, stages like build, test and deploy run in order, each stage has jobs that run on separate runners, and each job has steps. The build produces an artifact — say a Docker image tagged with the commit SHA — and that exact artifact is promoted from dev to test to prod with only configuration changing. Production is a protected environment with an approval gate, and every run leaves an audit trail of who approved what."`,
      mistakes: [
        'Rebuilding in every stage instead of passing an artifact. You lose the guarantee that the tested thing is the shipped thing.',
        'Using a cache as if it were an artifact. Caches can be evicted; correctness must not depend on them.',
        'Putting environment-specific values (prod database host) inside the artifact. Inject them at deploy time.',
        'Follow-up trap: "How do you stop two deployments to prod at the same time?" Use concurrency controls — `concurrency:` in GitHub Actions, exclusive lock checks in Azure DevOps, `resource_group` in GitLab.',
      ],
      takeaway: 'Trigger → stages → jobs → steps; build one artifact, promote it through environments, and gate prod with approvals.',
    },
    {
      id: 'git-workflows-semver',
      title: 'Git Workflows: Trunk-Based vs GitFlow, Pull Requests, Branch Protection and SemVer',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Trunk-based = short-lived branches merged to main daily (best for CI/CD); GitFlow = long-lived develop/release branches; protect main with required reviews and checks; version releases with MAJOR.MINOR.PATCH.',
      what: `A **Git workflow** (branching strategy) is the team's agreement on how branches are created, merged and released.

- **Trunk-based development:** there is one main branch (the "trunk", usually \`main\`). Developers create **short-lived** feature branches (hours to 1–2 days), open a **pull request (PR)**, get a review, and merge. Unfinished features hide behind **feature flags**. This is the best fit for CI/CD.
- **GitFlow:** several long-lived branches: \`main\` (released code), \`develop\` (integration), plus \`feature/*\`, \`release/*\` and \`hotfix/*\` branches. Good for software shipped in versions (installed products, libraries), but heavy for web services.
- **GitHub Flow:** a simple variant of trunk-based — branch from main, PR, merge, deploy.

A **pull request** (GitLab calls it a **merge request**) asks to merge your branch. Teammates review the diff, and the CI pipeline runs on it.

**Branch protection** (GitHub "rulesets" / branch protection rules, Azure Repos "branch policies", GitLab "protected branches") stops people from pushing directly to \`main\`. Typical rules: require a PR, require 1–2 approvals, require CI checks to pass, require code-owner review, block force-push.

**Semantic Versioning (SemVer)** — version numbers as \`MAJOR.MINOR.PATCH\`, e.g. \`2.4.1\`:
- **MAJOR** — breaking change (the sensor API removed a field).
- **MINOR** — new feature, backwards compatible (added a \`co2\` metric).
- **PATCH** — bug fix only.

#### Deeper version
- **Conventional Commits** (\`feat:\`, \`fix:\`, \`feat!:\` for breaking) let tools like semantic-release or release-please compute the next version and changelog automatically.
- **Tags** (\`git tag v2.4.1\`) mark releases; a pipeline triggered on \`v*\` tags can publish images and packages.
- **CODEOWNERS** file maps paths to required reviewers — e.g. \`/terraform/prod/\` must be approved by the platform team.
- **Merge strategies:** merge commit (keeps history), squash (one clean commit per PR — common with trunk-based), rebase (linear history).
- **Merge queue** (GitHub, GitLab merge trains) tests each PR on top of the latest main before merging, so two green PRs cannot combine into a red main.
- **Release branches in trunk-based:** you can still cut \`release/2025.06\` for a stabilisation window and cherry-pick fixes, but development stays on main.
- **Version honesty:** GitHub now recommends "rulesets", which overlap with classic branch protection rules; both exist.`,
      why: `A clear workflow keeps \`main\` always deployable, makes reviews small, and gives every production deploy a traceable version. Branch protection is also a **security control**: nobody (or no stolen token) can push untested code to the branch that deploys to production building systems.`,
      analogy: `Trunk-based development is like a shared Google Doc where everyone makes small edits and a reviewer approves each one quickly. GitFlow is like a book publisher: drafts, editor copies, a printing copy, and an emergency-errata copy, all kept separate. SemVer is like a recipe's edition number: a new major edition means "the old instructions no longer work".`,
      code: [
        {
          title: 'Daily trunk-based flow from the terminal',
          lang: 'bash',
          code: `git switch main && git pull                 # start from the latest trunk
git switch -c feat/occupancy-co2-metric      # short-lived branch
# ... edit code, add tests ...
git add -A
git commit -m "feat: add co2 metric to occupancy readings"   # Conventional Commit
git push -u origin feat/occupancy-co2-metric
gh pr create --fill --base main              # open a PR (GitHub CLI)

# After review + green CI, squash-merge and delete the branch:
gh pr merge --squash --delete-branch

# Release: tag the commit on main; the tag triggers the release pipeline
git switch main && git pull
git tag v2.5.0 && git push origin v2.5.0`,
        },
        {
          title: 'CODEOWNERS: who must approve which paths',
          lang: 'text',
          code: `# .github/CODEOWNERS
# Default owners for everything
*                       @ingka-buildings/data-platform

# Infrastructure changes to prod need the platform team
/terraform/envs/prod/   @ingka-buildings/platform-admins

# Pipeline definitions are security-sensitive
/.github/workflows/     @ingka-buildings/platform-admins`,
        },
      ],
      output: `The developer branches from an up-to-date \`main\`, commits with a \`feat:\` message, pushes and opens a PR. CI runs on the PR; branch protection blocks merging until checks pass and a reviewer approves. After a squash merge, \`main\` gets one clean commit. Tagging \`v2.5.0\` (a MINOR bump because a feature was added without breaking anything) starts the release pipeline.

The CODEOWNERS file makes GitHub automatically request review from the right team, and with "require review from code owners" enabled, a PR that touches \`terraform/envs/prod/\` cannot merge without a platform admin's approval.`,
      questions: [
        {
          q: 'Trunk-based development or GitFlow — which would you choose and why?',
          a: 'For a cloud service or data platform deployed continuously, trunk-based: short branches, small PRs, main always deployable, feature flags for unfinished work. GitFlow fits products released in versions with several supported releases, like a desktop app or an SDK.',
        },
        {
          q: 'What branch protection rules would you set on main?',
          a: 'Require a pull request, at least one approval (code owners for sensitive paths), required status checks (lint, tests, terraform plan), up-to-date branch or a merge queue, no force pushes, no deletions, and the rules apply to admins too.',
        },
        {
          q: 'Explain semantic versioning.',
          a: 'MAJOR.MINOR.PATCH. Bump MAJOR for breaking changes, MINOR for backwards-compatible features, PATCH for backwards-compatible fixes. Pre-releases look like `2.0.0-rc.1`.',
        },
        {
          q: 'How do you merge unfinished work in trunk-based development?',
          a: 'Behind a feature flag that is off in production, or by building it in small backwards-compatible steps (branch by abstraction), so main stays deployable.',
        },
      ],
      spoken: `"I prefer trunk-based development for services and data platforms: short-lived branches, small pull requests, CI on every PR, and main always deployable, with feature flags hiding unfinished work. GitFlow, with develop and release branches, makes more sense for products shipped as versions. On main I enable branch protection: PR required, approvals with CODEOWNERS for sensitive folders like prod Terraform, required checks, no force-push. Releases are tagged with semantic versions — major for breaking, minor for features, patch for fixes — often computed from Conventional Commits."`,
      mistakes: [
        'Long-lived feature branches in a "trunk-based" team. If a branch lives two weeks, you have merge hell and no real CI.',
        'Allowing admins to bypass branch protection. A compromised admin token can then push straight to prod.',
        'Bumping PATCH for a change that renames an API field. That is a breaking change — MAJOR.',
        'Follow-up trap: "What is a merge queue for?" Two PRs can each be green alone but break main together. A merge queue tests them in order on top of the latest main before merging.',
      ],
      takeaway: 'Short-lived branches + protected main + small reviewed PRs + SemVer tags = a codebase that is always deployable and traceable.',
    },
    {
      id: 'docker-python-services',
      title: 'Docker for Python Services: Dockerfile Basics',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A Dockerfile is the recipe for an image: start from python:3.x-slim, install requirements first (for caching), copy code, run as a non-root user, and start the app with CMD.',
      what: `**Docker** packs your app plus everything it needs (Python version, libraries, OS files) into an **image**. A running image is a **container**. The image runs the same on your laptop, in CI, and in Kubernetes.

A **Dockerfile** is the recipe. Each instruction creates a **layer** (a cached slice of the file system):
- \`FROM python:3.12-slim\` — the base image (a small Debian with Python).
- \`WORKDIR /app\` — the folder inside the image.
- \`COPY requirements.txt .\` then \`RUN pip install ...\` — install dependencies.
- \`COPY . .\` — copy your code.
- \`USER app\` — do not run as root.
- \`EXPOSE 8000\` — documents the port (does not publish it).
- \`CMD [...]\` — the command that starts the app.

For Node developers: \`requirements.txt\` is like \`package.json\` dependencies, and \`pip install\` is \`npm ci\`.

#### Deeper version
- **Layer caching:** Docker reuses a layer if its instruction and inputs did not change. Copy \`requirements.txt\` and install **before** copying the code, so a code change does not reinstall every library.
- **Slim vs alpine:** \`python:3.12-slim\` (Debian, glibc) is usually best for Python. Alpine uses musl libc, so many wheels (numpy, pandas, pyarrow) must compile from source — slow builds and odd bugs.
- **Python env vars:** \`PYTHONDONTWRITEBYTECODE=1\` (no .pyc files), \`PYTHONUNBUFFERED=1\` (logs appear immediately — important in containers), \`PIP_NO_CACHE_DIR=1\` (smaller image).
- **Exec form** \`CMD ["uvicorn", ...]\` (JSON array) makes your app PID 1 so it receives SIGTERM from Kubernetes and can shut down gracefully. Shell form \`CMD uvicorn ...\` wraps it in \`/bin/sh\`, which may not forward signals.
- **.dockerignore** keeps \`.git\`, \`.venv\`, tests data and secrets (\`.env\`) out of the build context.
- **Pin versions:** pin the base image (\`python:3.12.8-slim\` or even a digest \`@sha256:...\`) and dependencies (lock file) for reproducible builds.
- **Tags:** tag images with the git commit SHA (immutable) and optionally a SemVer; avoid deploying \`:latest\`.`,
      why: `Sensor-ingestion APIs, MQTT bridges and small data services must run identically on a developer laptop, in CI, on Kubernetes in the cloud and on an edge gateway in a store. A container image gives one tested, versioned unit to ship everywhere, with no "which Python is installed on that server?" problems.`,
      analogy: `A Docker image is like a ready-to-assemble IKEA flat-pack: every part and the instructions are in one box, and you get the same bookcase in Bengaluru or Malmö. The Dockerfile is the instruction booklet, and each layer is one step of the booklet that you can skip if it was already done.`,
      code: [
        {
          title: 'A good basic Dockerfile for a FastAPI sensor API',
          lang: 'dockerfile',
          code: `# Small Debian-based image with Python
FROM python:3.12-slim

# Python behaves better in containers with these
ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1 \\
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# 1) Dependencies first -> this layer is cached until requirements.txt changes
COPY requirements.txt .
RUN pip install -r requirements.txt

# 2) Then the code (changes often)
COPY src/ ./src/

# 3) Create and switch to a non-root user
RUN useradd --create-home --uid 10001 app
USER app

EXPOSE 8000
# Exec form: uvicorn is PID 1 and receives SIGTERM directly
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
        },
        {
          title: 'Build, run and inspect',
          lang: 'bash',
          code: `# .dockerignore should contain: .git .venv __pycache__ .env tests/data
docker build -t sensor-api:$(git rev-parse --short HEAD) .
docker run --rm -p 8000:8000 -e LOG_LEVEL=info sensor-api:$(git rev-parse --short HEAD)

docker images sensor-api          # see size
docker history sensor-api:<tag>   # see each layer and its size
docker exec -it <container> sh    # open a shell inside a running container`,
        },
      ],
      output: `\`docker build\` runs each instruction and caches the layers. On the next build after a code-only change, Docker reuses the \`pip install\` layer and only re-runs \`COPY src/\` — the build takes seconds. \`docker run -p 8000:8000\` maps port 8000 on your laptop to 8000 in the container, so the API is at http://localhost:8000. The process runs as user \`app\` (uid 10001), not root, and logs appear immediately because output is unbuffered.`,
      questions: [
        {
          q: 'Image vs container?',
          a: 'An image is a read-only template (layers + metadata). A container is a running instance of an image with its own writable layer. Many containers can run from one image.',
        },
        {
          q: 'Why copy requirements.txt before the rest of the code?',
          a: 'For layer caching. Dependencies change rarely; code changes constantly. Installing deps in an earlier layer means code changes do not trigger a full reinstall.',
        },
        {
          q: 'CMD vs ENTRYPOINT?',
          a: '`ENTRYPOINT` is the fixed executable; `CMD` gives default arguments (or the default command if there is no ENTRYPOINT). `docker run image other-args` replaces CMD but not ENTRYPOINT. Use exec (JSON) form for both.',
        },
        {
          q: 'Why python:slim rather than alpine for Python?',
          a: 'Alpine uses musl libc, so many scientific packages have no prebuilt wheels and compile from source — slower builds, bigger final images, subtle bugs. Slim (Debian, glibc) uses prebuilt wheels.',
        },
      ],
      spoken: `"For a Python service I start from python 3.12 slim, set PYTHONUNBUFFERED so logs stream immediately, copy requirements.txt and pip install first so that layer is cached, then copy the code. I create a non-root user and switch to it, and start the app with exec-form CMD so it's PID 1 and gets the SIGTERM from Kubernetes for a graceful shutdown. I add a .dockerignore to keep .git and .env out, pin the base image, and tag images with the commit SHA rather than latest."`,
      mistakes: [
        'Copying the whole project before `pip install` — every code change busts the cache and reinstalls everything.',
        'Running as root inside the container. If the app is hacked, the attacker is root in the container, and escapes are easier.',
        'Baking secrets (`.env`, keys) into the image. Anyone who can pull the image can read them, even if a later layer deletes the file.',
        'Follow-up trap: "Does EXPOSE publish the port?" No. It is documentation. `-p host:container` (or a Kubernetes Service) actually publishes it.',
      ],
      takeaway: 'Slim base, deps before code, non-root user, exec-form CMD, .dockerignore, and tag images by commit SHA.',
    },
    {
      id: 'kubernetes-architecture',
      title: 'Kubernetes from Zero: Cluster, Control Plane, Nodes and Pods',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A Kubernetes cluster is a control plane (the brain: API server, etcd, scheduler, controllers) plus worker nodes that run pods; you declare desired state in YAML and controllers keep reality matching it.',
      what: `**Kubernetes (K8s)** is a **container orchestrator**: it runs containers across many machines and keeps them healthy.

Main words:
- **Cluster** — the whole Kubernetes system: a control plane plus worker machines.
- **Node** — one machine (a VM or physical server) in the cluster that runs your containers.
- **Pod** — the smallest thing Kubernetes runs: one (or a few tightly-coupled) containers that share a network address and storage. Usually 1 pod = 1 container of your app.
- **Control plane** — the brain:
  - **API server** — the front door. \`kubectl\` and every other component talk to it.
  - **etcd** — a key-value database storing the whole cluster state.
  - **Scheduler** — picks which node a new pod should run on (based on free CPU/memory and rules).
  - **Controller manager** — loops that make reality match what you asked for (e.g. "3 replicas").
- On each node: **kubelet** (an agent that starts pods and reports health), a **container runtime** (containerd) and **kube-proxy** (network rules for Services).

The key idea is **declarative desired state**: you do not say "start a container on server 4". You say "I want 3 replicas of sensor-api version 1.4" in YAML, and Kubernetes continuously works to make it true.

#### Deeper version
- **Reconciliation loop:** every controller watches the API server, compares desired state (spec) to actual state (status) and acts on the difference. This is why a deleted pod comes back.
- **Objects** have \`apiVersion\`, \`kind\`, \`metadata\` (name, namespace, labels) and \`spec\`; Kubernetes adds \`status\`.
- **Labels and selectors** glue everything: a Deployment finds its pods with a label selector; a Service routes to pods with matching labels.
- **Managed Kubernetes** (AKS, GKE, EKS) runs the control plane for you; you only manage nodes (or not even that, with GKE Autopilot / EKS Auto Mode).
- **Networking model:** every pod gets its own IP; pods can reach each other across nodes without NAT; a **CNI** plugin (Azure CNI, Calico, Cilium) implements it.
- Kubernetes is not always the right answer: for a single small API, a managed container service (Azure Container Apps, Cloud Run, ECS/Fargate) is simpler.`,
      why: `A building data platform runs many small services: MQTT ingestion, occupancy APIs, Planon sync workers, alert processors. Running them by hand on VMs means manual restarts, manual scaling and uneven servers. Kubernetes gives self-healing (crashed pods restart), scaling, rolling updates, service discovery and one standard way to deploy everything — in the cloud and, with lightweight distributions like K3s, on edge gateways.`,
      analogy: `Kubernetes is like a restaurant manager. You (the owner) write on the board: "always 3 cooks on the grill, 2 at the salad bar". The manager (control plane) keeps watching. If a cook goes home sick (pod crashes), the manager calls in another. The kitchen stations are nodes, the cooks are pods, and the manager's notebook is etcd.`,
      code: [
        {
          title: 'The simplest pod (you rarely create bare pods in real life)',
          lang: 'yaml',
          code: `apiVersion: v1
kind: Pod
metadata:
  name: sensor-api
  labels:
    app: sensor-api          # labels are how other objects find this pod
spec:
  containers:
    - name: api
      image: myregistry.azurecr.io/sensor-api:3f2a1c9
      ports:
        - containerPort: 8000`,
        },
        {
          title: 'Look at the cluster',
          lang: 'bash',
          code: `kubectl cluster-info                 # where is the API server?
kubectl get nodes -o wide            # the machines
kubectl apply -f pod.yaml            # send desired state to the API server
kubectl get pods -o wide             # which node did the scheduler pick?
kubectl describe pod sensor-api      # events: Scheduled, Pulling, Started
kubectl delete pod sensor-api        # a bare pod is gone for good (no controller)`,
        },
      ],
      output: `\`kubectl apply\` sends the YAML to the API server, which stores it in etcd. The scheduler sees an unscheduled pod and assigns a node. The kubelet on that node pulls the image and starts the container. \`kubectl describe\` shows these events in order. Because this is a bare pod with no controller, deleting it (or the node dying) means it is not recreated — which is why real apps use a **Deployment**.`,
      questions: [
        {
          q: 'What are the main components of the Kubernetes control plane?',
          a: 'The API server (front door), etcd (state store), the scheduler (assigns pods to nodes) and the controller manager (reconciliation loops). Managed services also run a cloud controller manager for load balancers and disks.',
        },
        {
          q: 'What runs on a worker node?',
          a: 'The kubelet (starts and watches pods), a container runtime like containerd, and kube-proxy (or an eBPF replacement like Cilium) for Service networking.',
        },
        {
          q: 'What is a pod and why not just a container?',
          a: 'A pod is a group of one or more containers that share a network namespace (same IP and localhost) and volumes. It lets helper containers (sidecars, like a log shipper) sit next to the main app.',
        },
        {
          q: 'What does "declarative" mean in Kubernetes?',
          a: 'You describe the desired end state in YAML; controllers continuously reconcile the actual state toward it. You do not script the steps.',
        },
      ],
      spoken: `"A Kubernetes cluster has a control plane and worker nodes. The control plane has the API server — everything talks to it — etcd, which stores the cluster state, the scheduler, which places pods on nodes, and controllers, which run reconciliation loops. Each node runs the kubelet and a container runtime. The smallest unit is a pod, usually one container. Everything is declarative: I say I want three replicas of version 1.4, and the controllers keep making reality match, restarting or rescheduling pods when something dies."`,
      mistakes: [
        'Thinking a pod is permanent. Pods are disposable: they get new IPs and names when recreated. Never hard-code pod IPs.',
        'Creating bare pods in production. Use a Deployment (or StatefulSet, Job…) so a controller recreates them.',
        'Saying "Kubernetes runs Docker". Modern clusters use containerd or CRI-O; Docker-built images still run because they follow the OCI image standard.',
        'Follow-up trap: "What happens if etcd is lost?" The cluster loses its memory of all objects. That is why etcd is replicated and backed up — managed services do this for you.',
      ],
      takeaway: 'Control plane (API server, etcd, scheduler, controllers) + nodes (kubelet, runtime) + declarative desired state reconciled forever.',
    },
    {
      id: 'k8s-pods-deployments',
      title: 'Deployments, ReplicaSets and Rolling Updates',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A Deployment manages a ReplicaSet, which keeps N identical pods running; changing the image triggers a rolling update that replaces pods gradually and can be rolled back.',
      what: `You almost never create pods directly. You create a **Deployment**.

- **Deployment** — says "run N copies (**replicas**) of this pod template, and update them safely".
- **ReplicaSet** — created by the Deployment; its only job is "keep exactly N pods with these labels alive". You do not touch it yourself.
- **Rolling update** — when you change the pod template (usually a new image tag), the Deployment creates a **new ReplicaSet** and slowly shifts pods from old to new, so there is no downtime.
- **Rollback** — the old ReplicaSet is kept (scaled to 0), so you can go back with \`kubectl rollout undo\`.

#### Deeper version
- **maxSurge** — how many extra pods may exist during an update (e.g. 25% or 1). **maxUnavailable** — how many pods may be down during the update. \`maxUnavailable: 0, maxSurge: 1\` = never drop below the desired count.
- The rollout only continues when new pods become **Ready** (readiness probe passes). Without a readiness probe, a broken pod counts as ready as soon as it starts.
- \`revisionHistoryLimit\` controls how many old ReplicaSets are kept for rollback.
- \`strategy: Recreate\` kills all old pods first — needed when two versions must never run together (e.g. a single consumer that holds a lock), at the cost of downtime.
- \`progressDeadlineSeconds\` marks a rollout as failed if it makes no progress; CI can watch it with \`kubectl rollout status --timeout\`.
- **Pod template hash label** on each ReplicaSet keeps old and new pods apart.
- Deployments are for **stateless** apps. Databases or brokers that need stable identity and disks use **StatefulSets**.`,
      why: `The occupancy API must keep serving dashboards while you ship a new version. A Deployment gives zero-downtime rolling updates, automatic replacement of crashed pods, easy scaling (\`replicas: 6\` for business hours) and a one-command rollback when the new version misbehaves.`,
      analogy: `A Deployment is like replacing light bulbs in an office one at a time. You take out one old bulb only after a new one is screwed in and shining (ready). The office is never dark. If the new bulbs flicker, you put the old ones back — you kept them in a box (the old ReplicaSet).`,
      code: [
        {
          title: 'Deployment for the occupancy API with a safe rolling update',
          lang: 'yaml',
          code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: occupancy-api
  namespace: buildings
  labels: { app: occupancy-api }
spec:
  replicas: 3
  revisionHistoryLimit: 5
  selector:
    matchLabels: { app: occupancy-api }     # must match the template labels
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1          # at most 4 pods during the update
      maxUnavailable: 0    # never fewer than 3 ready pods
  template:
    metadata:
      labels: { app: occupancy-api }
    spec:
      containers:
        - name: api
          image: myregistry.azurecr.io/occupancy-api:3f2a1c9   # commit SHA tag
          ports:
            - containerPort: 8000
          readinessProbe:                    # rollout waits for this
            httpGet: { path: /healthz/ready, port: 8000 }
            periodSeconds: 5`,
        },
        {
          title: 'Update, watch, roll back',
          lang: 'bash',
          code: `kubectl apply -f deployment.yaml
kubectl -n buildings set image deploy/occupancy-api api=myregistry.azurecr.io/occupancy-api:9b7e0d2
kubectl -n buildings rollout status deploy/occupancy-api --timeout=5m
kubectl -n buildings get rs                       # old RS scaled to 0, new RS at 3
kubectl -n buildings rollout history deploy/occupancy-api
kubectl -n buildings rollout undo deploy/occupancy-api   # back to previous revision
kubectl -n buildings scale deploy/occupancy-api --replicas=6`,
        },
      ],
      output: `After \`set image\`, the Deployment creates a new ReplicaSet. With \`maxSurge: 1, maxUnavailable: 0\`, it starts 1 new pod (4 total), waits for its readiness probe, then removes 1 old pod, and repeats until 3 new pods run. \`rollout status\` blocks until done or fails after 5 minutes — perfect for a CI step. \`get rs\` shows two ReplicaSets: the new one with 3 pods and the old one with 0, kept for \`rollout undo\`.`,
      questions: [
        {
          q: 'Deployment vs ReplicaSet?',
          a: 'A ReplicaSet keeps N identical pods running. A Deployment manages ReplicaSets over time — it creates a new one per template change and shifts pods between them for rolling updates and rollbacks. You work with Deployments.',
        },
        {
          q: 'How does a zero-downtime rolling update work?',
          a: 'New pods are created (bounded by maxSurge), and old pods are removed only when new ones pass readiness (bounded by maxUnavailable). With a readiness probe and graceful shutdown handling SIGTERM, users see no errors.',
        },
        {
          q: 'How do you roll back?',
          a: '`kubectl rollout undo deployment/name` (optionally `--to-revision=N`). In a GitOps setup you revert the commit instead so Git stays the source of truth.',
        },
        {
          q: 'When would you use the Recreate strategy?',
          a: 'When old and new versions must not run at the same time — e.g. an incompatible schema change or a singleton worker — and a short downtime is acceptable.',
        },
      ],
      spoken: `"A Deployment is how I run a stateless service. It owns a ReplicaSet, which keeps N identical pods alive. When I change the image tag, the Deployment creates a new ReplicaSet and does a rolling update, bounded by maxSurge and maxUnavailable, only removing old pods when new ones pass their readiness probe. The old ReplicaSet is kept at zero so I can roll back with rollout undo. In CI I run kubectl rollout status with a timeout so the pipeline fails if the new version never becomes ready."`,
      mistakes: [
        'No readiness probe: Kubernetes marks new pods ready instantly, the rollout races ahead and traffic hits pods that are still loading.',
        'Using `:latest` tags. Changing what `latest` points to does not change the pod template, so no rollout happens — and you cannot tell which version runs.',
        'Editing the ReplicaSet directly. The Deployment will overwrite it.',
        'Follow-up trap: "Can you change the selector of a Deployment?" No — `spec.selector` is immutable in apps/v1. You must create a new Deployment.',
      ],
      takeaway: 'Deployment → ReplicaSet → pods; rolling updates gated by readiness, rollback via the kept old ReplicaSet.',
    },
    {
      id: 'k8s-services-ingress',
      title: 'Kubernetes Services (ClusterIP, NodePort, LoadBalancer) and Ingress',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'A Service gives a changing set of pods one stable name and IP; ClusterIP is internal, NodePort opens a port on every node, LoadBalancer gets a cloud load balancer; Ingress (or the newer Gateway API) routes HTTP by host and path.',
      what: `Pods come and go and get new IPs. A **Service** gives them **one stable name and IP** and load-balances traffic across all pods whose labels match its **selector**.

Service types:
- **ClusterIP** (default) — reachable only **inside** the cluster, at a DNS name like \`occupancy-api.buildings.svc.cluster.local\` (or just \`occupancy-api\` from the same namespace). Used for service-to-service calls.
- **NodePort** — also opens a fixed port (30000–32767) on **every node**. Mostly for testing or bare-metal/edge setups.
- **LoadBalancer** — asks the cloud (Azure, GCP, AWS) to create a real **external load balancer** with a public or private IP. One per Service — can get expensive.
- **Headless** (\`clusterIP: None\`) — no virtual IP; DNS returns each pod's IP. Used by StatefulSets (databases, Kafka).

**Ingress** — one entry point for **HTTP/HTTPS** that routes by host name and path (\`api.buildings.example.com/occupancy\` → occupancy Service, \`/energy\` → energy Service). An Ingress object is just rules; an **Ingress controller** (NGINX, Traefik, Azure Application Gateway for Containers, GKE's controller) actually does the routing. It also terminates **TLS** (HTTPS certificates).

#### Deeper version
- A Service's **Endpoints / EndpointSlices** list only **Ready** pods — this is how readiness probes take a pod out of traffic.
- \`port\` is the Service port; \`targetPort\` is the container port. Getting these wrong is a classic bug.
- **kube-proxy** (iptables/IPVS) or an eBPF data plane (Cilium) implements the virtual IP.
- **Gateway API** (\`Gateway\`, \`HTTPRoute\` resources) is the newer, more expressive successor to Ingress (role separation, traffic splitting for canaries, TCP/gRPC). **Version honesty:** in late 2025 the Kubernetes project announced the retirement of the community **ingress-nginx** controller (best-effort maintenance ending around March 2026) and points users to Gateway API implementations — check the current status before choosing a controller.
- **cert-manager** automates TLS certificates (e.g. from Let's Encrypt or an internal CA).
- Internal-only services in Azure use an annotation for an **internal load balancer** so building data APIs are not exposed to the internet.`,
      why: `The energy dashboard (React) must call the occupancy API without knowing which pods exist right now. A Service gives a stable address and spreads load. Ingress lets many APIs share one load balancer and one TLS setup instead of paying for a public IP per service.`,
      analogy: `A Service is like a company's main phone number: callers dial one number, and the switchboard forwards the call to whichever support agent (pod) is free and at work today. Ingress is the reception desk in the lobby that reads the visitor's request ("energy team, please") and sends them to the right floor.`,
      code: [
        {
          title: 'ClusterIP Service + Ingress for two building APIs',
          lang: 'yaml',
          code: `apiVersion: v1
kind: Service
metadata:
  name: occupancy-api
  namespace: buildings
spec:
  type: ClusterIP
  selector:
    app: occupancy-api        # sends traffic to READY pods with this label
  ports:
    - port: 80                # what clients call
      targetPort: 8000        # what the container listens on
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: buildings-api
  namespace: buildings
spec:
  ingressClassName: nginx     # which controller handles it
  tls:
    - hosts: [api.buildings.example.com]
      secretName: buildings-api-tls      # certificate (e.g. from cert-manager)
  rules:
    - host: api.buildings.example.com
      http:
        paths:
          - path: /occupancy
            pathType: Prefix
            backend:
              service: { name: occupancy-api, port: { number: 80 } }
          - path: /energy
            pathType: Prefix
            backend:
              service: { name: energy-api, port: { number: 80 } }`,
        },
        {
          title: 'Test from inside the cluster and check endpoints',
          lang: 'bash',
          code: `kubectl -n buildings get svc,endpointslices
# temporary pod with curl, removed after exit
kubectl -n buildings run tmp --rm -it --image=curlimages/curl -- \\
  curl -s http://occupancy-api/healthz
# reach a service from your laptop without any Ingress
kubectl -n buildings port-forward svc/occupancy-api 8080:80`,
        },
      ],
      output: `The Service gets a stable cluster IP and DNS name \`occupancy-api.buildings\`. Calls to port 80 are forwarded to port 8000 on any ready pod labelled \`app: occupancy-api\`. The Ingress tells the NGINX controller: for host \`api.buildings.example.com\`, send \`/occupancy...\` to the occupancy Service and \`/energy...\` to the energy Service, using the TLS certificate in \`buildings-api-tls\`. If no pods are ready, \`get endpointslices\` shows no addresses — the most common reason a Service "doesn't work".`,
      questions: [
        {
          q: 'Explain the Service types.',
          a: 'ClusterIP: internal virtual IP and DNS. NodePort: ClusterIP plus a port on every node. LoadBalancer: NodePort plus a cloud load balancer. Headless: no virtual IP, DNS returns pod IPs. ExternalName: a DNS alias to an outside name.',
        },
        {
          q: 'Ingress vs LoadBalancer Service?',
          a: 'A LoadBalancer Service exposes one service at layer 4 (TCP) with its own cloud LB. Ingress is layer 7 (HTTP) routing by host/path for many services behind one entry point, with TLS termination. Ingress needs a controller.',
        },
        {
          q: 'My Service returns connection refused / no endpoints. What do you check?',
          a: 'That the selector matches the pod labels, that pods are Ready (readiness probe), and that targetPort matches the container port. `kubectl get endpointslices` and `kubectl describe svc` show it quickly.',
        },
        {
          q: 'What is the Gateway API?',
          a: 'The newer Kubernetes API for traffic routing (GatewayClass, Gateway, HTTPRoute). It separates infra and app team roles and supports weighted traffic splits, headers and more protocols. It is the recommended direction over Ingress.',
        },
      ],
      spoken: `"Pods are ephemeral, so a Service gives them a stable name and IP and load-balances across ready pods that match its label selector. ClusterIP is internal and is what services use to talk to each other; NodePort opens a port on every node; LoadBalancer provisions a cloud load balancer. For HTTP I put one Ingress or, increasingly, a Gateway API Gateway in front, routing by host and path to many services and terminating TLS with cert-manager. When a Service returns nothing, I check the selector, readiness and targetPort."`,
      mistakes: [
        'Mixing `port` and `targetPort`. Clients use `port`; the container must listen on `targetPort`.',
        'A typo in the selector labels — the Service has zero endpoints and silently sends nowhere.',
        'Creating a LoadBalancer per microservice — many public IPs, cost and attack surface. Use one Ingress/Gateway, and internal load balancers for private APIs.',
        'Follow-up trap: "Does an Ingress work by itself?" No, it is only rules. Without an installed Ingress controller nothing happens.',
      ],
      takeaway: 'Service = stable name + load balancing over ready pods; Ingress/Gateway = HTTP routing and TLS for many services behind one entry point.',
    },
    {
      id: 'k8s-configmaps-secrets-namespaces',
      title: 'ConfigMaps, Secrets and Namespaces',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'ConfigMaps hold non-secret config, Secrets hold sensitive values (only base64-encoded by default, not encrypted), and namespaces split a cluster into separate areas for teams or environments.',
      what: `Your image should be the same in every environment; the **configuration** changes. Kubernetes has two objects for that:

- **ConfigMap** — plain key/value config: log level, MQTT broker host, feature flags, a whole config file.
- **Secret** — sensitive values: database password, Event Hubs connection string, API tokens. Stored **base64-encoded** — which is **encoding, not encryption**. Anyone who can read the Secret can decode it.

Pods use them as **environment variables** or as **files** mounted into a folder.

A **namespace** is a folder inside the cluster that groups objects: \`buildings\`, \`ingestion\`, \`monitoring\`. Names only need to be unique inside a namespace. You can apply **RBAC** (who may do what), **resource quotas** and **network policies** per namespace.

#### Deeper version
- **Real secret security:**
  - Turn on **encryption at rest** for etcd (managed clusters do it by default or with a KMS key).
  - Restrict \`get/list secrets\` with **RBAC** — "list" reveals values too.
  - Better: keep the secret in **Azure Key Vault / GCP Secret Manager / AWS Secrets Manager** and sync it in with the **External Secrets Operator** or mount it with the **Secrets Store CSI Driver**. Use **workload identity** so the pod can read the vault without any stored credential.
  - For GitOps, store only **encrypted** secrets in Git (SOPS, Sealed Secrets).
- **Env vars vs mounted files:** env vars are fixed at pod start — a changed ConfigMap is not seen until restart. Mounted files are updated by the kubelet after a delay (not for \`subPath\` mounts), but your app must re-read them. A common pattern is to put a hash of the config in a pod annotation so a config change triggers a rollout (Helm does this with \`sha256sum\`).
- **Immutable** ConfigMaps/Secrets (\`immutable: true\`) protect against accidental edits and reduce API load.
- **Namespaces are not a hard security boundary** by themselves. Pods in different namespaces can talk unless you add **NetworkPolicies**. For strong isolation (prod vs dev, different customers) use separate clusters.
- Default namespaces: \`default\`, \`kube-system\` (cluster components), \`kube-public\`, \`kube-node-lease\`.`,
      why: `The same \`sensor-ingest\` image runs in dev (pointing at a test MQTT broker) and in prod (pointing at the real broker with real credentials). Config and secrets outside the image make that possible, and keeping passwords out of images and Git is basic security that interviewers expect.`,
      analogy: `The container image is a phone straight from the factory — identical for everyone. The ConfigMap is your settings (language, wallpaper). The Secret is your PIN — you would not print it on the box. Namespaces are separate apartments in one building: shared walls and plumbing, but each has its own door and keys.`,
      code: [
        {
          title: 'ConfigMap + Secret used as env vars and as a file',
          lang: 'yaml',
          code: `apiVersion: v1
kind: ConfigMap
metadata: { name: ingest-config, namespace: ingestion }
data:
  MQTT_HOST: mqtt.dev.buildings.internal
  LOG_LEVEL: info
  topics.yaml: |
    subscribe:
      - "site/+/building/+/energy/#"
      - "site/+/building/+/occupancy/#"
---
apiVersion: v1
kind: Secret
metadata: { name: ingest-secrets, namespace: ingestion }
type: Opaque
stringData:                      # plain text here; stored base64-encoded
  MQTT_PASSWORD: change-me-in-key-vault
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: sensor-ingest, namespace: ingestion }
spec:
  replicas: 2
  selector: { matchLabels: { app: sensor-ingest } }
  template:
    metadata: { labels: { app: sensor-ingest } }
    spec:
      containers:
        - name: ingest
          image: myregistry.azurecr.io/sensor-ingest:3f2a1c9
          envFrom:
            - configMapRef: { name: ingest-config }   # MQTT_HOST, LOG_LEVEL
            - secretRef: { name: ingest-secrets }     # MQTT_PASSWORD
          volumeMounts:
            - { name: cfg, mountPath: /etc/ingest, readOnly: true }
      volumes:
        - name: cfg
          configMap:
            name: ingest-config
            items: [{ key: topics.yaml, path: topics.yaml }]`,
        },
        {
          title: 'Namespaces and the "base64 is not encryption" demo',
          lang: 'bash',
          code: `kubectl create namespace ingestion
kubectl config set-context --current --namespace=ingestion   # default ns for kubectl
kubectl get secret ingest-secrets -o jsonpath='{.data.MQTT_PASSWORD}' | base64 -d
# -> prints the password in clear text: anyone with "get secrets" can read it`,
        },
      ],
      output: `The pod gets \`MQTT_HOST\`, \`LOG_LEVEL\` and \`MQTT_PASSWORD\` as environment variables, and a file \`/etc/ingest/topics.yaml\` with the MQTT topic filters (\`+\` matches one level, \`#\` matches everything below). The last command shows the "secret" decoded in one line — proof that Secrets need RBAC, encryption at rest, and ideally a real vault behind them. (In a real repo you would never commit that Secret YAML; it would come from Key Vault via External Secrets.)`,
      questions: [
        {
          q: 'ConfigMap vs Secret?',
          a: 'Both hold key/value config for pods. Secrets are meant for sensitive data: they are base64-encoded, can be encrypted at rest, have tighter RBAC and are not shown in plain `describe` output. But base64 is not encryption.',
        },
        {
          q: 'Are Kubernetes Secrets secure?',
          a: 'Only partly. By default they are base64 in etcd. You need encryption at rest (KMS), strict RBAC, and ideally an external vault (Key Vault, Secret Manager) synced via External Secrets Operator or the CSI driver, with workload identity.',
        },
        {
          q: 'If I update a ConfigMap, does my pod see it?',
          a: 'Env vars: no, only after the pod restarts. Mounted files: yes, eventually (except subPath), but the app must reload them. Usually you trigger a rolling restart, e.g. with a config-hash annotation.',
        },
        {
          q: 'What are namespaces for? Are they a security boundary?',
          a: 'They group resources and scope names, RBAC, quotas and policies. They are a soft boundary: without NetworkPolicies, pods across namespaces can talk. For hard isolation use separate clusters.',
        },
      ],
      spoken: `"I keep the image identical across environments and inject config at runtime: ConfigMaps for non-sensitive settings like the MQTT host, Secrets for credentials. I always point out that Secrets are only base64-encoded, so I enable encryption at rest, lock down RBAC, and in practice keep the real values in Key Vault or Secret Manager, synced by the External Secrets Operator with workload identity, so nothing sensitive is ever in Git. Namespaces separate teams or apps and carry RBAC and quotas, but for real isolation I add NetworkPolicies or use separate clusters for prod."`,
      mistakes: [
        'Committing Secret YAML to Git because "it is encoded". base64 decodes in one command.',
        'Expecting env vars to change when the ConfigMap changes — they do not until the pod restarts.',
        'Giving a CI service account `list secrets` across the cluster. Listing returns the values.',
        'Follow-up trap: "Dev and prod in the same cluster with namespaces — OK?" Possible for small setups with strict RBAC, quotas and network policies, but most companies keep prod in its own cluster (and subscription/project) to limit blast radius.',
      ],
      takeaway: 'Config outside the image: ConfigMaps for settings, Secrets (backed by a real vault) for credentials, namespaces for grouping — not for hard isolation.',
    },
    {
      id: 'kubectl-essentials',
      title: 'kubectl Essentials: the Commands You Use Every Day',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'get, describe, logs, exec, apply, rollout, port-forward, top and contexts — the handful of kubectl commands that cover 90% of daily Kubernetes work and debugging.',
      what: `**kubectl** is the command-line tool that talks to the Kubernetes API server. It reads your **kubeconfig** file (\`~/.kube/config\`), which lists clusters, users and **contexts** (cluster + user + default namespace).

The everyday commands:
- \`kubectl get <kind>\` — list things (\`pods\`, \`deploy\`, \`svc\`, \`nodes\`, \`all\`).
- \`kubectl describe <kind> <name>\` — details **plus recent events** (the first place to look when something is wrong).
- \`kubectl logs <pod>\` — the container's stdout/stderr.
- \`kubectl exec -it <pod> -- sh\` — open a shell inside a container.
- \`kubectl apply -f file.yaml\` — create or update objects from YAML (declarative).
- \`kubectl delete -f file.yaml\` — delete them.
- \`kubectl rollout status|history|undo|restart deploy/<name>\` — manage rollouts.
- \`kubectl port-forward svc/<name> 8080:80\` — reach a service from your laptop.
- \`kubectl top pods\` — live CPU/memory (needs metrics-server).
- \`kubectl config get-contexts\` / \`use-context\` — switch clusters.

#### Deeper version
- **Output:** \`-o wide\`, \`-o yaml\`, \`-o jsonpath='{...}'\`, \`--show-labels\`, \`-l app=x\` (label selector), \`-A\` (all namespaces), \`-w\` (watch).
- **Logs:** \`--previous\` (logs of the crashed container before the restart — vital for CrashLoopBackOff), \`-f\` (follow), \`--since=10m\`, \`-c <container>\` for multi-container pods, \`deploy/<name>\` to pick a pod automatically.
- **Events:** \`kubectl get events --sort-by=.lastTimestamp\`.
- **Dry runs and diffs:** \`kubectl diff -f\` shows what would change; \`kubectl apply --dry-run=server\` validates against the API; \`kubectl create deploy x --image=y --dry-run=client -o yaml\` generates YAML skeletons.
- **Debugging:** \`kubectl debug\` adds an **ephemeral container** with tools (curl, nslookup) to a running pod whose image has no shell (distroless).
- **Permissions:** \`kubectl auth can-i create deployments -n buildings --as=system:serviceaccount:ci:deployer\`.
- **explain:** \`kubectl explain deployment.spec.strategy\` documents any field offline.
- In production, humans should mostly **read** with kubectl; **changes** go through CI/CD or GitOps so they are reviewed and repeatable.`,
      why: `In an interview they may hand you a broken cluster scenario ("pods keep restarting") and expect you to say exactly which commands you would run. Knowing kubectl fluently is the difference between "I have used Kubernetes" and "I can operate Kubernetes".`,
      analogy: `kubectl is the TV remote for your cluster. \`get\` is the channel list, \`describe\` is the info button, \`logs\` is the subtitles, \`exec\` is opening the back panel, and \`apply\` is setting your favourite channels from a saved list.`,
      code: [
        {
          title: 'A typical debugging session',
          lang: 'bash',
          code: `kubectl config use-context aks-buildings-dev        # make sure you are on DEV
kubectl get pods -n ingestion -o wide                # status, restarts, node
kubectl describe pod sensor-ingest-7c9f8-abcde -n ingestion   # look at Events at the bottom
kubectl logs sensor-ingest-7c9f8-abcde -n ingestion --previous # why did it crash?
kubectl logs deploy/sensor-ingest -n ingestion -f --since=10m
kubectl get events -n ingestion --sort-by=.lastTimestamp | tail -20
kubectl top pods -n ingestion                        # memory close to the limit?
kubectl exec -it deploy/sensor-ingest -n ingestion -- sh -c 'env | grep MQTT'
kubectl debug -it sensor-ingest-7c9f8-abcde -n ingestion --image=busybox --target=ingest`,
        },
        {
          title: 'Safe changes and useful queries',
          lang: 'bash',
          code: `kubectl diff -f k8s/                                 # what would change?
kubectl apply -f k8s/ --dry-run=server                # validate on the server
kubectl apply -f k8s/
kubectl rollout restart deploy/sensor-ingest -n ingestion   # pick up new ConfigMap
kubectl get pods -A -o jsonpath='{range .items[*]}{.metadata.namespace}{"\\t"}{.spec.containers[*].image}{"\\n"}{end}'
kubectl auth can-i delete pods -n ingestion`,
        },
      ],
      output: `The session goes from broad to narrow: which pods are unhealthy (\`get\`), what Kubernetes says about them (\`describe\` events: image pull errors, failed probes, OOMKilled), what the app said before dying (\`logs --previous\`), resource usage (\`top\`), and finally inside the container (\`exec\`, or \`debug\` for images without a shell). The jsonpath query prints every running image per namespace — handy to find who still runs an old version.`,
      questions: [
        {
          q: 'A pod is not starting. Which commands do you run first?',
          a: '`kubectl get pods` (status and restarts), `kubectl describe pod` (events), `kubectl logs --previous` (crash output), then `kubectl get events` and `kubectl top` as needed.',
        },
        {
          q: 'kubectl apply vs kubectl create?',
          a: '`create` is imperative and fails if the object exists. `apply` is declarative: it creates or updates to match the file, tracking what you last applied. Use apply (or GitOps) for real config.',
        },
        {
          q: 'How do you reach a ClusterIP service from your laptop?',
          a: '`kubectl port-forward svc/name 8080:80` — it tunnels through the API server. No Ingress needed, good for debugging.',
        },
        {
          q: 'How do you debug a distroless container with no shell?',
          a: '`kubectl debug -it pod --image=busybox --target=container` adds an ephemeral debug container that shares the process namespace.',
        },
      ],
      spoken: `"Day to day I use get to see status and restarts, describe to read the events at the bottom, logs with --previous to see why a container crashed, and top to check memory and CPU. exec or kubectl debug gets me inside a container. For changes I prefer kubectl diff and apply from files — or really, GitOps — over imperative edits, and I'm careful to check my context so I'm never accidentally on prod. rollout status, history and undo cover deployments."`,
      mistakes: [
        'Running commands against the wrong context (prod instead of dev). Show the context in your shell prompt, and keep prod access separate.',
        'Reading `kubectl logs` of a restarted pod and seeing nothing useful — you needed `--previous`.',
        'Fixing production with `kubectl edit`. The next deploy overwrites it and nobody knows what changed. Fix the source YAML and redeploy.',
        'Follow-up trap: "`kubectl top` says error: Metrics API not available?" metrics-server is not installed (managed clusters usually include it).',
      ],
      takeaway: 'get → describe → logs --previous → top → exec/debug; and make changes through files and pipelines, not live edits.',
    },
    {
      id: 'terraform-basics',
      title: 'Terraform Basics: Providers, Resources, Data Sources, Variables, Outputs, Locals and the Workflow',
      level: 'basic',
      priority: 'must',
      frequency: 'very common',
      summary: 'Terraform reads .tf files (HCL) describing desired infrastructure; providers talk to cloud APIs; resources create things, data sources read existing things; init → plan → apply → destroy.',
      what: `**Terraform** (by HashiCorp) is the most common **Infrastructure as Code** tool. You write \`.tf\` files in **HCL** (HashiCorp Configuration Language — a JSON-like, readable config language). Terraform figures out what to create, change or delete.

Main pieces:
- **Provider** — a plugin that knows one platform's API: \`azurerm\` (Azure), \`google\` (GCP), \`aws\`, \`databricks\`, \`kubernetes\`, \`helm\`.
- **Resource** — something Terraform **creates and manages**: \`azurerm_storage_account\`, \`google_pubsub_topic\`.
- **Data source** — something that **already exists** that Terraform only **reads**: "look up the existing resource group / the current subscription".
- **Variable** (input) — a parameter: \`var.environment\`, \`var.location\`.
- **Output** — a value Terraform prints or passes on: the storage account name, the cluster ID.
- **Local** — a named helper value computed inside the config: \`local.name_prefix\`, common tags.
- **State** — a file (\`terraform.tfstate\`) where Terraform remembers which real objects it manages (more in the state topic).

The workflow:
1. \`terraform init\` — downloads providers and configures the backend.
2. \`terraform fmt\` / \`terraform validate\` — format and check syntax.
3. \`terraform plan\` — shows the **diff**: \`+\` create, \`~\` update in place, \`-/+\` replace, \`-\` destroy.
4. \`terraform apply\` — makes the changes (after you confirm).
5. \`terraform destroy\` — deletes everything this config manages.

#### Deeper version
- **Declarative + dependency graph:** Terraform builds a graph from references (\`azurerm_storage_account.raw.id\`) and creates things in the right order, in parallel where possible. \`depends_on\` is only for hidden dependencies.
- **Pin versions:** \`required_version\` for Terraform and \`required_providers\` with version constraints (\`~> 4.0\`). Commit \`.terraform.lock.hcl\` so everyone uses the same provider builds.
- **Variable features:** \`type\` (string, number, bool, list, map, object), \`default\`, \`description\`, \`validation\` blocks, \`sensitive = true\` (hidden in output, but still stored in state!). Values come from \`*.tfvars\` files, \`-var\`, or env vars \`TF_VAR_name\`.
- **Plan files:** \`terraform plan -out=tfplan\` then \`terraform apply tfplan\` applies *exactly* what was reviewed — essential in CI.
- **Lifecycle meta-arguments:** \`prevent_destroy\`, \`create_before_destroy\`, \`ignore_changes\` (e.g. tags set by another system).
- **Replace vs update:** some attribute changes (like a storage account's name or location) force a **replacement** — Terraform destroys and recreates. Always read the plan for \`-/+\` on stateful resources.
- **Version honesty:** azurerm v4 (2024) made \`subscription_id\` required in the provider block; check provider docs for your major version.`,
      why: `IKEA's building platform needs the same storage, networking, Databricks workspaces and Kubernetes clusters in dev, test and prod, and across regions. Clicking that together in portals is slow, error-prone and leaves no history. Terraform makes infrastructure reviewable (plans on pull requests), repeatable (same code, different variables per environment) and recoverable (rebuild from code).`,
      analogy: `Terraform is like an architect's blueprint plus a builder who checks the site. You draw the house you want (the .tf files). The builder compares it with what is already built (the state + real cloud), shows you a list "add one window, move one door" (the plan), and only builds after you sign (apply).`,
      code: [
        {
          title: 'main.tf — storage for raw sensor data on Azure',
          lang: 'text',
          code: `terraform {
  required_version = ">= 1.6"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

# DATA SOURCE: read a resource group someone else created
data "azurerm_resource_group" "platform" {
  name = "rg-buildings-\${var.environment}"
}

locals {
  name_prefix = "bldg\${var.environment}"           # e.g. bldgdev
  tags = {
    environment = var.environment
    owner       = "data-platform"
    cost_center = "real-estate"
  }
}

# RESOURCE: a storage account (ADLS Gen2) Terraform creates and manages
resource "azurerm_storage_account" "lake" {
  name                     = "\${local.name_prefix}lake"   # globally unique, lowercase
  resource_group_name      = data.azurerm_resource_group.platform.name
  location                 = data.azurerm_resource_group.platform.location
  account_tier             = "Standard"
  account_replication_type = var.environment == "prod" ? "ZRS" : "LRS"
  is_hns_enabled           = true                          # hierarchical namespace = ADLS Gen2
  min_tls_version          = "TLS1_2"
  tags                     = local.tags

  lifecycle {
    prevent_destroy = true      # a typo must never delete the data lake
  }
}

resource "azurerm_storage_container" "raw" {
  name               = "raw"
  storage_account_id = azurerm_storage_account.lake.id   # reference -> dependency
}`,
        },
        {
          title: 'variables.tf, outputs.tf, dev.tfvars',
          lang: 'text',
          code: `# variables.tf
variable "environment" {
  type        = string
  description = "dev, test or prod"
  validation {
    condition     = contains(["dev", "test", "prod"], var.environment)
    error_message = "environment must be dev, test or prod."
  }
}

variable "subscription_id" {
  type = string
}

# outputs.tf
output "lake_name" {
  value = azurerm_storage_account.lake.name
}

output "lake_dfs_endpoint" {
  value = azurerm_storage_account.lake.primary_dfs_endpoint
}

# envs/dev.tfvars
environment     = "dev"
subscription_id = "00000000-0000-0000-0000-000000000000"`,
        },
        {
          title: 'The workflow',
          lang: 'bash',
          code: `terraform init                       # download azurerm, set up backend
terraform fmt -recursive             # format all .tf files
terraform validate                   # syntax and type check
terraform plan -var-file=envs/dev.tfvars -out=tfplan   # review the diff
terraform apply tfplan               # apply exactly that plan
terraform output lake_dfs_endpoint   # read an output
terraform destroy -var-file=envs/dev.tfvars            # dev only! (prevent_destroy blocks the lake)`,
        },
      ],
      output: `\`init\` downloads the azurerm provider (and writes \`.terraform.lock.hcl\`). \`plan\` reads the existing resource group through the data source, then shows \`+ azurerm_storage_account.lake\` and \`+ azurerm_storage_container.raw\` — "2 to add, 0 to change, 0 to destroy". \`apply tfplan\` creates the storage account first and then the container (because the container references the account's id). Outputs print the lake name and its DFS endpoint (the URL Databricks uses with \`abfss://\`). In dev the replication is LRS; with \`environment = "prod"\` the same code creates a ZRS (zone-redundant) account. \`destroy\` fails on purpose because of \`prevent_destroy\`.

(Note: in recent azurerm 4.x versions, \`azurerm_storage_container\` accepts \`storage_account_id\`; older code used \`storage_account_name\`. Check the provider version you pin.)`,
      questions: [
        {
          q: 'Resource vs data source?',
          a: 'A resource is created, updated and destroyed by Terraform and tracked in state. A data source only reads something that already exists (managed elsewhere) so you can reference its attributes.',
        },
        {
          q: 'Variables vs locals vs outputs?',
          a: 'Variables are inputs set from outside (tfvars, CLI, env). Locals are internal computed values to avoid repetition. Outputs expose values to the user, to CI, or to a parent module.',
        },
        {
          q: 'What does terraform plan do, and why save it with -out?',
          a: 'It refreshes real state, compares it with the config and shows the changes. Saving it lets `apply` execute exactly the reviewed plan, not a new plan that might differ if something changed in between.',
        },
        {
          q: 'What does ~> 4.0 mean in a version constraint?',
          a: 'Pessimistic constraint: allow 4.x versions (>= 4.0, < 5.0) — new minor and patch releases, but not the next major with breaking changes.',
        },
        {
          q: 'Is sensitive = true enough to protect a secret?',
          a: 'No. It hides the value from CLI output, but it is still stored in plain text in the state file. Protect the state (encrypted backend, restricted access) and prefer not to pass secrets through Terraform at all.',
        },
      ],
      spoken: `"Terraform is declarative infrastructure as code. Providers like azurerm or google talk to the cloud APIs; resources are what Terraform creates and owns; data sources read things that already exist; variables are inputs, locals are internal helpers, outputs expose values. The workflow is init, fmt and validate, plan — which shows creates, updates and replacements — and apply. In CI I save the plan with -out and apply exactly that file after review. I pin Terraform and provider versions, commit the lock file, and use prevent_destroy on stateful things like the data lake."`,
      mistakes: [
        'Running `apply` without reading the plan. Watch for `-/+` (replace) on databases, storage or clusters — that means data loss.',
        'Not pinning provider versions. A new major provider release can change behaviour on the next `init`.',
        'Hard-coding environment names and IDs everywhere instead of variables and locals.',
        'Follow-up trap: "What happens if you rename a resource block?" Terraform sees one resource removed and one added — it will destroy and recreate. Use a `moved` block to tell it it is the same object.',
      ],
      takeaway: 'Providers + resources + data sources, parameterised by variables, read the plan, apply the saved plan.',
    },
    {
      id: 'github-actions-deep',
      title: 'GitHub Actions in Depth: Workflows, Jobs, Runners, Matrix, Caching, Secrets and Environments',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Workflows (YAML in .github/workflows) are triggered by events, contain jobs that run on runners, and use matrix builds, caching, secrets, environments with approvals, and concurrency control.',
      what: `**GitHub Actions** is GitHub's built-in CI/CD.

- **Workflow** — a YAML file in \`.github/workflows/\`. One repo can have many (ci.yml, deploy.yml, nightly.yml).
- **Event / trigger** (\`on:\`) — \`push\`, \`pull_request\`, \`schedule\` (cron), \`workflow_dispatch\` (manual button with inputs), \`release\`, \`workflow_call\` (called by another workflow).
- **Job** — runs on one **runner**. Jobs run **in parallel** unless you link them with \`needs:\`.
- **Runner** — the machine. **GitHub-hosted** (\`ubuntu-latest\`, \`windows-latest\`, fresh VM each time) or **self-hosted** (your own VM/K8s pod — needed to reach private networks, e.g. an on-prem BMS test server).
- **Step** — either \`run:\` (a shell command) or \`uses:\` (a reusable **action** like \`actions/checkout@v4\`).
- **Expressions** — \`\${{ ... }}\` reads **contexts**: \`github.sha\`, \`github.ref\`, \`secrets.X\`, \`vars.X\`, \`matrix.python\`, \`needs.build.outputs.tag\`.

#### Deeper version
- **Matrix:** \`strategy.matrix\` runs the same job for many combinations (Python 3.10/3.11/3.12 × ubuntu/windows). \`fail-fast: false\` lets all combinations finish; \`include\`/\`exclude\` tweak combos; \`max-parallel\` limits load.
- **Caching:** \`actions/setup-python\` with \`cache: pip\`, or \`actions/cache\` with a \`key\` built from a lock-file hash (\`hashFiles('**/requirements*.txt')\`) and \`restore-keys\` for partial hits. Docker layer caching via \`docker/build-push-action\` with \`cache-from/cache-to: type=gha\`.
- **Secrets and variables:** repository, environment and organization level. Secrets are masked in logs and **not passed to workflows triggered from forks**. \`vars\` are non-secret config.
- **Environments:** \`environment: production\` on a job gives it environment-specific secrets, **required reviewers**, wait timers and **deployment branch rules** (only \`main\` may deploy to prod).
- **GITHUB_TOKEN** — an automatic, short-lived token per run. Set \`permissions:\` at the top to least privilege (\`contents: read\`) and widen per job.
- **Concurrency:** \`concurrency: { group: deploy-prod, cancel-in-progress: false }\` stops two prod deployments overlapping; for PR CI, \`cancel-in-progress: true\` cancels outdated runs.
- **Path filters:** \`on.push.paths: ['services/occupancy/**']\` — essential in a monorepo so a change to Terraform does not rebuild every service.
- **Job outputs:** a step writes \`echo "tag=abc" >> "$GITHUB_OUTPUT"\`; the job exposes it in \`outputs:\`; later jobs read \`needs.<job>.outputs.tag\`.
- **Security:** pin third-party actions to a **full commit SHA** (tags can be moved), avoid \`pull_request_target\` with checkout of PR code, and never echo secrets.`,
      why: `GitHub Actions is in the job description and is what most teams start with. Knowing matrix, caching, environments and concurrency lets you build pipelines that are fast (cached, parallel), safe (approvals, least-privilege tokens) and cheap (path filters, cancel outdated runs) — not just "a YAML file that runs pytest".`,
      analogy: `A workflow is a kitchen order ticket. The trigger is the customer ordering. Jobs are different cooks working at the same time (one on the starter, one on the main), and \`needs\` means "dessert only after the main is served". The matrix is cooking the same dish in three sizes at once. The cache is pre-chopped onions in the fridge — faster, but you could chop new ones if they are gone.`,
      code: [
        {
          title: 'CI with matrix, cache, path filters, concurrency and least privilege',
          lang: 'yaml',
          code: `name: sensor-lib-ci
on:
  pull_request:
    paths: ['libs/sensor_parsing/**', '.github/workflows/sensor-lib-ci.yml']
  push:
    branches: [main]
    paths: ['libs/sensor_parsing/**']

permissions:
  contents: read                     # GITHUB_TOKEN can only read the repo

concurrency:
  group: ci-\${{ github.ref }}         # one run per branch/PR
  cancel-in-progress: true           # a new push cancels the outdated run

jobs:
  test:
    runs-on: \${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest]
        python: ['3.10', '3.11', '3.12']
        include:
          - os: windows-latest       # one extra combo: edge gateways run Windows IoT
            python: '3.12'
    defaults:
      run:
        working-directory: libs/sensor_parsing
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: \${{ matrix.python }}
          cache: pip
          cache-dependency-path: libs/sensor_parsing/requirements*.txt
      - run: pip install -r requirements.txt -r requirements-dev.txt
      - run: pytest --junitxml=report-\${{ matrix.os }}-\${{ matrix.python }}.xml
      - uses: actions/upload-artifact@v4
        if: always()                 # upload test reports even when tests fail
        with:
          name: test-report-\${{ matrix.os }}-\${{ matrix.python }}
          path: libs/sensor_parsing/report-*.xml`,
        },
        {
          title: 'Build an image, pass the tag between jobs, deploy with an environment',
          lang: 'yaml',
          code: `name: occupancy-api-deploy
on:
  push:
    branches: [main]
    paths: ['services/occupancy-api/**']
  workflow_dispatch:                 # manual "Run workflow" button

permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    outputs:
      tag: \${{ steps.meta.outputs.tag }}
    steps:
      - uses: actions/checkout@v4
      - id: meta
        run: echo "tag=\${GITHUB_SHA::7}" >> "$GITHUB_OUTPUT"   # short commit SHA
      - run: docker build -t occupancy-api:\${{ steps.meta.outputs.tag }} services/occupancy-api

  deploy-prod:
    needs: build
    runs-on: ubuntu-latest
    environment: production          # required reviewers + prod-only secrets
    concurrency:
      group: deploy-prod
      cancel-in-progress: false      # queue, never cancel a running deploy
    steps:
      - run: echo "Deploying tag \${{ needs.build.outputs.tag }}"
        env:
          API_URL: \${{ vars.PROD_API_URL }}          # non-secret variable
          DB_PASSWORD: \${{ secrets.PROD_DB_PASSWORD }} # environment secret, masked in logs`,
        },
      ],
      output: `The CI workflow only runs when the sensor-parsing library or the workflow itself changes. It fans out into 4 parallel jobs (3 Python versions on Ubuntu + 1 Windows combo). \`fail-fast: false\` means one failing version does not cancel the others, so you see the full picture. pip downloads are cached by the hash of the requirements files. Test reports upload even on failure thanks to \`if: always()\`. A new push to the same PR cancels the old run.

The deploy workflow builds an image tagged with the short SHA and exposes it as a job output. \`deploy-prod\` reads it via \`needs.build.outputs.tag\`, waits for a reviewer because of the \`production\` environment, and only one prod deployment can run at a time. The secret is masked as \`***\` if it ever appears in logs.`,
      questions: [
        {
          q: 'How do jobs share data in GitHub Actions?',
          a: 'Small values via job outputs (`$GITHUB_OUTPUT` → `outputs:` → `needs.job.outputs.x`). Files via `actions/upload-artifact` and `download-artifact`. Each job runs on a fresh runner, so nothing is shared otherwise.',
        },
        {
          q: 'How do you speed up a slow GitHub Actions pipeline?',
          a: 'Cache dependencies (setup-python cache, actions/cache keyed on lock files), Docker layer cache (type=gha), run independent jobs in parallel, use path filters in monorepos, cancel outdated PR runs with concurrency, and split slow integration tests into a separate job.',
        },
        {
          q: 'GitHub-hosted vs self-hosted runners?',
          a: 'Hosted: zero maintenance, clean VM every run, but no access to private networks and limited sizes. Self-hosted: can reach private resources and use bigger/GPU machines, but you patch and secure them — use ephemeral runners (e.g. Actions Runner Controller on Kubernetes) and never use them for public repos.',
        },
        {
          q: 'What are environments used for?',
          a: 'Scoping secrets/variables per environment and protecting deployments: required reviewers, wait timers and which branches may deploy. They also give a deployment history in the GitHub UI.',
        },
        {
          q: 'Why pin actions to a commit SHA?',
          a: 'A tag like `@v4` can be moved by the action owner (or an attacker who compromises them) to malicious code. A full SHA is immutable. Dependabot can keep pinned SHAs updated.',
        },
      ],
      spoken: `"In GitHub Actions a workflow is triggered by events like pull_request, push or workflow_dispatch; it has jobs that run in parallel on runners unless linked with needs, and jobs have steps that run commands or reusable actions. I use a matrix to test several Python versions, cache pip keyed on the requirements hash, path filters in a monorepo, and concurrency to cancel stale PR runs and serialise prod deploys. Secrets live in environments, and the production environment has required reviewers and only allows main. I set permissions to read-only by default and pin third-party actions to commit SHAs."`,
      mistakes: [
        'Leaving the default broad GITHUB_TOKEN permissions. Set `permissions: contents: read` at the top and grant more per job.',
        'Using `pull_request_target` and checking out the PR\'s code — that runs untrusted fork code with your secrets.',
        'Expecting files from one job to exist in the next. Each job is a fresh machine; use artifacts.',
        'Writing `${{ github.event.pull_request.title }}` straight into a `run:` script — script injection. Pass it through `env:` and quote the variable.',
        'Follow-up trap: "Are secrets available in PRs from forks?" No (except GITHUB_TOKEN with read permissions), for security. Design CI so fork PRs can still run tests without secrets.',
      ],
      takeaway: 'Events → parallel jobs on runners → steps; add matrix, caching, path filters, concurrency, environments and least-privilege permissions.',
    },
    {
      id: 'github-actions-oidc-reusable',
      title: 'OIDC to the Cloud (No Long-Lived Keys) and Reusable Workflows',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'With OIDC, the pipeline gets a short-lived signed token from GitHub and exchanges it for temporary cloud credentials (Azure federated credential, GCP Workload Identity Federation, AWS IAM role) — no secrets stored; reusable workflows share one pipeline across many repos.',
      what: `**The old way:** create a cloud service principal / service account key / AWS access key, paste it into GitHub secrets, and use it forever. If it leaks, an attacker has your cloud until someone notices and rotates it.

**The OIDC way (OpenID Connect):**
1. When a job runs, GitHub can issue a **short-lived signed ID token** (a JWT) that says "I am repo \`ingka/buildings-platform\`, branch \`main\`, environment \`production\`".
2. In the cloud you set up a **trust**: "accept tokens from GitHub, but only for this repo and this environment".
3. The job exchanges the token for **temporary cloud credentials** (valid minutes to an hour).

No stored secret, nothing to rotate, and access is limited to exactly the repo/branch/environment you trust.

Names per cloud:
- **Azure:** an app registration or **user-assigned managed identity** with a **federated identity credential**; action \`azure/login\`.
- **GCP:** **Workload Identity Federation** (a workload identity pool + provider) mapped to a service account (or direct resource access); action \`google-github-actions/auth\`.
- **AWS:** an **IAM OIDC identity provider** + an **IAM role** with a trust policy; action \`aws-actions/configure-aws-credentials\`.

**Reusable workflows** — a workflow with \`on: workflow_call\` can be called by other workflows like a function, with \`inputs\` and \`secrets\`. Teams keep one approved "build-and-deploy-python-service" workflow in a central repo instead of copy-pasting YAML into 40 repos.

#### Deeper version
- The job needs \`permissions: id-token: write\` to request the OIDC token.
- The token's **subject claim** (\`sub\`) looks like \`repo:ORG/REPO:environment:production\` or \`repo:ORG/REPO:ref:refs/heads/main\`. Your cloud trust must match it precisely — trusting \`repo:ORG/*\` would let any repo deploy to prod.
- Combine with **environments**: the prod identity trusts only \`environment:production\`, which needs reviewers — so the cloud itself enforces the approval.
- Same idea exists elsewhere: Azure DevOps **workload identity federation** service connections, GitLab CI \`id_tokens:\`, Terraform Cloud dynamic credentials.
- **Reusable workflow vs composite action:** a reusable workflow is whole **jobs** (own runners, environments, secrets); a **composite action** is a bundle of **steps** used inside a job. Callers reference reusable workflows at the **job** level: \`uses: org/repo/.github/workflows/x.yml@<sha or tag>\`. \`secrets: inherit\` passes the caller's secrets (convenient but broad; explicit secrets are tighter).
- Limits on nesting depth and the number of reusable workflows per run exist — check current docs if you design deep chains.`,
      why: `Leaked long-lived cloud keys are one of the most common causes of cloud breaches. For a platform that controls building data (and potentially building systems), OIDC is the expected modern answer, and interviewers ask "how does your pipeline authenticate to Azure/GCP?" specifically to hear it. Reusable workflows give consistency and security fixes in one place across many teams and sites.`,
      analogy: `A long-lived key is a metal office key copied for every contractor — if one is lost, you must change all the locks. OIDC is a hotel key card: reception (the cloud) checks your ID from a trusted issuer (GitHub), gives you a card that opens only your room, and it stops working at checkout time.`,
      code: [
        {
          title: 'Deploy to Azure and GCP with OIDC — no stored keys',
          lang: 'yaml',
          code: `name: deploy-infra
on:
  push:
    branches: [main]

permissions:
  id-token: write        # allow requesting the OIDC token
  contents: read

jobs:
  azure:
    runs-on: ubuntu-latest
    environment: production          # Azure federated credential trusts THIS environment only
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}           # IDs are not secrets
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - run: az storage account list -o table

  gcp:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: projects/123456/locations/global/workloadIdentityPools/github/providers/github-oidc
          service_account: deployer@buildings-prod.iam.gserviceaccount.com
      - uses: google-github-actions/setup-gcloud@v2
      - run: gcloud pubsub topics list`,
        },
        {
          title: 'Azure side: federated credential (Terraform) — trust only repo + environment',
          lang: 'text',
          code: `resource "azurerm_user_assigned_identity" "gh_deployer" {
  name                = "id-gh-deployer-prod"
  resource_group_name = "rg-platform-prod"
  location            = "westeurope"
}

resource "azurerm_federated_identity_credential" "gh_prod" {
  name                = "github-prod"
  resource_group_name = "rg-platform-prod"
  parent_id           = azurerm_user_assigned_identity.gh_deployer.id
  issuer              = "https://token.actions.githubusercontent.com"
  audience            = ["api://AzureADTokenExchange"]
  subject             = "repo:ingka-buildings/platform:environment:production"
}

# Least privilege: only Contributor on the prod resource group, not the subscription
resource "azurerm_role_assignment" "gh_rg" {
  scope                = "/subscriptions/\${var.subscription_id}/resourceGroups/rg-platform-prod"
  role_definition_name = "Contributor"
  principal_id         = azurerm_user_assigned_identity.gh_deployer.principal_id
}`,
        },
        {
          title: 'A reusable workflow and its caller',
          lang: 'yaml',
          code: `# central repo: ingka-buildings/pipelines/.github/workflows/python-service.yml
name: python-service
on:
  workflow_call:
    inputs:
      service-path: { type: string, required: true }
      python-version: { type: string, default: '3.12' }
    secrets:
      SONAR_TOKEN: { required: false }
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: \${{ inputs.python-version }}, cache: pip }
      - run: pip install -r requirements.txt -r requirements-dev.txt && pytest -q
        working-directory: \${{ inputs.service-path }}
---
# caller repo: .github/workflows/ci.yml
name: ci
on: [pull_request]
jobs:
  occupancy:
    uses: ingka-buildings/pipelines/.github/workflows/python-service.yml@v1   # pin a tag or SHA
    with:
      service-path: services/occupancy-api
    secrets:
      SONAR_TOKEN: \${{ secrets.SONAR_TOKEN }}`,
        },
      ],
      output: `In the deploy workflow, each job asks GitHub for an OIDC token (allowed by \`id-token: write\`). \`azure/login\` sends it to Microsoft Entra ID, which checks the issuer, audience and subject (\`repo:ingka-buildings/platform:environment:production\`) against the federated credential and returns a short-lived access token. The identity only has Contributor on one resource group. The GCP job does the same through Workload Identity Federation and impersonates the deployer service account. No secret is stored anywhere — the client/tenant IDs are just identifiers.

The caller workflow is three lines of real content: it calls the central \`python-service\` workflow pinned at \`v1\`, passes the service path and one secret, and gets the team's standard test job.`,
      questions: [
        {
          q: 'How does your pipeline authenticate to the cloud?',
          a: 'With OIDC federation: the CI job gets a short-lived signed token from the CI platform, the cloud trusts that issuer for a specific repo/branch/environment, and exchanges it for temporary credentials. No long-lived keys are stored or rotated.',
        },
        {
          q: 'What do you need in GitHub Actions for OIDC?',
          a: '`permissions: id-token: write`, a cloud-side trust (federated credential / workload identity provider / IAM role trust policy) matching the token subject, and the cloud login action.',
        },
        {
          q: 'What is the risk if the trust condition is too broad?',
          a: 'If the subject condition allows any branch or any repo in the org, a PR branch or another team\'s repo could get prod credentials. Pin to the exact repo and the protected environment or main branch.',
        },
        {
          q: 'Reusable workflow vs composite action?',
          a: 'A reusable workflow (`workflow_call`) contains whole jobs with their own runners, environments and secrets, called at job level. A composite action packages several steps and is used as one step inside a job.',
        },
      ],
      spoken: `"I avoid long-lived cloud keys in CI. With OIDC, the GitHub job requests a short-lived signed token — that needs id-token write permission — and the cloud trusts GitHub as an issuer, but only for a specific subject like our repo's production environment. In Azure that's a federated credential on a managed identity, in GCP Workload Identity Federation, in AWS an IAM role trust policy. The job gets credentials valid for minutes, scoped to least privilege. To keep fifty repos consistent I put the standard build-test-deploy pipeline in a reusable workflow, versioned and pinned by tag."`,
      mistakes: [
        'Forgetting `id-token: write` — the login action fails with "unable to get ACTIONS_ID_TOKEN_REQUEST_URL".',
        'Trusting a wildcard subject (any branch, any repo). Pin it to the protected environment or main.',
        'Giving the deploy identity Owner on the whole subscription. Scope roles to the resource group or project it deploys.',
        'Calling a reusable workflow at `@main` from prod pipelines — any change in the central repo instantly affects everyone. Pin a tag or SHA.',
        'Follow-up trap: "With OIDC, is there anything secret left in the pipeline?" The client/tenant/project IDs are not secrets. The security comes from the trust conditions and the protected environment.',
      ],
      takeaway: 'OIDC = short-lived, scoped cloud credentials with nothing stored; reusable workflows = one reviewed pipeline shared everywhere.',
    },
    {
      id: 'azure-devops-gitlab-ci',
      title: 'Azure DevOps Pipelines and GitLab CI (Side-by-Side with GitHub Actions)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Azure Pipelines (azure-pipelines.yml: stages → jobs → steps, service connections, variable groups, environments with approvals) and GitLab CI (.gitlab-ci.yml: stages, jobs, rules, artifacts, environments) are the same ideas as GitHub Actions with different names.',
      what: `The job description lists **GitHub Actions, Azure DevOps and GitLab**. They all do the same thing; learn the concepts once and map the names.

**Azure DevOps Pipelines** (\`azure-pipelines.yml\`):
- \`trigger:\` (branches that start a CI run) and \`pr:\`.
- \`pool: vmImage: ubuntu-latest\` — Microsoft-hosted agent (agent = runner). Or a **self-hosted agent pool**.
- **Stages → jobs → steps.** Steps are \`script:\` (shell) or \`task:\` (a built-in task like \`UsePythonVersion@0\`, \`AzureCLI@2\`, \`Docker@2\`).
- **Service connection** — a stored, managed connection to Azure, a container registry, Kubernetes etc. Tasks reference it by name. Modern ones use **workload identity federation** (OIDC) instead of a secret.
- **Variable group** — a shared set of variables (optionally linked to **Azure Key Vault**) used by many pipelines.
- **Environment** — a deployment target with **approvals and checks** (required approvers, business hours, Azure Monitor alerts). A **deployment job** targets an environment.
- **Templates** — reuse YAML (\`template: templates/python-test.yml\`) like reusable workflows.

**GitLab CI** (\`.gitlab-ci.yml\`):
- \`stages:\` list; each **job** has \`stage:\`, \`image:\` (Docker image it runs in), \`script:\`.
- \`rules:\` decide when a job runs (branch, MR, changes to paths). \`needs:\` lets jobs start early (a DAG).
- \`artifacts:\` and \`cache:\`.
- \`environment:\` + \`when: manual\` for a manual deploy button; **protected environments** restrict who can deploy.
- **CI/CD variables** (masked, protected), \`id_tokens:\` for OIDC, \`include:\` to reuse YAML (and CI/CD components).
- **Runners** — shared (GitLab.com) or your own.

#### Deeper version
Side-by-side (GitHub Actions / Azure Pipelines / GitLab CI):
- **File:** \`.github/workflows/*.yml\` / \`azure-pipelines.yml\` / \`.gitlab-ci.yml\`
- **Machine:** runner / agent (in a pool) / runner
- **Phases:** jobs linked with \`needs\` / \`stages\` with \`dependsOn\` / \`stages\` (+ \`needs\` for a DAG)
- **Reuse:** reusable workflows, composite actions / templates / \`include\`, CI/CD components
- **Cloud auth:** OIDC + login action / service connection (workload identity federation) / \`id_tokens\`
- **Shared variables:** org/repo/environment vars / variable groups (+ Key Vault) / group and project variables
- **Approval:** environment required reviewers / environment approvals and checks / protected environment + manual job
- **No overlapping deploys:** \`concurrency\` / exclusive lock check / \`resource_group\`

- Azure Pipelines **expressions:** \`$(var)\` macro syntax at runtime, \`\${{ }}\` template expressions at compile time, \`$[ ]\` runtime expressions. Interviewers rarely go deeper than knowing they exist.
- Azure DevOps also has **Classic release pipelines** (UI-based). New work should use YAML multi-stage pipelines.
- In Azure DevOps, \`$(System.AccessToken)\` is the pipeline's own token, similar to GITHUB_TOKEN.`,
      why: `Large companies often have all three: Azure DevOps from the Microsoft-heavy side, GitHub for newer teams, GitLab in some acquired or partner teams. A System Engineer who can read and migrate between them — and explain service connections, variable groups and environment approvals — is immediately useful.`,
      analogy: `It is like driving cars from three brands. The pedals and steering wheel are the same (stages, jobs, steps, artifacts, approvals); only the button labels and where the wiper switch sits differ (service connection vs OIDC login, variable group vs org variables).`,
      code: [
        {
          title: 'azure-pipelines.yml — test, build, deploy dev then prod with approvals',
          lang: 'yaml',
          code: `trigger:
  branches: { include: [main] }
pr:
  branches: { include: [main] }

pool:
  vmImage: ubuntu-latest

variables:
  - group: buildings-common          # variable group (can be linked to Key Vault)
  - name: imageTag
    value: $(Build.SourceVersion)    # commit SHA

stages:
  - stage: Test
    jobs:
      - job: unit
        steps:
          - task: UsePythonVersion@0
            inputs: { versionSpec: '3.12' }
          - script: |
              pip install -r requirements.txt -r requirements-dev.txt
              pytest --junitxml=test-results.xml
            displayName: Run tests
          - task: PublishTestResults@2
            condition: always()
            inputs: { testResultsFiles: test-results.xml }

  - stage: Build
    dependsOn: Test
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - job: image
        steps:
          - task: Docker@2
            inputs:
              containerRegistry: acr-buildings          # service connection to ACR
              repository: occupancy-api
              command: buildAndPush
              tags: $(imageTag)

  - stage: DeployDev
    dependsOn: Build
    jobs:
      - deployment: deploy
        environment: buildings-dev                       # no approval on dev
        strategy:
          runOnce:
            deploy:
              steps:
                - task: AzureCLI@2
                  inputs:
                    azureSubscription: sc-buildings-dev  # service connection (workload identity federation)
                    scriptType: bash
                    scriptLocation: inlineScript
                    inlineScript: |
                      az aks get-credentials -g rg-buildings-dev -n aks-buildings-dev
                      kubectl -n buildings set image deploy/occupancy-api api=acrbuildings.azurecr.io/occupancy-api:$(imageTag)

  - stage: DeployProd
    dependsOn: DeployDev
    jobs:
      - deployment: deploy
        environment: buildings-prod                      # approvals + checks set on this environment in the UI
        strategy:
          runOnce:
            deploy:
              steps:
                - script: echo "same image $(imageTag) to prod"`,
        },
        {
          title: '.gitlab-ci.yml — the same pipeline in GitLab',
          lang: 'yaml',
          code: `stages: [test, build, deploy]

default:
  image: python:3.12-slim

variables:
  PIP_CACHE_DIR: "$CI_PROJECT_DIR/.cache/pip"

unit-tests:
  stage: test
  cache:
    key:
      files: [requirements.txt]
    paths: [.cache/pip]
  script:
    - pip install -r requirements.txt -r requirements-dev.txt
    - pytest --junitxml=report.xml
  artifacts:
    when: always
    reports:
      junit: report.xml
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

build-image:
  stage: build
  image: docker:27
  services: [docker:27-dind]
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA" .
    - docker push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

deploy-prod:
  stage: deploy
  environment: { name: production }
  resource_group: production         # never two prod deploys at once
  when: manual                       # a "play" button; protected env limits who can press it
  script:
    - echo "deploying $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH`,
        },
      ],
      output: `**Azure Pipelines:** a PR runs only the Test stage (the Build condition requires \`main\`). On \`main\`, Test → Build (pushes the image to ACR through the \`acr-buildings\` service connection, tagged with the commit SHA) → DeployDev (a deployment job against the \`buildings-dev\` environment, using a federated service connection) → DeployProd, which pauses until the approvers configured on \`buildings-prod\` approve. Test results show in the pipeline's Tests tab.

**GitLab:** merge requests run unit tests (with a pip cache keyed on requirements.txt and a JUnit report shown in the MR). On the default branch the image is built and pushed to GitLab's own registry, and \`deploy-prod\` waits for someone with permission to press the manual play button; \`resource_group\` ensures deploys never overlap.`,
      questions: [
        {
          q: 'What is a service connection in Azure DevOps?',
          a: 'A named, centrally managed credential/connection to an external service (an Azure subscription, ACR, Kubernetes, GitHub). Pipelines reference it by name, so they never see the secret. Prefer workload identity federation (OIDC) over a client secret.',
        },
        {
          q: 'What is a variable group?',
          a: 'A shared set of variables used across pipelines, managed in the Library. It can be linked to Azure Key Vault so secrets are read from the vault at runtime. Access can be restricted per pipeline.',
        },
        {
          q: 'How do approvals work in Azure Pipelines vs GitLab?',
          a: 'Azure: approvals and checks are configured on an Environment; any deployment job targeting it waits. GitLab: protected environments define who may deploy, often combined with `when: manual` jobs and deployment approval rules.',
        },
        {
          q: 'How would you migrate a pipeline from Azure DevOps to GitHub Actions?',
          a: 'Map stages to jobs with `needs`, tasks to actions or scripts, service connections to OIDC login actions, variable groups to environment/org variables (or Key Vault reads), environment approvals to environment reviewers, and templates to reusable workflows. GitHub Actions Importer can help with the first draft.',
        },
      ],
      spoken: `"The three tools share the same model. In Azure Pipelines I have stages, jobs and steps in azure-pipelines.yml; tasks authenticate through service connections — ideally with workload identity federation — shared config comes from variable groups linked to Key Vault, and deployment jobs target environments that carry approvals and checks. GitLab CI has stages and jobs in .gitlab-ci.yml, rules for when jobs run, artifacts and caches, protected environments with manual jobs, and id_tokens for OIDC. GitHub Actions has jobs with needs, environments with reviewers, and OIDC login actions. Once you know the concepts, moving between them is mostly renaming."`,
      mistakes: [
        'Storing a service principal secret in a plain pipeline variable instead of a service connection or Key Vault-linked variable group.',
        'Putting approvals in the YAML and assuming they are enforced. In Azure DevOps, approvals live on the Environment (or resources), so editing YAML cannot skip them — that is the point.',
        'In GitLab, using `only/except` in new pipelines — `rules:` is the current, more flexible syntax.',
        'Follow-up trap: "Classic release pipelines or YAML?" YAML multi-stage pipelines: versioned with the code, reviewable, and the direction Microsoft invests in.',
      ],
      takeaway: 'Same concepts, three dialects: stages/jobs/steps, artifacts, environments with approvals, secure cloud connections, reusable templates.',
    },
    {
      id: 'docker-multistage-security',
      title: 'Production Docker: Multi-Stage Builds, Non-Root, Image Scanning and Registries (ACR, GAR, ECR)',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Multi-stage builds keep compilers out of the final image; run as non-root with minimal packages; scan images for CVEs in CI (Trivy/Grype); push SHA-tagged images to a private registry like ACR, Artifact Registry or ECR.',
      what: `A production image should be **small, minimal and safe**.

- **Multi-stage build:** one Dockerfile with several \`FROM\` sections. The first stage (**builder**) has compilers and build tools and creates wheels or a virtualenv. The final stage starts from a clean slim image and **copies only the results**. Build tools never reach production.
- **Non-root:** create a user and \`USER\` it. In Kubernetes, also set \`runAsNonRoot: true\` and \`readOnlyRootFilesystem: true\`.
- **Minimal base:** \`python:3.12-slim\`, or **distroless** (\`gcr.io/distroless/python3\` — no shell, no package manager) or Chainguard-style images. Fewer packages = fewer vulnerabilities.
- **Image scanning:** tools like **Trivy**, **Grype**, Docker Scout, or the registry's own scanner (Microsoft Defender for Containers, Artifact Analysis on GCP, Amazon Inspector) check the OS packages and Python libraries in the image against **CVE** databases (CVE = a public ID for a known security bug).
- **Registry:** a private store for images.
  - **ACR** — Azure Container Registry (\`myacr.azurecr.io/occupancy-api:tag\`).
  - **GAR** — Google **Artifact Registry** (\`europe-west1-docker.pkg.dev/project/repo/image:tag\`). The older Google Container Registry (gcr.io) has been deprecated and shut down in favour of Artifact Registry.
  - **ECR** — Amazon Elastic Container Registry.

#### Deeper version
- **Reproducibility:** pin the base by digest (\`python:3.12-slim@sha256:...\`), use a lock file (pip-tools, uv, Poetry), and let Dependabot/Renovate bump them via PRs.
- **BuildKit features:** \`RUN --mount=type=cache,target=/root/.cache/pip\` speeds up builds without bloating the image; \`--mount=type=secret\` passes a private-index token at build time without storing it in a layer.
- **Multi-arch:** \`docker buildx build --platform linux/amd64,linux/arm64\` — edge gateways in stores are often ARM64.
- **Tag strategy:** immutable \`:<git-sha>\` for deploys, optional \`:1.4.2\` for humans; turn on **tag immutability** in the registry (ECR and ACR support it) so a tag can never be overwritten.
- **Signing and provenance:** sign images with **cosign/Sigstore** (or Notation in Azure) and verify signatures at deploy time with an admission policy; generate an **SBOM** at build time.
- **Registry access:** AKS pulls from ACR via an attached managed identity (\`AcrPull\` role), GKE nodes via their service account's Artifact Registry Reader role, EKS via node IAM role — no image-pull passwords.
- **Gating:** fail CI on CRITICAL/HIGH vulnerabilities that have a fix available (\`--ignore-unfixed\`), and keep an allow-list with expiry dates for accepted risks.`,
      why: `A naive Python image can be 1 GB with gcc, git and hundreds of OS packages — slow to pull to a store's edge gateway over a weak link, and full of CVEs that security teams will flag. A multi-stage, non-root, scanned image is a basic expectation for production at a company like IKEA.`,
      analogy: `A multi-stage build is like a workshop and a showroom. You build the furniture in the workshop with saws and glue (builder stage), then carry only the finished piece into the showroom (final stage). Customers never see sawdust or power tools. Scanning is the safety inspection before the piece goes on sale.`,
      code: [
        {
          title: 'Multi-stage, non-root Dockerfile with a virtualenv',
          lang: 'dockerfile',
          code: `# ---------- builder: has compilers, builds the venv ----------
FROM python:3.12-slim AS builder
RUN apt-get update && apt-get install -y --no-install-recommends build-essential \\
    && rm -rf /var/lib/apt/lists/*
WORKDIR /build
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
COPY requirements.txt .
# BuildKit cache mount: fast rebuilds, nothing left in the layer
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt

# ---------- runtime: clean slim image, no compilers ----------
FROM python:3.12-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PATH="/opt/venv/bin:$PATH"
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin app
COPY --from=builder /opt/venv /opt/venv
WORKDIR /app
COPY --chown=app:app src/ ./src/
USER 10001
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz')"]
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
        },
        {
          title: 'CI: build multi-arch, scan with Trivy, push to ACR / Artifact Registry',
          lang: 'bash',
          code: `TAG=$(git rev-parse --short HEAD)

# Azure Container Registry (after OIDC az login)
az acr login --name acrbuildings
IMAGE=acrbuildings.azurecr.io/occupancy-api:$TAG

# or Google Artifact Registry (after OIDC gcloud auth)
# gcloud auth configure-docker europe-west1-docker.pkg.dev
# IMAGE=europe-west1-docker.pkg.dev/buildings-prod/services/occupancy-api:$TAG

# 1) Build locally (single arch) and scan BEFORE pushing
docker build -t "$IMAGE" .
# Fail the pipeline on fixable HIGH/CRITICAL vulnerabilities
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "$IMAGE"

# 2) Scan passed: build and push for both cloud (amd64) and ARM edge gateways
docker buildx build --platform linux/amd64,linux/arm64 -t "$IMAGE" --push .`,
        },
      ],
      output: `The builder stage installs build-essential and creates \`/opt/venv\` with all libraries. The runtime stage starts fresh, copies only \`/opt/venv\` and the source, and runs as uid 10001. Typical result: the final image is a few hundred MB smaller and has no compiler. In CI, the image is tagged with the short commit SHA, scanned by Trivy — exit code 1 (failing the job) if a HIGH or CRITICAL vulnerability with an available fix is found — and only then built for amd64 and arm64 and pushed to the registry as one multi-arch tag. (In GitHub Actions you would usually do the same with \`docker/build-push-action\`.)`,
      questions: [
        {
          q: 'Why use multi-stage builds?',
          a: 'To keep build tools, compilers and intermediate files out of the final image. The result is smaller, faster to pull, and has a smaller attack surface and fewer CVEs.',
        },
        {
          q: 'How do you make a container image more secure?',
          a: 'Minimal or distroless base pinned by digest, multi-stage build, non-root user, no secrets in layers, read-only root filesystem at runtime, scan in CI and in the registry, sign images, and rebuild regularly to pick up patched base images.',
        },
        {
          q: 'How does AKS/GKE pull from a private registry without passwords?',
          a: 'Through cloud identity: AKS attached to ACR gives the kubelet identity the AcrPull role; GKE node service accounts get Artifact Registry Reader; EKS node roles get ECR read permissions.',
        },
        {
          q: 'What do you do when a scan finds a CRITICAL CVE in the base image?',
          a: 'Rebuild on the latest patched base (or bump the library), verify, and redeploy. If no fix exists, assess exploitability, document an exception with an expiry, and add mitigations. Automate base-image bumps with Renovate/Dependabot.',
        },
      ],
      spoken: `"For production images I use a multi-stage build: a builder stage with compilers creates a virtualenv, and the runtime stage is a clean slim or distroless image that only copies the venv and the code. It runs as a non-root user, and in Kubernetes with a read-only root filesystem. CI tags the image with the commit SHA, scans it with Trivy and fails on fixable high or critical CVEs, signs it, and pushes to a private registry — ACR, Artifact Registry or ECR — with tag immutability. Clusters pull using managed identity, so there are no registry passwords."`,
      mistakes: [
        'Deleting a secret file in a later layer and thinking it is gone. Every layer is kept; anyone can extract the earlier one. Use BuildKit secret mounts.',
        'Scanning once and never again. New CVEs are published daily; scan in the registry continuously and rebuild images regularly.',
        'Building only amd64 images and then deploying to ARM edge gateways ("exec format error").',
        'Follow-up trap: "Distroless has no shell — how do you debug?" Use `kubectl debug` with an ephemeral container, or keep a `:debug` variant for non-prod.',
      ],
      takeaway: 'Build in one stage, ship from a clean minimal stage, run non-root, scan and sign, and push SHA-tagged images to a private registry.',
    },
    {
      id: 'k8s-resources-probes-hpa',
      title: 'Resource Requests/Limits, Liveness/Readiness/Startup Probes and the HPA',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Requests reserve CPU/memory for scheduling, limits cap usage (memory over limit = OOMKilled, CPU over limit = throttled); probes tell Kubernetes if a pod is alive, ready or still starting; the HPA adds or removes pods based on metrics.',
      what: `**Resources** — for each container you can set:
- **requests** — what the container is **guaranteed**. The scheduler only places a pod on a node with that much free. Example: \`cpu: 250m\` (a quarter of one CPU core; m = millicores) and \`memory: 256Mi\`.
- **limits** — the **maximum**. If a container uses more **memory** than its limit, the kernel kills it (**OOMKilled**, exit code 137). If it wants more **CPU**, it is **throttled** (slowed down), not killed.

**Probes** — health checks the kubelet runs:
- **readinessProbe** — "can this pod receive traffic now?" If it fails, the pod is removed from the Service endpoints (not restarted).
- **livenessProbe** — "is this pod stuck?" If it fails several times, the container is **restarted**.
- **startupProbe** — "has the app finished starting?" Liveness/readiness wait until it succeeds. For slow starters (loading a big ML model or a building-graph cache).
Probes can be \`httpGet\`, \`tcpSocket\`, \`exec\` (run a command) or \`grpc\`.

**HPA (Horizontal Pod Autoscaler)** — automatically changes \`replicas\` of a Deployment based on metrics: CPU %, memory, or custom metrics (requests per second, Kafka consumer lag).

#### Deeper version
- **QoS classes:** requests = limits for all containers → **Guaranteed** (evicted last); some requests set → **Burstable**; nothing set → **BestEffort** (evicted first when a node is under pressure).
- **CPU limits debate:** many teams set CPU requests but no CPU limit, to avoid throttling latency spikes; always set a **memory limit** (memory cannot be throttled, only killed).
- **HPA math:** desired = ceil(current replicas × current metric / target). CPU utilisation % is measured **against requests** — with no request, CPU-based HPA cannot work. Needs **metrics-server** (built into managed clusters). \`behavior\` tunes scale-up/down speed and stabilisation windows to avoid flapping.
- **KEDA** (Kubernetes Event-Driven Autoscaling) scales on event sources (Kafka lag, Azure Event Hubs, Pub/Sub backlog, MQTT queue length) and can scale to **zero** — ideal for ingestion workers.
- **VPA** (Vertical Pod Autoscaler) recommends/sets requests; **Cluster Autoscaler** / Karpenter / node auto-provisioning add **nodes** when pods cannot be scheduled. HPA adds pods → pods are Pending → cluster autoscaler adds nodes.
- **Probe design:** readiness may check dependencies the pod truly needs; **liveness must not** check external dependencies (if the database is down, restarting every API pod makes things worse). Keep liveness cheap: "is my event loop responsive?".
- **LimitRange** sets default requests/limits per namespace; **ResourceQuota** caps the total per namespace.
- **PodDisruptionBudget (PDB)** keeps a minimum number of pods up during voluntary disruptions like node upgrades.`,
      why: `Without requests, the scheduler packs too many pods on one node and they starve each other. Without memory limits, one leaky ingestion worker can take down a whole node. Without probes, Kubernetes sends traffic to pods that are not ready and never restarts frozen ones. The HPA lets the occupancy API handle the Monday 9 a.m. spike when every office opens and scale down at night to save money.`,
      analogy: `Requests are a restaurant reservation: a table is held for you. Limits are the "all you can eat — but only 3 plates" rule: try a fourth plate of memory and you are thrown out (OOMKilled); eat too fast (CPU) and the waiter just slows you down. Readiness is the "open" sign on the door, liveness is the manager checking the cook is awake, and the HPA is calling in extra staff when the queue gets long.`,
      code: [
        {
          title: 'Container resources and all three probes',
          lang: 'yaml',
          code: `apiVersion: apps/v1
kind: Deployment
metadata: { name: occupancy-api, namespace: buildings }
spec:
  replicas: 3
  selector: { matchLabels: { app: occupancy-api } }
  template:
    metadata: { labels: { app: occupancy-api } }
    spec:
      containers:
        - name: api
          image: acrbuildings.azurecr.io/occupancy-api:3f2a1c9
          ports: [{ containerPort: 8000 }]
          resources:
            requests: { cpu: 250m, memory: 256Mi }   # used for scheduling + HPA %
            limits:   { memory: 512Mi }              # no CPU limit on purpose
          startupProbe:                  # up to 30 x 2s = 60s to start
            httpGet: { path: /healthz/live, port: 8000 }
            failureThreshold: 30
            periodSeconds: 2
          livenessProbe:                 # cheap, no DB check
            httpGet: { path: /healthz/live, port: 8000 }
            periodSeconds: 10
            failureThreshold: 3
          readinessProbe:                # can I serve? (DB pool ok, cache warm)
            httpGet: { path: /healthz/ready, port: 8000 }
            periodSeconds: 5
            failureThreshold: 2`,
        },
        {
          title: 'HPA on CPU with calm scale-down',
          lang: 'yaml',
          code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: occupancy-api, namespace: buildings }
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: occupancy-api
  minReplicas: 3            # keep 3 for availability across zones
  maxReplicas: 15
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 70 }   # 70% of the REQUEST
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300     # wait 5 min before removing pods`,
        },
        {
          title: 'HPA math, in Python (runs as-is)',
          lang: 'python',
          code: `import math

def desired_replicas(current, current_util, target_util, min_r, max_r):
    """Kubernetes HPA formula: ceil(current * currentMetric / target), clamped."""
    desired = math.ceil(current * current_util / target_util)
    return max(min_r, min(max_r, desired))

# Monday 09:00: 3 pods averaging 140% of their 250m CPU request
print(desired_replicas(3, 140, 70, 3, 15))   # 6
# Night: 6 pods at 20%
print(desired_replicas(6, 20, 70, 3, 15))    # 3 (clamped to minReplicas)`,
        },
      ],
      output: `The scheduler places each pod on a node with at least 250m CPU and 256Mi memory free. If a pod's memory goes above 512Mi it is OOMKilled and restarted. The startup probe gives the app up to 60 seconds; then liveness restarts it if \`/healthz/live\` fails 3 times in a row, and readiness removes it from the Service if \`/healthz/ready\` fails twice (e.g. the database pool is broken) — without restarting it.

The Python snippet prints \`6\` and then \`3\`: at 140% average utilisation against a 70% target, the HPA doubles 3 pods to 6; at night 6 pods at 20% would compute 2, clamped up to the minimum of 3. The 5-minute stabilisation window stops it from flapping up and down.`,
      questions: [
        {
          q: 'What happens when a container exceeds its memory limit vs its CPU limit?',
          a: 'Memory: the container is killed (OOMKilled, exit code 137) and restarted. CPU: it is throttled — slowed down — but keeps running.',
        },
        {
          q: 'Liveness vs readiness vs startup probe?',
          a: 'Readiness controls traffic (failing removes the pod from endpoints). Liveness controls restarts (failing restarts the container). Startup delays the other two until a slow app has started.',
        },
        {
          q: 'Why should liveness probes not check the database?',
          a: 'If the database goes down, every pod fails liveness and restarts in a loop, adding load and making recovery slower. Dependency health belongs in readiness (or nowhere); liveness should only detect a stuck process.',
        },
        {
          q: 'How does the HPA decide the number of replicas?',
          a: 'desired = ceil(current × currentMetric / target), clamped to min/max, with stabilisation windows. CPU utilisation is relative to the CPU request, so requests must be set.',
        },
        {
          q: 'How would you autoscale a Kafka or Event Hubs consumer?',
          a: 'On consumer lag rather than CPU, using KEDA (or an HPA on an external metric). Max replicas should not exceed the number of partitions, because extra consumers in the group sit idle.',
        },
      ],
      spoken: `"Requests are what the scheduler reserves and what HPA percentages are based on; limits are the ceiling. Going over the memory limit gets the container OOMKilled, going over CPU just throttles it, so I always set memory limits and often skip CPU limits. Readiness decides whether a pod gets traffic, liveness decides whether it's restarted, and startup protects slow starters. I keep liveness cheap and never check the database in it. For scaling, the HPA uses ceil of replicas times current over target; for event consumers like Kafka I prefer KEDA on consumer lag, capped at the partition count."`,
      mistakes: [
        'No requests set: the HPA cannot compute CPU utilisation and the scheduler overpacks nodes.',
        'Same endpoint for liveness and readiness that checks the database — an outage turns into a restart storm.',
        'Liveness probe with no startup probe on a slow-starting app — it gets killed before it ever starts (CrashLoopBackOff).',
        'Scaling a Kafka consumer group beyond the partition count — extra pods do nothing.',
        'Follow-up trap: "HPA is at max replicas but pods are Pending?" The nodes are full — you also need the cluster autoscaler (or node auto-provisioning) to add nodes.',
      ],
      takeaway: 'Set requests and memory limits, design probes carefully (liveness cheap, readiness for traffic), and autoscale on the metric that really reflects load.',
    },
    {
      id: 'k8s-statefulset-daemonset-jobs',
      title: 'StatefulSet vs Deployment, DaemonSet, Job and CronJob',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Deployments run interchangeable stateless pods; StatefulSets give stable names and their own disks (databases, brokers); DaemonSets run one pod per node (log/metric agents); Jobs run to completion; CronJobs run Jobs on a schedule.',
      what: `Kubernetes has several **workload** types. Pick by how the app behaves:

- **Deployment** — stateless, interchangeable pods (APIs, web front-ends, stateless stream processors). Pods get random names; any pod can be replaced by any other.
- **StatefulSet** — for apps with **identity and data**: each pod has a **stable name** (\`mqtt-broker-0\`, \`mqtt-broker-1\`), a **stable DNS name** through a headless Service, and **its own persistent disk** (via \`volumeClaimTemplates\`) that follows it if it moves. Pods start and stop **in order**. Used for databases, Kafka, MQTT brokers with persistence, Zookeeper.
- **DaemonSet** — exactly **one pod per node** (or per matching node). Used for node agents: log shippers (Fluent Bit), metric collectors (node-exporter, OpenTelemetry Collector agent), network/storage plugins.
- **Job** — runs pods **until they finish successfully** (exit code 0), with retries (\`backoffLimit\`). Example: a one-off backfill of last month's energy readings, or a database migration.
- **CronJob** — creates a Job on a **cron schedule** (\`"0 2 * * *"\` = 02:00 every day). Example: nightly export of occupancy KPIs to Planon, or cleaning old files.

#### Deeper version
- **PersistentVolumeClaim (PVC)** = a request for storage; a **StorageClass** (e.g. Azure Disk managed-csi, GCE PD) creates the actual **PersistentVolume**. Disks are usually **zonal** — a pod with a zonal disk can only move within that zone.
- StatefulSet \`podManagementPolicy: Parallel\` relaxes ordering; \`updateStrategy\` supports \`partition\` for staged rollouts.
- **Managed services first:** running a database in Kubernetes is possible but you own backups, failover and upgrades. For a data platform, prefer managed Postgres, Event Hubs/Confluent/Pub/Sub, and Databricks; keep K8s stateful workloads for things like an MQTT broker at the edge or an operator-managed system (e.g. Strimzi for Kafka).
- **Job settings:** \`completions\` and \`parallelism\` (process 30 building partitions with 5 pods at a time), \`activeDeadlineSeconds\`, \`ttlSecondsAfterFinished\` (auto-clean), \`restartPolicy: Never|OnFailure\`. Jobs must be **idempotent** because retries happen.
- **CronJob settings:** \`concurrencyPolicy: Forbid\` (do not start if the last run is still going), \`startingDeadlineSeconds\`, \`successfulJobsHistoryLimit\`, \`timeZone\` (stable since Kubernetes 1.27; otherwise the controller's time zone, usually UTC).
- For heavy data work (Spark), schedule **Databricks Jobs/Workflows** (Lakeflow Jobs) rather than Kubernetes CronJobs; CronJobs fit small glue tasks.`,
      why: `A smart-building platform has all of these: stateless APIs (Deployment), an MQTT broker or time-series database that needs its disk (StatefulSet), a log/metrics agent on every node (DaemonSet), a one-time backfill of historical BMS data (Job), and nightly syncs to Planon (CronJob). Using the wrong type causes data loss (a database in a Deployment) or missing coverage (an agent that is not on every node).`,
      analogy: `Deployment pods are hotel rooms: any guest can take any room. StatefulSet pods are numbered office desks with personal drawers: desk 0 always gets the same drawer back. A DaemonSet is a fire extinguisher on every floor. A Job is a one-time moving crew that leaves when the job is done. A CronJob is the cleaning crew that comes every night at 2 a.m.`,
      code: [
        {
          title: 'StatefulSet for an MQTT broker with its own disk per pod',
          lang: 'yaml',
          code: `apiVersion: v1
kind: Service
metadata: { name: mqtt, namespace: edge }
spec:
  clusterIP: None                 # headless: DNS gives mqtt-0.mqtt, mqtt-1.mqtt
  selector: { app: mqtt }
  ports: [{ port: 1883, name: mqtt }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: mqtt, namespace: edge }
spec:
  serviceName: mqtt
  replicas: 2
  selector: { matchLabels: { app: mqtt } }
  template:
    metadata: { labels: { app: mqtt } }
    spec:
      containers:
        - name: broker
          image: eclipse-mosquitto:2
          ports: [{ containerPort: 1883 }]
          volumeMounts: [{ name: data, mountPath: /mosquitto/data }]
  volumeClaimTemplates:           # one PVC per pod: data-mqtt-0, data-mqtt-1
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 5Gi } }`,
        },
        {
          title: 'DaemonSet agent, a backfill Job and a nightly CronJob',
          lang: 'yaml',
          code: `apiVersion: apps/v1
kind: DaemonSet
metadata: { name: otel-agent, namespace: monitoring }
spec:
  selector: { matchLabels: { app: otel-agent } }
  template:
    metadata: { labels: { app: otel-agent } }
    spec:
      containers:
        - name: otel
          image: otel/opentelemetry-collector-contrib:0.115.0
          resources: { requests: { cpu: 50m, memory: 128Mi }, limits: { memory: 256Mi } }
---
apiVersion: batch/v1
kind: Job
metadata: { name: backfill-energy-2025-05, namespace: ingestion }
spec:
  completions: 30          # 30 work items (e.g. 30 days)
  parallelism: 5           # 5 pods at a time
  completionMode: Indexed  # each pod gets JOB_COMPLETION_INDEX 0..29
  backoffLimit: 4
  ttlSecondsAfterFinished: 86400
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: backfill
          image: acrbuildings.azurecr.io/backfill:3f2a1c9
          args: ["--month", "2025-05"]   # app reads JOB_COMPLETION_INDEX for the day
---
apiVersion: batch/v1
kind: CronJob
metadata: { name: planon-occupancy-export, namespace: integrations }
spec:
  schedule: "0 2 * * *"              # 02:00 every day
  timeZone: "Asia/Kolkata"
  concurrencyPolicy: Forbid          # skip if yesterday's run is still going
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: export
              image: acrbuildings.azurecr.io/planon-export:3f2a1c9`,
        },
      ],
      output: `The StatefulSet creates \`mqtt-0\` then \`mqtt-1\`, each with its own 5Gi disk (\`data-mqtt-0\`, \`data-mqtt-1\`). If \`mqtt-1\` is rescheduled, it comes back with the same name and re-attaches the same disk. Clients can reach a specific broker at \`mqtt-0.mqtt.edge.svc.cluster.local\`.

The DaemonSet puts one OpenTelemetry agent on every node, including nodes added later. The Job runs 30 indexed pods, 5 at a time, retries failures up to 4 times, and is deleted a day after finishing. The CronJob creates a Job at 02:00 India time every day and skips a run if the previous export is still running.`,
      questions: [
        {
          q: 'StatefulSet vs Deployment?',
          a: 'Deployment pods are interchangeable with random names and usually shared or no storage. StatefulSet pods have stable ordinal names, stable DNS via a headless Service, their own PersistentVolumeClaims, and ordered start/stop/update. Use StatefulSets for databases, brokers and clustered stateful apps.',
        },
        {
          q: 'When do you use a DaemonSet?',
          a: 'When something must run on every (or every matching) node — log and metric agents, security agents, CNI or CSI node plugins, or a local MQTT/OPC UA bridge on each edge node.',
        },
        {
          q: 'Job vs CronJob — and what must a Job be?',
          a: 'A Job runs pods to completion with retries; a CronJob creates Jobs on a schedule. Because retries and occasional double runs happen, the work must be idempotent (e.g. MERGE/upsert by key, overwrite a date partition).',
        },
        {
          q: 'Would you run your database in Kubernetes?',
          a: 'Usually not for a core production database — a managed service handles backups, HA and patching. In-cluster stateful apps make sense with a mature operator, at the edge where no managed service exists, or for dev environments.',
        },
      ],
      spoken: `"I pick the workload type by behaviour. Stateless APIs are Deployments. Anything that needs a stable identity and its own disk, like a database, Kafka or an MQTT broker, is a StatefulSet with a headless Service and volumeClaimTemplates, though for core databases I prefer managed services. Node-level agents like log shippers or the OpenTelemetry collector are DaemonSets. One-off work like a backfill is a Job — idempotent, with backoffLimit and TTL cleanup — and scheduled glue work is a CronJob with concurrencyPolicy Forbid. Heavy Spark work I schedule in Databricks, not Kubernetes."`,
      mistakes: [
        'Running a database as a Deployment with replicas > 1 sharing one volume — corruption, or pods stuck because ReadWriteOnce disks attach to one node only.',
        'Non-idempotent Jobs. A retry doubles the inserted rows.',
        'Forgetting `concurrencyPolicy` on a CronJob that sometimes runs long — runs overlap and fight over the same data.',
        'Follow-up trap: "Does deleting a StatefulSet delete its disks?" By default, no — PVCs remain to protect data (configurable with `persistentVolumeClaimRetentionPolicy`). You must clean them up deliberately.',
      ],
      takeaway: 'Deployment = stateless; StatefulSet = identity + own disk; DaemonSet = one per node; Job = run to completion; CronJob = Job on a schedule.',
    },
    {
      id: 'helm-charts',
      title: 'Helm Charts: Packaging Kubernetes Apps',
      level: 'intermediate',
      priority: 'good',
      frequency: 'common',
      summary: 'Helm is the package manager for Kubernetes: a chart is templated YAML plus default values; you install a release with per-environment values files, upgrade it and roll it back.',
      what: `Writing the same Deployment, Service, Ingress and HPA YAML for every service and every environment is repetitive. **Helm** fixes this.

- **Chart** — a package: a folder with \`Chart.yaml\` (name, version), \`values.yaml\` (default settings) and \`templates/\` (Kubernetes YAML with **Go template** placeholders like \`{{ .Values.image.tag }}\`).
- **Values** — the knobs: image tag, replicas, resources, ingress host. You override them per environment with \`-f values-prod.yaml\` or \`--set image.tag=abc\`.
- **Release** — one installed copy of a chart in a cluster (\`occupancy-api\` in namespace \`buildings\`). Helm keeps a **revision history** per release, so you can \`helm rollback\`.
- **Repository** — where charts are published (an HTTP repo or, now commonly, an **OCI registry** like ACR or Artifact Registry).

You also use Helm to install **third-party** software: ingress controllers, cert-manager, Prometheus (kube-prometheus-stack), Argo CD, Strimzi.

#### Deeper version
- \`helm upgrade --install\` is idempotent (install if missing, else upgrade) — the standard CI command. Add \`--atomic\` (roll back automatically on failure; newer Helm versions name this \`--rollback-on-failure\`) and \`--wait --timeout 5m\`.
- \`helm template\` renders YAML locally without a cluster — great for CI checks, diffs (\`helm diff\` plugin), and policy scanning (checkov/kubeconform on the rendered output).
- \`helm lint\` checks the chart. \`values.schema.json\` validates values.
- Template helpers live in \`_helpers.tpl\` (\`{{ include "app.fullname" . }}\`); \`toYaml | nindent\` inserts blocks like resources.
- Config-change rollouts: annotate the pod template with \`checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}\`.
- **Chart version vs appVersion:** \`version\` is the chart's own SemVer; \`appVersion\` is the app version it deploys by default.
- **Kustomize** is the template-free alternative (built into \`kubectl apply -k\`): a base plus per-environment **overlays** that patch it. Many teams use Helm for third-party apps and Kustomize or Helm for their own.
- **Version honesty:** Helm 3 removed the old server-side Tiller; Helm 4 was released in late 2025 with some renamed flags — check which major version your pipelines use.
- Helm stores release state as Secrets in the release namespace.`,
      why: `With 15 microservices × 3 environments × multiple regions, copy-pasted YAML drifts quickly. One shared chart (or a small library chart) with values per environment gives consistent probes, resources, labels and security settings across every building data service, and \`helm rollback\` gives a fast way back.`,
      analogy: `A Helm chart is a form letter template: "Dear {{ name }}, your order {{ order }} ships on {{ date }}." values.yaml is the default filling; values-prod.yaml fills in production details. A release is one printed, posted letter — and Helm keeps copies of every version you sent.`,
      code: [
        {
          title: 'Chart layout and a templated Deployment',
          lang: 'yaml',
          code: `# charts/building-service/Chart.yaml
apiVersion: v2
name: building-service
version: 0.4.0          # chart version
appVersion: "1.0.0"     # default app version
---
# charts/building-service/values.yaml (defaults)
replicaCount: 2
image:
  repository: acrbuildings.azurecr.io/occupancy-api
  tag: ""               # set by CI to the commit SHA
resources:
  requests: { cpu: 250m, memory: 256Mi }
  limits: { memory: 512Mi }
ingress:
  enabled: false
  host: ""
---
# charts/building-service/templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
  labels: { app: {{ .Release.Name }} }
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels: { app: {{ .Release.Name }} }
  template:
    metadata:
      labels: { app: {{ .Release.Name }} }
    spec:
      containers:
        - name: app
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}`,
        },
        {
          title: 'Per-environment values and the CI commands',
          lang: 'bash',
          code: `# values-prod.yaml contains: replicaCount: 4, ingress.enabled: true, ingress.host: api.buildings.example.com
helm lint charts/building-service
helm template occupancy-api charts/building-service -f values-prod.yaml --set image.tag=3f2a1c9 > rendered.yaml
helm upgrade --install occupancy-api charts/building-service \\
  --namespace buildings --create-namespace \\
  -f values-prod.yaml --set image.tag=3f2a1c9 \\
  --atomic --wait --timeout 5m
helm history occupancy-api -n buildings
helm rollback occupancy-api 7 -n buildings     # back to revision 7

# third-party software, e.g. cert-manager from its OCI chart
helm install cert-manager oci://quay.io/jetstack/charts/cert-manager -n cert-manager --create-namespace --set crds.enabled=true`,
        },
      ],
      output: `\`helm template\` prints the final YAML: the Deployment named \`occupancy-api\`, 4 replicas (from values-prod.yaml), image \`...occupancy-api:3f2a1c9\` (from \`--set\`) and the resources block indented under the container. \`upgrade --install\` creates release revision N+1; with \`--atomic --wait\`, if pods do not become ready within 5 minutes, Helm rolls back to the previous revision and the CI job fails. \`helm history\` lists revisions; \`helm rollback\` returns to an earlier one.`,
      questions: [
        {
          q: 'What is a Helm chart, a release and values?',
          a: 'A chart is a package of templated Kubernetes manifests plus default values. Values are the configuration you override per environment. A release is one installed instance of a chart in a cluster, with its own revision history.',
        },
        {
          q: 'How do you deploy the same chart to dev and prod?',
          a: 'Keep one chart and separate values files (values-dev.yaml, values-prod.yaml), and set the image tag from CI. In GitOps, Argo CD or Flux points at the chart with the right values per environment.',
        },
        {
          q: 'Helm vs Kustomize?',
          a: 'Helm uses templates and values, supports packaging, versioning and release history — great for distributing apps. Kustomize patches plain YAML with overlays, no templating language. Both are common; Argo CD and Flux support both.',
        },
        {
          q: 'How do you catch Helm mistakes before deploying?',
          a: '`helm lint`, a values schema, `helm template` + kubeconform/checkov on the rendered YAML, and `helm diff upgrade` in the PR to show exactly what will change.',
        },
      ],
      spoken: `"Helm is the package manager for Kubernetes. A chart is templated manifests with default values; I keep one chart for our standard building service and per-environment values files, and CI sets the image tag to the commit SHA. Deploys use helm upgrade --install with --atomic and --wait, so a release that never gets healthy rolls back automatically. In PRs I render with helm template and scan the output, or show a helm diff. I also use Helm for third-party components like cert-manager, the ingress or gateway controller and the Prometheus stack."`,
      mistakes: [
        'Putting secrets in values files committed to Git. Use External Secrets or SOPS-encrypted values.',
        'Templating everything until the chart is unreadable. Keep charts simple; a library chart or Kustomize overlay may be clearer.',
        'Not pinning third-party chart versions — the next `helm upgrade` silently pulls a new major release.',
        'Follow-up trap: "Helm 2 vs 3?" Helm 3 removed Tiller (a cluster-side component with broad permissions); Helm now uses your kubeconfig permissions and stores release info as Secrets.',
      ],
      takeaway: 'One chart + values per environment + `helm upgrade --install --atomic` = consistent, reversible Kubernetes deployments.',
    },
    {
      id: 'k8s-debugging',
      title: 'Debugging Kubernetes: CrashLoopBackOff, ImagePullBackOff, OOMKilled, Pending',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Read the pod status, then describe (events) and logs --previous: ImagePullBackOff = cannot pull the image, CrashLoopBackOff = app keeps exiting, OOMKilled = over memory limit, Pending = cannot be scheduled.',
      what: `When a pod is unhealthy, its **status** already tells you the category:

- **ImagePullBackOff / ErrImagePull** — the node cannot download the image. Wrong name or tag, the tag was never pushed, or no permission to the private registry.
- **CrashLoopBackOff** — the container starts, **exits**, is restarted, exits again… Kubernetes waits longer each time (back-off up to 5 minutes). Causes: an app error at startup (missing env var, bad config, cannot connect to MQTT), wrong command, or a failing liveness probe.
- **OOMKilled** (seen in \`describe\` as Last State: Terminated, Reason: OOMKilled, exit code **137**) — the container used more memory than its limit.
- **Pending** — the pod cannot be scheduled: not enough CPU/memory on any node, a node selector/taint nobody matches, or a PersistentVolumeClaim that cannot be bound (e.g. disk in another zone).
- **Running but not Ready** — the readiness probe fails; the pod gets no traffic.
- **CreateContainerConfigError** — a referenced ConfigMap/Secret or key does not exist.

The routine: **get → describe → logs (--previous) → events → top → exec/debug**.

#### Deeper version
- **Exit codes:** 0 = finished normally (a Deployment's container should never exit — a script that finishes will crash-loop); 1 = app error; **137** = SIGKILL (OOM or killed after the grace period); **143** = SIGTERM handled; 127 = command not found; 126 = not executable (e.g. wrong architecture can also show "exec format error").
- **OOMKilled but the app looks small:** remember the limit applies to the whole container (Python process + child processes + page cache for some workloads). Pandas loading a big CSV of sensor history is a classic culprit. Fix memory usage or raise the limit — and check \`kubectl top\` and memory graphs over time (leak vs spike).
- **Node-level problems:** \`kubectl describe node\` (MemoryPressure, DiskPressure), evicted pods (\`Evicted\` status), \`kubectl get events -A\`.
- **Networking:** DNS (\`nslookup svc-name\` from a debug pod), Service with no endpoints (selector/readiness), NetworkPolicy blocking traffic, wrong \`targetPort\`.
- **Graceful shutdown:** pods get SIGTERM, then \`terminationGracePeriodSeconds\` (default 30s), then SIGKILL. A \`preStop\` sleep of a few seconds avoids dropped requests while endpoints update.
- **ImagePullBackOff checks:** \`describe\` shows the exact error ("manifest unknown" = tag missing; "unauthorized" = permissions); verify the image exists in the registry, the AKS–ACR attachment / imagePullSecret, and the architecture (arm64 vs amd64).`,
      why: `"A pod is in CrashLoopBackOff — what do you do?" is one of the most common DevOps interview questions. It tests whether you have actually operated Kubernetes. A calm, step-by-step answer shows you can keep building data flowing at 3 a.m.`,
      analogy: `It is like a car that won't work. ImagePullBackOff: the car was never delivered (wrong address, or you have no key to the garage). CrashLoopBackOff: the engine starts and immediately stalls, again and again. OOMKilled: you overloaded the trailer and the safety system cut the engine. Pending: there is no free parking space anywhere for the car.`,
      code: [
        {
          title: 'Step-by-step triage',
          lang: 'bash',
          code: `NS=ingestion
kubectl get pods -n $NS                          # STATUS + RESTARTS columns
# NAME                            READY  STATUS             RESTARTS
# sensor-ingest-6d9f7c-x2k4p      0/1    CrashLoopBackOff   7
# energy-agg-5c8b9d-q7m2z         0/1    ImagePullBackOff   0
# occupancy-api-7f6c5b-p9t1r      0/1    Pending            0

kubectl describe pod sensor-ingest-6d9f7c-x2k4p -n $NS | sed -n '/Last State/,/Ready/p;/Events/,$p'
kubectl logs sensor-ingest-6d9f7c-x2k4p -n $NS --previous     # the crash message
# KeyError: 'MQTT_HOST'   -> missing config, check ConfigMap / envFrom

kubectl describe pod energy-agg-5c8b9d-q7m2z -n $NS | grep -A5 Events
# Failed to pull image ".../energy-agg:9b7e0d": manifest unknown -> tag never pushed

kubectl describe pod occupancy-api-7f6c5b-p9t1r -n $NS | grep -A5 Events
# 0/3 nodes are available: 3 Insufficient memory -> requests too high or cluster full

kubectl get events -n $NS --sort-by=.lastTimestamp | tail
kubectl top pods -n $NS --containers`,
        },
        {
          title: 'Typical fixes',
          lang: 'yaml',
          code: `# CrashLoopBackOff caused by a slow start + aggressive liveness -> add a startupProbe
startupProbe:
  httpGet: { path: /healthz/live, port: 8000 }
  failureThreshold: 30
  periodSeconds: 2

# OOMKilled (exit 137) -> fix the memory use first (stream in chunks), then right-size
resources:
  requests: { memory: 512Mi }
  limits:   { memory: 1Gi }

# Dropped requests during rollouts -> let endpoints update before shutdown
lifecycle:
  preStop:
    exec: { command: ["sleep", "5"] }
terminationGracePeriodSeconds: 30`,
        },
      ],
      output: `Each status points to a different place: the crash-looping ingestion pod's \`--previous\` logs show \`KeyError: 'MQTT_HOST'\` (a missing config value — fix the ConfigMap or \`envFrom\`). The image pull error says "manifest unknown", so the tag was never pushed (the CI build failed or the tag is mistyped). The Pending pod's events say no node has enough memory — lower the requests if they are oversized, or let the cluster autoscaler add a node. \`top\` confirms memory usage close to the limit for OOM cases.`,
      questions: [
        {
          q: 'A pod is in CrashLoopBackOff. Walk me through it.',
          a: 'Check `kubectl describe pod` for Last State, exit code and events; read `kubectl logs --previous` for the crash output. Exit 1 = app error (config, dependency); 137 = OOM or SIGKILL; failing liveness shows in events. Fix the cause (config, startupProbe, memory), never just delete the pod.',
        },
        {
          q: 'What causes ImagePullBackOff?',
          a: 'Wrong image name/tag, tag not pushed, no pull permission to a private registry (missing AcrPull / imagePullSecret), registry unreachable from the nodes (private networking/firewall), or rate limits on public registries.',
        },
        {
          q: 'What does exit code 137 mean?',
          a: '128 + 9 = killed by SIGKILL. Most often OOMKilled (memory limit exceeded); it can also mean the container did not stop within the grace period after SIGTERM.',
        },
        {
          q: 'Pod stuck in Pending — why?',
          a: 'Scheduling failed: insufficient CPU/memory for the requests, node selectors/affinity/taints that no node satisfies, or an unbound PVC (e.g. zonal disk). `describe pod` events give the exact reason.',
        },
      ],
      spoken: `"I start with kubectl get pods to see the status and restart count, then describe the pod — last state, exit code and events — and read logs with --previous to see what the container printed before it died. ImagePullBackOff is about the image: wrong tag or no registry permission. CrashLoopBackOff means the app keeps exiting, so it's config, a dependency, or a liveness probe killing a slow starter. Exit 137 with OOMKilled means the memory limit was hit. Pending means the scheduler can't place it — resources, taints or a volume. I fix the cause in Git and redeploy rather than patching live."`,
      mistakes: [
        'Deleting the pod and hoping. The new pod crashes the same way; you just lost the `--previous` logs.',
        'Raising memory limits forever without checking for a leak or an unbounded load (e.g. reading a whole month of readings into pandas).',
        'Reading current logs of a crash-looping container and seeing only the startup banner — use `--previous`.',
        'Follow-up trap: "Exit code 0 but CrashLoopBackOff?" The container finished normally — the command is a script that ends. A Deployment expects a long-running process; use a Job for run-to-completion work.',
      ],
      takeaway: 'Status → describe (events, exit code) → logs --previous → fix the cause in code/config, not the pod.',
    },
    {
      id: 'terraform-state-backends',
      title: 'Terraform State, Remote Backends and Locking',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'State maps your config to real cloud objects; keep it in a remote backend (Azure Storage, GCS, S3) with locking and encryption, never in Git, and change it only with terraform state/import/moved commands.',
      what: `**State** (\`terraform.tfstate\`, a JSON file) is Terraform's memory. It records: "the resource \`azurerm_storage_account.lake\` in my code is the real Azure object with this ID, and these were its attributes last time". Terraform needs it to know what to update or delete.

By default state is a **local file**. That breaks in a team: two people have different files, and nobody knows the truth. So you use a **remote backend** — a shared place to store state:
- **Azure:** \`azurerm\` backend → a blob in an Azure Storage account.
- **GCP:** \`gcs\` backend → an object in a Cloud Storage bucket.
- **AWS:** \`s3\` backend → an object in an S3 bucket.
- **HCP Terraform / Terraform Enterprise** (formerly Terraform Cloud), Spacelift, env0 etc. also store state and run plans for you.

**Locking** — while someone runs \`plan\`/\`apply\`, the state is **locked** so a second run waits or fails instead of corrupting it. Azure uses a **blob lease**, GCS uses a lock object, S3 now supports a native lock file (older setups used a DynamoDB table).

#### Deeper version
- **State contains secrets** in plain text (database passwords, keys, connection strings — even ones marked \`sensitive\`). So: never commit it, encrypt the bucket/storage account, restrict who can read it, enable **versioning/soft delete** so you can recover a broken state.
- **Split state:** one giant state for everything is slow and risky (a bad apply can touch everything). Split by environment and by layer: \`network\`, \`platform\` (AKS, Databricks workspace), \`data\` (Unity Catalog objects), per-application. Smaller **blast radius**.
- **Reading another state:** \`terraform_remote_state\` data source, or better, look up resources with normal data sources / pass outputs explicitly — tighter coupling otherwise.
- **State commands:** \`terraform state list\`, \`state show\`, \`state mv\` (prefer \`moved\` blocks now), \`state rm\` (stop managing without deleting; also a \`removed\` block exists since 1.7), \`terraform force-unlock <ID>\` (only when you are sure no run is active).
- **Refresh:** \`plan\` refreshes state from the real cloud by default; \`plan -refresh-only\` shows only drift.
- **Partial backend config:** keep \`backend "azurerm" {}\` mostly empty in code and pass values via \`-backend-config=envs/prod.backend.hcl\` so each environment uses a different state key.
- **Version honesty:** the S3 backend added native locking (\`use_lockfile = true\`) in Terraform 1.10 and DynamoDB locking is deprecated; OpenTofu supports client-side **state encryption** (1.7+). Check versions in your setup.`,
      why: `A team of engineers plus CI pipelines all manage the same IKEA platform infrastructure. Without shared, locked state, two applies at once can corrupt it, and a lost laptop means Terraform "forgets" what it created and tries to create duplicates. Remote, locked, versioned, encrypted state is the foundation of safe IaC.`,
      analogy: `State is the inventory book of a warehouse: "shelf A3 holds 40 BILLY bookcases". If every worker keeps a private copy of the book, the counts disagree. A remote backend is one shared book in the office. Locking is the rule that only one person writes in the book at a time — others wait at the door.`,
      code: [
        {
          title: 'Remote backends: Azure, GCP and AWS',
          lang: 'text',
          code: `# Azure: state in a blob; locking via blob lease (built in)
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "sttfstatebuildings"
    container_name       = "tfstate"
    key                  = "platform/prod.tfstate"
    use_azuread_auth     = true        # Entra ID auth instead of storage keys
  }
}

# GCP: state in a GCS bucket (enable object versioning on the bucket); locking built in
# terraform {
#   backend "gcs" {
#     bucket = "buildings-tfstate"
#     prefix = "platform/prod"
#   }
# }

# AWS: S3 with native lock file (Terraform 1.10+)
# terraform {
#   backend "s3" {
#     bucket       = "buildings-tfstate"
#     key          = "platform/prod.tfstate"
#     region       = "eu-west-1"
#     encrypt      = true
#     use_lockfile = true
#   }
# }`,
        },
        {
          title: 'Partial config per environment and state commands',
          lang: 'bash',
          code: `# envs/prod.backend.hcl contains only: key = "platform/prod.tfstate"
terraform init -backend-config=envs/prod.backend.hcl

terraform state list                                  # what does Terraform manage?
terraform state show azurerm_storage_account.lake      # stored attributes
terraform plan -refresh-only                           # only show drift vs reality

# A run crashed and left a lock behind (check no pipeline is running first!)
terraform force-unlock 6f1e2c1a-1111-2222-3333-444455556666

# Move from local state to the remote backend (asks to copy)
terraform init -migrate-state`,
        },
      ],
      output: `With the azurerm backend, \`init\` connects to the storage account and every \`plan\`/\`apply\` takes a lease on \`platform/prod.tfstate\`. If a pipeline is applying and a colleague runs \`plan\`, they get "Error acquiring the state lock" with the lock ID, who holds it and since when. \`state list\` shows every managed address; \`state show\` the stored attributes. \`force-unlock\` removes a stale lock left by a crashed run — dangerous if a run is actually still going.`,
      questions: [
        {
          q: 'What is Terraform state and why is it needed?',
          a: 'A JSON mapping between resource addresses in code and real object IDs, plus their last-known attributes and dependencies. Terraform uses it to compute diffs, to know what to delete, and for performance.',
        },
        {
          q: 'Why use a remote backend?',
          a: 'Shared single source of truth for a team and CI, locking against concurrent runs, encryption and access control (state holds secrets), and versioning for recovery.',
        },
        {
          q: 'Someone gets "Error acquiring the state lock". What do you do?',
          a: 'Check whether another run (a pipeline or colleague) is really in progress — then wait. Only if the lock is stale from a crashed run, use `terraform force-unlock <id>` after confirming nothing is running.',
        },
        {
          q: 'How do you structure state for multiple environments?',
          a: 'Separate state per environment (different keys or even different storage accounts/subscriptions for prod) and split large estates into layers (network, platform, apps) to reduce blast radius and plan time.',
        },
        {
          q: 'Is it OK to commit terraform.tfstate to Git?',
          a: 'No. It contains secrets in plain text, it causes merge conflicts, and Git has no locking. Add `*.tfstate*` and `.terraform/` to .gitignore; commit `.terraform.lock.hcl`.',
        },
      ],
      spoken: `"State is Terraform's record of which real objects belong to which resource addresses. In a team I always use a remote backend — an Azure storage container, a GCS bucket or S3 — with locking, so two applies can't run at once, plus encryption, versioning and tight access, because state contains secrets in plain text. I split state per environment and per layer, like network, platform and data, to keep the blast radius small. For changes to state I use moved, import and removed blocks rather than hand-editing, and force-unlock only when I'm sure no run is active."`,
      mistakes: [
        'Committing state to Git or keeping it on one laptop.',
        'Thinking `sensitive = true` keeps secrets out of state. It only hides CLI output.',
        'One giant state for all environments — slow plans, scary applies, and dev changes can lock prod.',
        'Running `force-unlock` while a pipeline is mid-apply, corrupting state.',
        'Follow-up trap: "State file deleted — what now?" Restore from backend versioning/soft delete. If impossible, re-import resources (import blocks) — this is why versioning matters.',
      ],
      takeaway: 'Remote, locked, encrypted, versioned state — split by environment and layer — and never in Git.',
    },
    {
      id: 'terraform-modules-environments',
      title: 'Terraform Modules and Multiple Environments: Workspaces vs Directory-per-Environment',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'A module is a reusable folder of Terraform with inputs and outputs; for dev/test/prod most teams use one directory (root module) per environment calling shared versioned modules, rather than CLI workspaces.',
      what: `A **module** is just a folder of \`.tf\` files with **variables** (inputs) and **outputs**. Every Terraform project is the **root module**; it can call **child modules** with a \`module\` block. Think of a module like a function in JavaScript: parameters in, return values out, reusable.

Example: a \`building-landing-zone\` module that creates, for one region, a storage account, an Event Hubs namespace and a Key Vault with your standard settings. You call it once per region or environment.

Sources: a local path (\`./modules/lake\`), a Git URL with a tag (\`git::https://...//modules/lake?ref=v1.3.0\`), or a registry (the public Terraform Registry, or a private registry).

**Environments (dev/test/prod)** — two common approaches:
1. **Directory per environment:** \`envs/dev/main.tf\`, \`envs/prod/main.tf\`, each a small root module calling the same modules with different values, each with its **own backend/state**. Clear, explicit, and prod can pin an older module version.
2. **Terraform workspaces:** one directory, several named states (\`terraform workspace new prod\`). You switch with \`terraform workspace select\`. Simple, but easy to apply to the wrong workspace, and all environments must have the same shape and backend.

#### Deeper version
- **Good module design:** small and focused, clear variable types and descriptions, sensible defaults, **no provider configuration inside** (providers come from the root), outputs for everything callers need, examples and tests (\`terraform test\`, available since 1.6).
- **Versioning:** tag module releases (SemVer). Dev uses \`?ref=v1.4.0\`, prod stays on \`v1.3.2\` until promoted. This is how infra changes get promoted like app versions.
- **Workspaces nuance:** CLI workspaces are fine for short-lived copies (feature environments, per-developer sandboxes). For dev vs prod, separate directories (or separate HCP Terraform workspaces, which are different from CLI workspaces) give separate credentials, backends and approvals.
- **DRY tools:** Terragrunt wraps Terraform to remove backend/provider repetition across many environment folders; some teams prefer plain Terraform plus a small amount of duplication.
- **Multi-region/multi-provider:** pass aliased providers into modules with the \`providers = { azurerm = azurerm.weu }\` argument.
- **Blast radius:** prod should ideally live in its own subscription/project with its own state and deploy identity.`,
      why: `IKEA's real-estate platform spans many sites, countries and environments. Modules let you define "a standard building data landing zone" once and stamp it out per region with consistent security and tagging. Per-environment directories make it obvious what is deployed where and let prod lag behind dev deliberately.`,
      analogy: `A module is an IKEA product design (the BILLY bookcase drawing). Each environment is a store that builds it with local options — different height, colour, quantity. Directory-per-environment is each store having its own order sheet. Workspaces are one order sheet with a dropdown for "which store" — quick, but easy to pick the wrong store.`,
      code: [
        {
          title: 'A child module: modules/building-landing-zone',
          lang: 'text',
          code: `# modules/building-landing-zone/variables.tf
variable "name_prefix"         { type = string }
variable "location"            { type = string }
variable "resource_group_name" { type = string }
variable "eventhub_partitions" {
  type    = number
  default = 4
}
variable "tags" {
  type    = map(string)
  default = {}
}

# modules/building-landing-zone/main.tf  (no provider block in a module!)
resource "azurerm_eventhub_namespace" "this" {
  name                = "evhns-\${var.name_prefix}"
  location            = var.location
  resource_group_name = var.resource_group_name
  sku                 = "Standard"
  tags                = var.tags
}

resource "azurerm_eventhub" "telemetry" {
  name              = "sensor-telemetry"
  namespace_id      = azurerm_eventhub_namespace.this.id
  partition_count   = var.eventhub_partitions
  message_retention = 7
}

# modules/building-landing-zone/outputs.tf
output "eventhub_namespace_id" { value = azurerm_eventhub_namespace.this.id }
output "telemetry_hub_name"    { value = azurerm_eventhub.telemetry.name }`,
        },
        {
          title: 'Directory per environment calling a versioned module',
          lang: 'text',
          code: `# repo layout
# modules/building-landing-zone/...
# envs/dev/main.tf   envs/dev/backend.tf   envs/dev/terraform.tfvars
# envs/prod/main.tf  envs/prod/backend.tf  envs/prod/terraform.tfvars

# envs/prod/main.tf
provider "azurerm" {
  features {}
  subscription_id = var.subscription_id        # prod has its own subscription
}

module "lz_weu" {
  source              = "git::https://github.com/ingka-buildings/tf-modules.git//building-landing-zone?ref=v1.3.2"
  name_prefix         = "bldg-prod-weu"
  location            = "westeurope"
  resource_group_name = "rg-buildings-prod-weu"
  eventhub_partitions = 16                      # prod has more sites -> more partitions
  tags                = { environment = "prod" }
}

output "telemetry_hub" { value = module.lz_weu.telemetry_hub_name }

# envs/dev/main.tf uses ?ref=v1.4.0 (testing the next module version) and 2 partitions`,
        },
        {
          title: 'Workspaces (for comparison)',
          lang: 'bash',
          code: `terraform workspace new feature-co2      # a short-lived sandbox copy
terraform workspace list
terraform workspace select feature-co2
terraform apply -var="name_prefix=bldg-co2"     # code can read terraform.workspace
terraform destroy && terraform workspace select default && terraform workspace delete feature-co2`,
        },
      ],
      output: `Prod calls the module at tag \`v1.3.2\` with 16 Event Hub partitions; dev calls \`v1.4.0\` with 2. Each environment folder has its own backend, so its own state and lock. When \`v1.4.0\` has run fine in dev and test, a PR bumps prod's \`ref\` — and the plan on that PR shows exactly what will change in prod. The workspace example creates a throw-away copy of the same config for a feature branch and deletes it afterwards.`,
      questions: [
        {
          q: 'What is a Terraform module?',
          a: 'A folder of Terraform configuration with input variables and outputs that can be called from other configurations. Every configuration is a root module; reusable ones are child modules, versioned and shared via Git tags or a registry.',
        },
        {
          q: 'Workspaces or separate directories for dev and prod?',
          a: 'For long-lived environments I prefer separate directories (or separate root configs) per environment with their own backend, credentials and approvals, calling shared versioned modules. CLI workspaces suit short-lived identical copies like feature sandboxes.',
        },
        {
          q: 'Should a module contain a provider block?',
          a: 'No. Reusable modules should receive providers from the caller (optionally aliased via `providers = {}`); provider blocks inside modules make them hard to reuse and prevent `count`/`for_each` on the module.',
        },
        {
          q: 'How do you promote an infrastructure change from dev to prod?',
          a: 'Release a new module version (tag), use it in dev, verify, then open a PR that bumps the version in prod; CI posts the prod plan, it is reviewed and approved, and the saved plan is applied.',
        },
      ],
      spoken: `"Modules are Terraform's functions: a folder with variables in and outputs out, no provider blocks inside, versioned with Git tags or a private registry. For environments I use a directory per environment — dev, test, prod — each a small root module with its own backend and credentials, calling the same modules with different values. Prod pins a module version, and promotion is a PR that bumps that version, with the plan reviewed on the PR. I use CLI workspaces only for short-lived identical copies, because it's too easy to apply to the wrong workspace."`,
      mistakes: [
        'Pointing module sources at a branch (`?ref=main`) — prod changes whenever someone merges to the module repo.',
        'Giant "god modules" with 80 variables. Compose small modules instead.',
        'Using workspaces for dev and prod with the same credentials — one wrong `workspace select` and you apply dev changes to prod.',
        'Follow-up trap: "What is Terragrunt?" A thin wrapper that keeps backend/provider config DRY across many environment folders and handles dependencies between stacks. Useful at scale, extra tooling to learn.',
      ],
      takeaway: 'Reusable versioned modules + one root configuration and state per environment = repeatable, promotable infrastructure.',
    },
    {
      id: 'terraform-count-foreach-import-drift',
      title: 'Terraform count vs for_each, import, moved blocks and Drift',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Use for_each with stable keys (not count) for collections; bring existing resources under Terraform with import blocks; rename safely with moved blocks; detect drift with plan -refresh-only and fix it in code.',
      what: `**Making many similar resources:**
- \`count = 3\` creates a list: \`res[0]\`, \`res[1]\`, \`res[2]\`. Good for "N identical things" or an on/off switch (\`count = var.enabled ? 1 : 0\`).
- \`for_each = { ... }\` (a map or set of strings) creates resources keyed by name: \`res["malmo"]\`, \`res["bengaluru"]\`. Good for "one per site/building/team".

**Why for_each is usually better:** with \`count\`, removing the **first** item shifts every index — Terraform thinks items 1 and 2 changed and may **destroy and recreate** them. With \`for_each\`, each resource keeps its key, so removing "malmo" only deletes malmo.

**Import** — adopt something that already exists (created by hand in the portal) into Terraform. Since Terraform 1.5 you write an \`import\` block in code, run plan (and even generate the config with \`-generate-config-out\`), then apply. The older \`terraform import\` CLI command still works.

**Moved block** — tell Terraform "this resource was renamed/moved, it is the same object" so it does not destroy and recreate.

**Drift** — the real infrastructure no longer matches the code because someone changed it outside Terraform (clicked in the portal, an emergency CLI fix, another tool). \`terraform plan\` shows it as changes to revert. \`plan -refresh-only\` shows drift only.

#### Deeper version
- for_each keys must be known at plan time — you cannot use attributes that only exist after apply (like a generated ID) as keys.
- \`dynamic\` blocks generate nested blocks (e.g. many \`ip_rule\`s) from a collection.
- Converting \`count\` to \`for_each\` on existing resources: add \`moved { from = res[0] to = res["malmo"] }\` blocks to avoid recreation.
- **Drift handling:** decide per case — revert (apply the code), or accept (update the code to match reality), or ignore a field owned by another system with \`lifecycle { ignore_changes = [tags["LastScanned"]] }\`. Run a **scheduled drift-detection pipeline** (nightly \`plan -detailed-exitcode\`: exit 2 = changes) that alerts the team.
- **Prevent drift:** remove humans' write access to prod in the portal (read-only RBAC + break-glass account), Azure Policy / GCP Organization Policies for guardrails.
- \`removed\` block (1.7+) — stop managing a resource without destroying it (replaces \`terraform state rm\` in code).
- \`terraform plan -detailed-exitcode\`: 0 = no changes, 1 = error, 2 = changes present.`,
      why: `A building platform has one-per-site resources (an IoT hub or Event Hub consumer group per site, a storage container per country) — for_each is exactly that. Many companies also have years of hand-made cloud resources; import lets you bring them under control without downtime. Drift is what makes IaC lie — interviewers ask how you detect and handle it.`,
      analogy: `count is numbering seats in a cinema: if seat 1 is removed, everyone has to move one seat left. for_each is name tags on reserved seats: if Malmö leaves, the others stay where they are. Import is registering a bike you already own so the insurance covers it. Drift is someone rearranging the furniture after the floor plan was approved.`,
      code: [
        {
          title: 'count vs for_each for one container per site',
          lang: 'text',
          code: `variable "sites" {
  type    = set(string)
  default = ["malmo", "bengaluru", "delft"]
}

# BAD for this case: removing "malmo" shifts indexes -> recreates the others
# resource "azurerm_storage_container" "site" {
#   count              = length(var.site_list)
#   name               = var.site_list[count.index]
#   storage_account_id = azurerm_storage_account.lake.id
# }

# GOOD: stable keys
resource "azurerm_storage_container" "site" {
  for_each           = var.sites
  name               = "raw-\${each.key}"
  storage_account_id = azurerm_storage_account.lake.id
}

# count is fine for an on/off switch: a delete lock only in prod
resource "azurerm_management_lock" "lake" {
  count      = var.environment == "prod" ? 1 : 0
  name       = "lock-lake"
  scope      = azurerm_storage_account.lake.id
  lock_level = "CanNotDelete"
  notes      = "Raw sensor history - do not delete"
}

output "site_containers" {
  value = { for k, c in azurerm_storage_container.site : k => c.name }
}`,
        },
        {
          title: 'import, moved and removed blocks',
          lang: 'text',
          code: `# 1) Adopt a Key Vault someone created by hand in the portal
import {
  to = azurerm_key_vault.buildings
  id = "/subscriptions/0000-0000/resourceGroups/rg-buildings-prod/providers/Microsoft.KeyVault/vaults/kv-buildings-prod"
}
# terraform plan -generate-config-out=generated.tf   -> writes a starting resource block

# 2) We renamed a resource in code: same object, do not recreate
moved {
  from = azurerm_storage_account.datalake
  to   = azurerm_storage_account.lake
}

# 3) Converted count -> for_each on existing containers
moved {
  from = azurerm_storage_container.site[0]
  to   = azurerm_storage_container.site["malmo"]
}

# 4) Stop managing (but keep) a resource handed over to another team
removed {
  from = azurerm_eventhub.legacy_bms
  lifecycle { destroy = false }
}`,
        },
        {
          title: 'Nightly drift detection',
          lang: 'bash',
          code: `terraform init -input=false
set +e
terraform plan -refresh-only -detailed-exitcode -input=false -no-color > drift.txt
code=$?
set -e
if [ "$code" -eq 2 ]; then
  echo "Drift detected in prod"; cat drift.txt
  # post drift.txt to the team channel / open an issue
  exit 1
elif [ "$code" -eq 1 ]; then
  echo "plan failed"; exit 1
fi
echo "No drift"`,
        },
      ],
      output: `With \`for_each\`, the containers are addressed \`azurerm_storage_container.site["malmo"]\`, \`["bengaluru"]\`, \`["delft"]\`. Removing \`"malmo"\` from the set plans exactly one destroy. With the commented \`count\` version, removing the first element would plan changes to all three. The delete lock exists only in prod (\`count\` is 1 there and 0 elsewhere).

The \`import\` block makes the next plan say "1 to import" instead of "1 to add"; \`-generate-config-out\` writes a draft resource block to clean up. The \`moved\` blocks make plans show "has moved to" with no destroy. The \`removed\` block drops the resource from state without deleting it. The nightly job exits 1 and alerts when someone changed prod outside Terraform.`,
      questions: [
        {
          q: 'count vs for_each — when do you use which?',
          a: 'for_each for collections of distinct things identified by a key (sites, buildings, topics) — stable addresses, safe removals. count for N identical copies or a 0/1 conditional. Removing an item in the middle of a count list shifts indexes and causes recreation.',
        },
        {
          q: 'How do you bring existing infrastructure under Terraform?',
          a: 'Write an `import` block (Terraform 1.5+) with the target address and the cloud ID, generate or write the matching config, run plan until it shows only the import and no changes, then apply. For many resources, tools like aztfexport (Azure) or terraformer can help draft code.',
        },
        {
          q: 'What is drift and how do you handle it?',
          a: 'Differences between real infrastructure and code/state caused by manual or external changes. Detect with scheduled `plan -refresh-only -detailed-exitcode`; then revert by applying, or codify the change, or `ignore_changes` for fields owned elsewhere. Prevent with read-only portal access and policies.',
        },
        {
          q: 'You renamed a resource and the plan wants to destroy and recreate it. Fix?',
          a: 'Add a `moved { from = old.address to = new.address }` block (or `terraform state mv`). The plan then shows a move with no changes.',
        },
      ],
      spoken: `"For collections I use for_each with stable keys like site names, because with count removing the first item shifts every index and Terraform recreates things. count I keep for a simple on-off switch. To adopt hand-made resources I use import blocks, generate a config draft, and iterate until the plan shows no changes. Renames get moved blocks so nothing is destroyed. For drift I run a nightly refresh-only plan with detailed exit codes that alerts the team; then we either revert, codify the change, or ignore fields another system owns — and we limit write access in the portal so drift is rare."`,
      mistakes: [
        'Using count over a list of sites — deleting the first site recreates every other site\'s resources.',
        'Using values unknown until apply as for_each keys — "Invalid for_each argument".',
        'Importing without writing matching config — the next plan wants to change or destroy the imported resource.',
        'Fixing drift by clicking the portal again instead of in code.',
        'Follow-up trap: "Does `terraform plan` change anything?" No changes to infrastructure, but by default it refreshes and reads real resources. Only `apply` (or refresh-only apply) writes state.',
      ],
      takeaway: 'for_each over count for named collections; import/moved/removed blocks to change ownership safely; detect drift on a schedule and fix it in code.',
    },
    {
      id: 'secrets-in-pipelines',
      title: 'Secrets Management in Pipelines and Apps: Key Vault, Secret Manager, SOPS — Never in the Repo',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Keep secrets in a vault (Azure Key Vault, GCP Secret Manager, AWS Secrets Manager), give pipelines and pods identities instead of keys, encrypt anything that must live in Git with SOPS or Sealed Secrets, scan for leaks, and rotate.',
      what: `A **secret** is anything that grants access: passwords, API keys, connection strings, certificates, tokens (e.g. the Planon API key, the MQTT broker password, a BMS integration token).

The rules:
1. **Never in the repo** — not in code, not in \`.env\` files committed by mistake, not in Dockerfiles, not in Terraform variables files, not in Helm values. Git history keeps them forever.
2. **Store them in a vault:** **Azure Key Vault**, **GCP Secret Manager**, **AWS Secrets Manager** (or HashiCorp Vault). Vaults give encryption, access control, audit logs and versioning.
3. **Use identities, not keys, to reach the vault:** pipelines use **OIDC** federation; pods use **workload identity** (AKS Workload Identity, GKE Workload Identity Federation, EKS Pod Identity/IRSA); VMs and Databricks use **managed identities** / service principals with federated credentials.
4. **Least privilege:** each app reads only its own secrets.
5. **Rotate** secrets regularly and immediately if leaked.

When a secret must live next to code (GitOps), store it **encrypted**:
- **SOPS** (Secrets OPerationS) — encrypts only the *values* in YAML/JSON files with a key from Azure Key Vault, GCP KMS, AWS KMS or age. The file is safe to commit; decryption needs access to the key.
- **Sealed Secrets** — encrypts a Kubernetes Secret with the cluster's public key; only the controller in that cluster can decrypt it.

#### Deeper version
- **In pipelines:** GitHub secrets/environments, Azure DevOps variable groups linked to Key Vault (or the \`AzureKeyVault@2\` task), GitLab masked + protected variables. Secrets are masked in logs, but a transformed secret (base64'd, split) is **not** masked — never print them.
- **In Kubernetes:** External Secrets Operator (syncs from the vault into K8s Secrets) or the **Secrets Store CSI Driver** (mounts vault secrets as files, optional sync).
- **In Databricks:** secret scopes (Key Vault-backed on Azure); \`dbutils.secrets.get(scope, key)\` — values are redacted in notebook output. Prefer Unity Catalog **service credentials / storage credentials** (managed identity) over keys for storage access.
- **In Terraform:** read with data sources at apply time or, better, let apps read the vault at runtime so secrets never enter state. Use \`ephemeral\` resources/values (Terraform 1.10+) where supported to keep values out of state.
- **Leak prevention:** **pre-commit hooks** (gitleaks, detect-secrets), **GitHub secret scanning + push protection**, scanning in CI.
- **Leak response:** revoke/rotate first (assume it is compromised), then check audit logs for use, then clean history (\`git filter-repo\`) — cleaning history alone is not enough because clones and forks exist.
- **Short-lived over long-lived:** OIDC tokens, managed identities and dynamic database credentials (Vault) mean there is nothing to leak for long.`,
      why: `Leaked credentials are a top cause of cloud breaches, and in a smart-building context a stolen token could expose occupancy data (personal data under GDPR) or even reach building control systems. Interviewers want to hear a layered answer: vault + identities + no secrets in Git + scanning + rotation.`,
      analogy: `Secrets in Git are like taping the office key under the doormat with a note "key here" — and the note is photocopied into every copy of the building plans forever. A vault is a staffed key desk: you show your badge (identity), they log who took which key, and they can change the locks any time (rotation).`,
      code: [
        {
          title: 'App reads a secret at runtime with its managed/workload identity (Python)',
          lang: 'python',
          code: `# pip install azure-identity azure-keyvault-secrets
from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient

# DefaultAzureCredential uses Workload Identity in AKS, managed identity on a VM,
# or your az login on a laptop - no key in code or env vars.
credential = DefaultAzureCredential()
vault = SecretClient(vault_url="https://kv-buildings-prod.vault.azure.net", credential=credential)

planon_api_key = vault.get_secret("planon-api-key").value
# never log it:  logger.info("key=%s", planon_api_key)  <- don't

# GCP equivalent:
# from google.cloud import secretmanager
# client = secretmanager.SecretManagerServiceClient()
# name = "projects/buildings-prod/secrets/planon-api-key/versions/latest"
# key = client.access_secret_version(name=name).payload.data.decode()`,
        },
        {
          title: 'External Secrets Operator: vault -> Kubernetes Secret',
          lang: 'yaml',
          code: `apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata: { name: ingest-secrets, namespace: ingestion }
spec:
  refreshInterval: 1h
  secretStoreRef:
    kind: ClusterSecretStore
    name: azure-keyvault-prod          # configured once, uses workload identity
  target:
    name: ingest-secrets               # the K8s Secret it creates/updates
  data:
    - secretKey: MQTT_PASSWORD
      remoteRef: { key: mqtt-ingest-password }`,
        },
        {
          title: 'SOPS-encrypted values in Git + leak scanning',
          lang: 'bash',
          code: `# .sops.yaml says: encrypt *.enc.yaml values with this Key Vault key
# creation_rules:
#   - path_regex: .*\\.enc\\.yaml$
#     azure_keyvault: https://kv-gitops.vault.azure.net/keys/sops/<version>

sops --encrypt --in-place secrets/prod.enc.yaml   # values become ENC[AES256_GCM,...]
git add secrets/prod.enc.yaml                     # safe: keys visible, values encrypted
sops --decrypt secrets/prod.enc.yaml              # only people/CI with key access

# Stop secrets before they are committed
gitleaks git --staged          # in a pre-commit hook (older versions: gitleaks protect --staged)`,
        },
      ],
      output: `The Python service authenticates to Key Vault with whatever identity it runs as (AKS Workload Identity in prod, your developer login locally) and fetches the Planon key at startup — nothing secret in the image, repo or manifest. The ExternalSecret makes the operator read \`mqtt-ingest-password\` from Key Vault every hour and write it into the Kubernetes Secret \`ingest-secrets\`, so rotation in the vault flows to the cluster automatically. SOPS keeps the YAML structure readable in Git while values are encrypted; gitleaks blocks a commit that contains something that looks like a key.`,
      questions: [
        {
          q: 'How do you manage secrets in a CI/CD pipeline?',
          a: 'Keep them in a vault or the CI platform\'s secret store scoped to environments, authenticate to the cloud with OIDC instead of stored keys, grant least privilege, never echo them, and prefer apps reading secrets at runtime with their own identity so the pipeline does not handle them at all.',
        },
        {
          q: 'A developer committed an API key to GitHub. What do you do?',
          a: 'Revoke and rotate the key immediately — assume it is compromised. Check audit logs for misuse. Remove it from the code and history (git filter-repo), and add prevention: push protection, pre-commit scanning, and moving the secret to a vault.',
        },
        {
          q: 'How do Kubernetes pods get secrets from Key Vault without storing credentials?',
          a: 'Workload identity: the pod\'s service account is federated with a managed identity / cloud service account that has read access to specific secrets. The External Secrets Operator or Secrets Store CSI Driver (or the app SDK) uses that identity.',
        },
        {
          q: 'What is SOPS?',
          a: 'A tool that encrypts the values (not keys) in YAML/JSON/env files using cloud KMS or age keys, so encrypted secrets can be committed for GitOps and decrypted only by people or controllers with key access.',
        },
      ],
      spoken: `"Secrets never go in the repo, the image or Terraform variables. They live in Key Vault or Secret Manager, and nothing authenticates with a long-lived key: pipelines use OIDC, pods use workload identity, Databricks uses managed identities and Key Vault-backed secret scopes. In Kubernetes I sync secrets with the External Secrets Operator so rotation flows through. If something must live in Git for GitOps, it's encrypted with SOPS or Sealed Secrets. I add push protection and gitleaks pre-commit hooks, and if a secret leaks, the first step is always rotate, then investigate, then clean history."`,
      mistakes: [
        'Deleting the leaked secret from the latest commit and calling it fixed. It is still in history and in every clone — rotate it.',
        'Passing secrets as Terraform variables — they end up in state in plain text.',
        'Printing secrets in CI for debugging; masking fails on transformed values.',
        'One shared "platform" service principal with access to every vault — a single leak exposes everything.',
        'Follow-up trap: "Env vars or mounted files for secrets in pods?" Files are slightly safer (not visible in `env` dumps or crash reports, can rotate without restart); env vars are simpler. Either way, the source should be a vault.',
      ],
      takeaway: 'Vault as the source of truth, identities instead of keys, encrypted-only in Git, scanning to prevent leaks, and rotate first when one happens.',
    },
    {
      id: 'deployment-strategies',
      title: 'Deployment Strategies: Rolling, Blue-Green, Canary and Feature Flags',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Rolling replaces pods gradually; blue-green runs a full new copy and switches traffic at once; canary sends a small % of traffic to the new version and grows it while metrics stay healthy; feature flags separate deploying code from releasing features.',
      what: `How do you put a new version live without breaking things?

- **Recreate** — stop the old version, start the new one. Simple, but there is downtime.
- **Rolling update** — replace instances a few at a time (Kubernetes Deployment default). No downtime, but for a while **both versions serve traffic**, and rollback is another rolling update.
- **Blue-green** — run the old version (**blue**) and a full copy of the new version (**green**) side by side. Test green, then **switch all traffic** at once (change the load balancer or Service selector). Rollback = switch back instantly. Costs double capacity during the switch.
- **Canary** — send a **small share** of traffic (say 5%) to the new version, watch error rates and latency, then increase (25% → 50% → 100%). If metrics get worse, send everything back to the old version. Named after canaries miners used to detect gas.
- **Feature flags** (feature toggles) — the new code is deployed but **switched off**; you turn the feature on at runtime for some users, sites or a percentage, without redeploying. Separates **deploy** (technical) from **release** (business).

#### Deeper version
- **Progressive delivery tools:** Argo Rollouts and Flagger automate canary/blue-green on Kubernetes, querying Prometheus metrics (analysis) and rolling back automatically. Service meshes (Istio, Linkerd) or Gateway API weighted routes split traffic precisely. Cloud equivalents: Azure Container Apps revisions with traffic weights, Cloud Run traffic splitting, App Service deployment slots (blue-green).
- **Database/schema changes** are the hard part: use **expand-and-contract** (add new column → deploy code that writes both → backfill → switch reads → remove old column later). Each step is backwards compatible, so both versions can run together.
- **Data pipelines and canaries:** for streaming jobs you cannot easily split "traffic". Options: run the new job in **shadow mode** (reads the same input, writes to a shadow table, compare outputs), or roll out **by site** (enable new aggregation for 2 pilot buildings, then a country, then all) — a canary by tenant.
- **Edge/IoT rollouts:** ring-based deployment to gateways — lab → pilot store → 5% of stores → all, with automatic halt on failed health reports. Never update every building's gateway at once.
- **Feature flag hygiene:** flags are technical debt; give each an owner and an expiry, and remove them after full rollout. Tools: LaunchDarkly, Unleash, Flagsmith, Azure App Configuration feature manager, OpenFeature standard.
- **Rollback vs roll forward:** rollback is fastest for code; with irreversible data migrations you may need to roll forward with a fix.`,
      why: `A bad release to the occupancy API could blank every meeting-room dashboard in every country at once. Canary and blue-green limit how many users see a bad version and how long. Feature flags let IKEA turn on, for example, a new energy-anomaly alert for one pilot building first — and switch it off instantly without a deploy.`,
      analogy: `Rolling is renovating a hotel one room at a time while it stays open. Blue-green is building a second identical hotel next door and moving all guests in one night — and moving them back if the heating fails. Canary is opening one floor of the new hotel to a few guests first and checking their reviews. Feature flags are rooms that are built but kept locked until management decides to open them.`,
      code: [
        {
          title: 'Blue-green on plain Kubernetes: switch the Service selector',
          lang: 'yaml',
          code: `# Two Deployments exist: occupancy-api-blue (v1.4) and occupancy-api-green (v1.5)
apiVersion: v1
kind: Service
metadata: { name: occupancy-api, namespace: buildings }
spec:
  selector:
    app: occupancy-api
    slot: green          # was "blue"; changing this flips 100% of traffic at once
  ports: [{ port: 80, targetPort: 8000 }]`,
        },
        {
          title: 'Canary with Argo Rollouts: 10% -> 50% -> 100% gated by Prometheus',
          lang: 'yaml',
          code: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: occupancy-api, namespace: buildings }
spec:
  replicas: 10
  selector: { matchLabels: { app: occupancy-api } }
  template:
    metadata: { labels: { app: occupancy-api } }
    spec:
      containers:
        - name: api
          image: acrbuildings.azurecr.io/occupancy-api:9b7e0d2
  strategy:
    canary:
      steps:
        - setWeight: 10
        - analysis: { templates: [{ templateName: error-rate }] }   # auto-abort if bad
        - setWeight: 50
        - pause: { duration: 10m }
        - setWeight: 100
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata: { name: error-rate, namespace: buildings }
spec:
  metrics:
    - name: http-5xx-ratio
      interval: 1m
      count: 5
      failureLimit: 1
      successCondition: result[0] < 0.01        # under 1% errors
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{app="occupancy-api",status=~"5.."}[2m]))
            /
            sum(rate(http_requests_total{app="occupancy-api"}[2m]))`,
        },
        {
          title: 'A tiny percentage feature flag by building (runs as-is)',
          lang: 'python',
          code: `import hashlib

FLAGS = {
    # flag name: (enabled, percentage of buildings, explicit pilot buildings)
    "energy_anomaly_alerts": (True, 10, {"SE-MALMO-01"}),
}

def is_enabled(flag, building_id):
    enabled, pct, pilots = FLAGS.get(flag, (False, 0, set()))
    if not enabled:
        return False
    if building_id in pilots:
        return True
    # stable hash: the same building always gets the same answer
    bucket = int(hashlib.sha256(f"{flag}:{building_id}".encode()).hexdigest(), 16) % 100
    return bucket < pct

buildings = ["SE-MALMO-01"] + [f"IN-BLR-{i:02d}" for i in range(1, 41)]
on = [b for b in buildings if is_enabled("energy_anomaly_alerts", b)]
print(len(buildings), "buildings,", len(on), "with the new alerts")
print("pilot on:", is_enabled("energy_anomaly_alerts", "SE-MALMO-01"))`,
        },
      ],
      output: `Blue-green: both Deployments run; editing the Service selector from \`blue\` to \`green\` moves all traffic in one step, and changing it back is an instant rollback.

Canary: Argo Rollouts sends ~10% of traffic to the new version (by pod ratio, or exactly with a mesh/Gateway), runs the analysis every minute for 5 minutes, and **aborts and rolls back automatically** if the 5xx ratio is 1% or more. Otherwise it goes to 50%, waits 10 minutes, then 100%.

The flag snippet prints \`41 buildings, 4 with the new alerts\` (the pilot plus the hashed buildings that fall in the 10% bucket — the exact count depends on the hash but is identical on every run) and \`pilot on: True\`. Each building's answer is stable, so a building does not flicker between old and new behaviour.`,
      questions: [
        {
          q: 'Compare rolling, blue-green and canary.',
          a: 'Rolling: gradual replacement, no extra capacity, both versions live briefly, slower rollback. Blue-green: full parallel copy, instant switch and rollback, double capacity. Canary: small % of real traffic first, metric-gated increase, limits blast radius best but needs traffic splitting and good metrics.',
        },
        {
          q: 'How do you handle database schema changes with zero downtime?',
          a: 'Expand and contract: make additive, backwards-compatible changes first (new nullable column/table), deploy code that handles both, backfill, switch reads, and only later remove the old structure. Never rename/drop in the same release that changes the code.',
        },
        {
          q: 'Feature flags vs canary releases?',
          a: 'A canary routes a share of traffic to a new deployment (infrastructure level). A feature flag switches behaviour inside one deployment for chosen users or sites (application level). They complement each other: deploy with a canary, release with flags.',
        },
        {
          q: 'How would you roll out a new version to 400 store edge gateways?',
          a: 'In rings: lab, one pilot store, a small percentage, then waves by country — each gated on health reports (device online, data flowing, error rate), with automatic halt and rollback, and the old version kept on the device for quick revert.',
        },
      ],
      spoken: `"Rolling updates are the Kubernetes default — gradual, no extra capacity, but both versions run briefly. Blue-green runs a full new copy and flips traffic at once, giving instant rollback at the cost of double capacity. Canary sends a small share of real traffic first and increases it only while metrics like error rate and latency stay healthy; I'd automate that with Argo Rollouts or Flagger and Prometheus analysis. Feature flags separate deploying from releasing — for example enabling new energy alerts for one pilot building. And for any of these, database changes must be expand-and-contract so old and new code can coexist."`,
      mistakes: [
        'Doing a canary without metrics to judge it — then it is just a slow rollout.',
        'Blue-green with a shared database and a breaking schema change — switching back does not help if the schema already changed.',
        'Leaving feature flags in the code forever — the number of code paths explodes.',
        'Follow-up trap: "What is a dark launch / shadow traffic?" The new version receives a copy of real requests (or data) but its responses are not used; you compare results safely. Great for new data pipelines.',
      ],
      takeaway: 'Limit the blast radius: canary or blue-green for deploys, feature flags for releases, expand-and-contract for schemas, rings for edge devices.',
    },
    {
      id: 'observability-prometheus-otel',
      title: 'Monitoring and Observability: Metrics, Logs, Traces, Prometheus, Grafana and OpenTelemetry',
      level: 'intermediate',
      priority: 'must',
      frequency: 'very common',
      summary: 'Metrics (numbers over time), logs (events with detail) and traces (one request across services) are the three pillars; Prometheus scrapes metrics and Grafana shows them; OpenTelemetry is the vendor-neutral standard for producing and shipping all three.',
      what: `**Monitoring** answers "is it working?" (known questions, dashboards, alerts). **Observability** means you can answer **new** questions about why it is not working, from the data your system emits.

The three pillars:
- **Metrics** — numbers over time, cheap to store: requests per second, error rate, latency, CPU, **messages ingested per minute per site**, Kafka **consumer lag**, **minutes since last reading** per building.
- **Logs** — timestamped event records with detail: "failed to parse BACnet payload from device AHU-03". Best as **structured JSON** logs with fields (site_id, device_id, trace_id), not free text.
- **Traces** — the path of **one request** through many services (gateway → ingestion API → Kafka → enrichment → database), with timing per step (**spans**). Shows where time is spent.

Tools:
- **Prometheus** — a time-series database that **scrapes** (pulls) metrics from \`/metrics\` HTTP endpoints every N seconds. Query language: **PromQL**.
- **Grafana** — dashboards (and alerting) on top of Prometheus, Loki (logs), Tempo (traces), Azure Monitor, Cloud Monitoring and more.
- **OpenTelemetry (OTel)** — the open, vendor-neutral standard: SDKs to instrument code + the **OpenTelemetry Collector** to receive, process and export telemetry to any backend (Prometheus, Grafana Cloud, Azure Monitor/Application Insights, Google Cloud Observability, Datadog).
- Cloud-native options: **Azure Monitor** (Log Analytics + Application Insights, KQL queries), **Google Cloud Monitoring/Logging**, **AWS CloudWatch**.

#### Deeper version
- **Metric types:** **counter** (only goes up: total requests), **gauge** (up and down: queue length, temperature), **histogram** (buckets of values: request durations → percentiles). Compute rates and percentiles in PromQL: \`rate(counter[5m])\`, \`histogram_quantile(0.95, sum by (le) (rate(x_bucket[5m])))\`.
- **Cardinality:** every unique label combination is a separate time series. Labels like \`device_id\` (100,000 sensors) or \`user_id\` explode Prometheus memory. Keep high-cardinality detail in logs/traces, not metric labels. Use \`site_id\` and \`metric_type\` instead.
- **RED** method for services: Rate, Errors, Duration. **USE** method for resources: Utilisation, Saturation, Errors. **Golden signals** (Google SRE): latency, traffic, errors, saturation.
- **Data-platform signals:** freshness (time since last data per site), volume (rows per hour vs normal), schema changes, null rate, pipeline duration, failed job runs, streaming lag. Databricks offers job run alerts, system tables (\`system.lakeflow\`, \`system.billing\`) and Lakehouse Monitoring for data quality.
- **Correlation:** put the \`trace_id\` in every log line so you can jump from a slow trace to its logs.
- **Prometheus in Kubernetes:** kube-prometheus-stack (Prometheus Operator, ServiceMonitor CRDs, Alertmanager, Grafana). Managed: Azure Monitor managed Prometheus + Azure Managed Grafana, Google Managed Service for Prometheus, Amazon Managed Prometheus.
- **Push vs pull:** Prometheus pulls; short batch jobs push to the Pushgateway or send via OTLP; edge sites behind NAT often push through an OTel Collector.`,
      why: `With thousands of sensors across hundreds of buildings, silent failure is the main risk: a gateway in one store stops sending and nobody notices for a week, so the energy report is wrong. Good observability catches that in minutes ("no data from site X for 15 min"), and traces/logs show whether it is the device, the network, the broker or the pipeline.`,
      analogy: `Metrics are the car dashboard (speed, fuel, temperature). Logs are the mechanic's notebook of everything that happened. Traces are a GPS track of one journey showing where you were stuck in traffic. OpenTelemetry is a universal plug standard, so any car can connect to any garage's diagnostic machine.`,
      code: [
        {
          title: 'Instrument a Python ingestion service with Prometheus metrics',
          lang: 'python',
          code: `# pip install prometheus-client
import random, time
from prometheus_client import Counter, Gauge, Histogram, start_http_server

READINGS = Counter("readings_ingested_total", "Sensor readings ingested", ["site_id", "metric"])
PARSE_ERRORS = Counter("reading_parse_errors_total", "Unparseable payloads", ["site_id"])
LAST_SEEN = Gauge("site_last_reading_timestamp_seconds", "Unix time of last reading", ["site_id"])
LATENCY = Histogram("ingest_batch_seconds", "Time to process one batch",
                    buckets=(0.05, 0.1, 0.25, 0.5, 1, 2, 5))

def process_batch(site_id, batch):
    with LATENCY.time():                      # observes duration into the histogram
        for msg in batch:
            if "value" not in msg:
                PARSE_ERRORS.labels(site_id).inc()
                continue
            READINGS.labels(site_id, msg["metric"]).inc()   # labels: site + metric, NOT device_id
        LAST_SEEN.labels(site_id).set_to_current_time()

if __name__ == "__main__":
    start_http_server(9100)                   # Prometheus scrapes http://pod:9100/metrics
    while True:
        process_batch("SE-MALMO-01", [{"metric": "kwh", "value": random.random()}])
        time.sleep(1)`,
        },
        {
          title: 'Useful PromQL for a building data platform',
          lang: 'text',
          code: `# Readings per second, per site (last 5 minutes)
sum by (site_id) (rate(readings_ingested_total[5m]))

# Sites that have sent NOTHING for 15 minutes (freshness alert)
time() - site_last_reading_timestamp_seconds > 900

# Parse error ratio
sum(rate(reading_parse_errors_total[5m])) / sum(rate(readings_ingested_total[5m]))

# p95 batch processing time
histogram_quantile(0.95, sum by (le) (rate(ingest_batch_seconds_bucket[5m])))

# API error rate (RED)
sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))`,
        },
        {
          title: 'OpenTelemetry Collector: receive OTLP, export metrics, traces and logs',
          lang: 'yaml',
          code: `receivers:
  otlp:
    protocols:
      grpc: { endpoint: 0.0.0.0:4317 }
      http: { endpoint: 0.0.0.0:4318 }
processors:
  memory_limiter: { check_interval: 1s, limit_percentage: 80 }
  batch: {}
  resource:
    attributes:
      - { key: deployment.environment, value: prod, action: upsert }
exporters:
  prometheus: { endpoint: 0.0.0.0:8889 }          # scraped by Prometheus
  otlp/tempo: { endpoint: tempo.monitoring:4317, tls: { insecure: true } }
  debug: {}
service:
  pipelines:
    metrics: { receivers: [otlp], processors: [memory_limiter, batch, resource], exporters: [prometheus] }
    traces:  { receivers: [otlp], processors: [memory_limiter, batch, resource], exporters: [otlp/tempo] }
    logs:    { receivers: [otlp], processors: [memory_limiter, batch], exporters: [debug] }`,
        },
      ],
      output: `The Python service exposes \`/metrics\` on port 9100. Prometheus scrapes it and stores series like \`readings_ingested_total{site_id="SE-MALMO-01",metric="kwh"}\`. The PromQL queries turn the counters into per-second rates, find sites silent for more than 15 minutes (the most important IoT alert), compute the parse error ratio and the 95th-percentile batch time. The OTel Collector accepts telemetry from apps over OTLP, adds an environment attribute, batches it and sends metrics to Prometheus and traces to Tempo — swapping the backend later only changes the exporter, not the app code.`,
      questions: [
        {
          q: 'Monitoring vs observability?',
          a: 'Monitoring checks known failure modes with dashboards and alerts. Observability is the ability to ask new questions and debug unknown problems from rich telemetry — metrics, structured logs and traces with shared context.',
        },
        {
          q: 'What are metrics, logs and traces each good for?',
          a: 'Metrics: cheap trends and alerting (rates, errors, latency, lag). Logs: detailed events for a specific failure. Traces: following one request across services to find where time or errors come from.',
        },
        {
          q: 'What is OpenTelemetry and why use it?',
          a: 'A CNCF standard with SDKs and a Collector for generating and exporting metrics, logs and traces in a vendor-neutral format (OTLP). You instrument once and can send to Prometheus, Azure Monitor, Google Cloud or a vendor without rewriting code.',
        },
        {
          q: 'What is high cardinality and why does it matter in Prometheus?',
          a: 'Each unique label combination is a separate series. Labels with many values (device_id, user_id, request_id) create millions of series, blowing up memory and cost. Keep those in logs/traces; aggregate metrics by site or type.',
        },
        {
          q: 'What would you monitor for a sensor ingestion pipeline?',
          a: 'Freshness per site (time since last reading), volume vs normal, parse/validation error rate, end-to-end latency, broker/Kafka consumer lag, job failures and duration, plus infrastructure saturation — and alert on symptoms like "no data from site X".',
        },
      ],
      spoken: `"I think in three signals: metrics for cheap trends and alerts, structured logs for detail, and traces to follow one request across services — linked by a trace ID in every log line. Prometheus scrapes metrics and Grafana visualises them; OpenTelemetry is how I instrument, so the Collector can export to Prometheus, Azure Monitor or Google Cloud without code changes. For a sensor platform the key metrics are freshness per site, volume against normal, parse errors and consumer lag. And I watch cardinality: site_id is a fine label, device_id is not."`,
      mistakes: [
        'Using device_id or request_id as a Prometheus label — cardinality explosion.',
        'Unstructured logs ("Error!!!") without site/device/trace IDs — impossible to search across thousands of devices.',
        'Only monitoring infrastructure (CPU, memory) and not data: a pipeline can be "green" while silently ingesting zero rows.',
        'Follow-up trap: "Average latency looks fine but users complain?" Averages hide tails. Look at p95/p99 from histograms.',
      ],
      takeaway: 'Metrics to alert, logs to explain, traces to locate; instrument with OpenTelemetry, watch data freshness, and keep labels low-cardinality.',
    },
    {
      id: 'slos-alerting-oncall',
      title: 'SLIs, SLOs, Error Budgets, Alerting and On-Call Runbooks',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'An SLI measures what users feel (e.g. % of readings available within 5 minutes), an SLO is the target (99.5% over 30 days), the error budget is the allowed failure (0.5%); alert on budget burn rate, and give every alert a runbook.',
      what: `These come from Google's **Site Reliability Engineering (SRE)** practice.

- **SLI — Service Level Indicator:** a number that measures what **users actually experience**, as "good events / all events". Examples: "% of API requests that succeed in under 300 ms", "% of sensor readings that land in the lakehouse within 5 minutes", "% of buildings with fresh data".
- **SLO — Service Level Objective:** the **target** for an SLI over a window: "99.5% of readings within 5 minutes, over 30 days".
- **SLA — Service Level Agreement:** a **contract** with a customer, with penalties. Usually looser than the internal SLO.
- **Error budget:** 100% − SLO. A 99.5% SLO allows 0.5% bad events (≈ 3.6 hours of full outage in 30 days). If budget remains, ship features faster; if it is burned, slow down and fix reliability.

**Alerting:**
- Alert on **symptoms users feel** (SLO burning, no data from a site), not every cause (CPU 80%).
- Every **paging** alert must be **actionable**, urgent and have a **runbook** — a written step-by-step guide: what it means, how to check, how to fix, who to escalate to.
- **On-call:** a rotation of engineers who respond to pages, with escalation policies (PagerDuty, Opsgenie, Grafana OnCall, Azure Monitor action groups).

#### Deeper version
- **Burn rate** = how fast you use the budget relative to plan. Burn rate 1 = budget lasts exactly the window. A **multi-window, multi-burn-rate** alert (e.g. page if burn rate > 14.4 over both 1 h and 5 min — that spends 2% of a 30-day budget in an hour; ticket if > 1 over 3 days) catches fast outages quickly and slow leaks without noise.
- **Choosing SLOs:** start from user needs and current performance; 100% is the wrong target (it costs infinitely and blocks change). Dashboards refresh every 15 minutes? Then "data within 5 minutes" is enough.
- **Alert fatigue:** too many noisy alerts → people ignore them → real incidents are missed. Review alerts after every on-call week; delete or downgrade ones that were not actionable.
- **Incident process:** detect → triage → mitigate (rollback first, debug later) → communicate (status page/channel) → resolve → **blameless postmortem** with action items.
- **Severity levels** (SEV1–SEV4) decide who is paged and how fast.
- **For data platforms:** freshness, completeness and correctness SLOs per data product ("energy_daily table is updated by 06:00 local time for 99% of days").`,
      why: `Without SLOs, "reliability" is opinion: product wants features, ops wants stability. An error budget turns it into a number both sides accept. Good alerting with runbooks means the person woken at 3 a.m. — maybe you — can fix "no data from 12 stores in Sweden" quickly instead of guessing.`,
      analogy: `An error budget is like a monthly mobile data plan. The SLO is "99.5% good", so you have 0.5% to "spend" on failures — risky releases, maintenance, incidents. If you burn through it in the first week, you stop streaming video (risky releases) until next month. The burn-rate alert is your phone warning "at this speed you will run out in 2 days".`,
      code: [
        {
          title: 'Error budget and burn rate calculator (runs as-is)',
          lang: 'python',
          code: `def error_budget(slo, window_days=30):
    """Allowed bad fraction and equivalent full-outage minutes."""
    bad_fraction = 1 - slo
    return bad_fraction, bad_fraction * window_days * 24 * 60

def burn_rate(bad_events, total_events, slo):
    """How fast budget is being spent: 1.0 = exactly on plan."""
    observed_bad = bad_events / total_events
    return observed_bad / (1 - slo)

slo = 0.995  # 99.5% of readings land within 5 minutes
frac, minutes = error_budget(slo)
print(f"Budget: {frac:.3%} bad allowed = {minutes:.0f} min of full outage per 30 days")

# Last hour: 1.2M readings, 84k late (a broker problem in one region)
br = burn_rate(84_000, 1_200_000, slo)
print(f"Burn rate last hour: {br:.1f}x")
print("PAGE" if br > 14.4 else "ticket" if br > 1 else "ok")`,
        },
        {
          title: 'Prometheus alert rules: fast-burn page and a freshness alert with a runbook',
          lang: 'yaml',
          code: `groups:
  - name: ingestion-slo
    rules:
      - alert: IngestionSLOFastBurn
        expr: |
          (
            sum(rate(readings_late_total[1h])) / sum(rate(readings_ingested_total[1h]))
          ) > (14.4 * 0.005)
          and
          (
            sum(rate(readings_late_total[5m])) / sum(rate(readings_ingested_total[5m]))
          ) > (14.4 * 0.005)
        labels: { severity: page }
        annotations:
          summary: "Ingestion SLO burning fast: 2% of the monthly budget per hour"
          runbook_url: https://wiki.example.com/runbooks/ingestion-slo-burn

      - alert: SiteNoData
        expr: time() - site_last_reading_timestamp_seconds > 900
        for: 5m
        labels: { severity: ticket }
        annotations:
          summary: "No readings from {{ $labels.site_id }} for 15+ minutes"
          runbook_url: https://wiki.example.com/runbooks/site-no-data`,
        },
        {
          title: 'Runbook skeleton for SiteNoData',
          lang: 'text',
          code: `RUNBOOK: SiteNoData
Meaning:   A site has sent no sensor readings for 15+ minutes. Dashboards for it go stale.
Impact:    Energy/occupancy KPIs for that site are incomplete. Not customer-facing in real time.
Check:
  1. Is it one site or many? (Grafana "Ingestion by site" panel). Many -> broker/pipeline issue, see ingestion-slo runbook.
  2. Gateway heartbeat for the site (edge dashboard). No heartbeat -> network/power at the store.
  3. Broker: is the site's MQTT client connected? (mqtt_clients_connected{site_id=...})
  4. Ingestion logs filtered by site_id for parse errors (firmware change?).
Fix:
  - Gateway offline: open a ticket with the store's local IT; data is buffered on the gateway for 72h.
  - Parse errors: roll back the parser release or add the new payload format.
Escalate:  Platform on-call -> Edge team (Teams channel #edge-gateways) after 30 min.`,
        },
      ],
      output: `The calculator prints \`Budget: 0.500% bad allowed = 216 min of full outage per 30 days\`, then \`Burn rate last hour: 14.0x\` (7% late ÷ 0.5% allowed) and \`ticket\` — just under the 14.4× paging threshold, so it opens a ticket rather than waking someone; a slightly worse hour would page.

The fast-burn rule pages only if **both** the 1-hour and 5-minute windows burn faster than 14.4× (so a short blip does not page, and recovery stops the alert quickly). \`SiteNoData\` waits 5 minutes (\`for: 5m\`) before firing to avoid flapping and links straight to the runbook, which tells the on-call engineer what to check in order and when to escalate.`,
      questions: [
        {
          q: 'SLI vs SLO vs SLA?',
          a: 'SLI is the measurement (good/total events, e.g. % requests under 300 ms). SLO is the internal target for it over a window (99.9% over 30 days). SLA is the external contract with penalties, usually looser than the SLO.',
        },
        {
          q: 'What is an error budget and how is it used?',
          a: '1 − SLO: the amount of unreliability you can afford. While budget remains, teams ship freely; when it is exhausted, they prioritise reliability work and slow risky releases. It aligns product and operations.',
        },
        {
          q: 'How do you avoid alert fatigue?',
          a: 'Page only on urgent, actionable, user-facing symptoms (SLO burn, no data); route the rest to tickets; use multi-window burn-rate alerts; require a runbook per alert; review and prune alerts regularly.',
        },
        {
          q: 'What SLOs would you define for a building data platform?',
          a: 'Freshness: 99.5% of readings queryable within 5 minutes. Completeness: 99% of expected readings per site per day. API: 99.9% of occupancy API requests succeed under 300 ms. Batch: daily energy KPI table ready by 06:00 local on 99% of days.',
        },
      ],
      spoken: `"An SLI measures what users feel as good events over total events — say, the percentage of sensor readings queryable within five minutes. The SLO is the target, like 99.5% over 30 days, and the error budget is the remaining 0.5% — about 3.6 hours of full outage. If we're burning it, we slow down releases and fix reliability. I alert on symptoms with multi-window burn-rate rules, page only for urgent actionable things, and every alert links to a runbook with what it means, what to check, how to fix and who to escalate to. Incidents end with a blameless postmortem."`,
      mistakes: [
        'Setting 100% (or 99.999%) as the SLO. It is unachievable and freezes all change.',
        'Paging on causes like "CPU > 80%" that need no action — people learn to ignore pages.',
        'Alerts without runbooks or owners.',
        'Measuring availability only from inside the cluster — the load balancer or DNS may be broken. Use probes from outside (synthetic checks) too.',
        'Follow-up trap: "What if the error budget is exhausted but the business needs a feature?" It is a negotiation: the budget policy (agreed in advance) usually allows exceptions with leadership sign-off, plus extra safety like a canary.',
      ],
      takeaway: 'Measure what users feel (SLI), set a realistic target (SLO), spend the error budget consciously, and page only with a runbook attached.',
    },
    {
      id: 'testing-strategy',
      title: 'Automated Testing Strategy for Services, Data Pipelines and Infrastructure',
      level: 'intermediate',
      priority: 'must',
      frequency: 'common',
      summary: 'Many fast unit tests, fewer integration tests with real dependencies in containers, a few end-to-end tests; plus contract tests between services, data-quality tests for pipelines, and static checks and plan tests for infrastructure — all wired into CI.',
      what: `The **test pyramid**:
- **Unit tests** (many, fast, milliseconds) — test one function: "parse this BACnet JSON payload into a reading", "convert Wh to kWh", "classify a room as occupied". No network, no database. In Python: **pytest**.
- **Integration tests** (fewer, seconds) — test your code with a **real dependency**: the API with a real PostgreSQL in Docker, the ingestion service with a real MQTT broker. **Testcontainers** starts throwaway containers from the test.
- **End-to-end (E2E) tests** (few, slow) — the whole flow in a test environment: publish a fake sensor message → see it on the dashboard API.

Other kinds you should name:
- **Contract tests** — services agree on API/message schemas; the consumer's expectations are tested against the provider (Pact, or schema registry compatibility checks for Kafka/Avro).
- **Smoke tests** — a few quick checks right after a deploy ("health endpoint OK, one known query works").
- **Data tests / data quality** — checks on the data itself: not null, unique keys, value ranges (temperature between −40 and 80 °C), freshness, row counts (Great Expectations, dbt tests, Databricks Lakeflow pipeline **expectations**).
- **Infrastructure tests** — \`terraform validate\`, tflint, checkov, \`terraform test\`, and reviewing the plan.
- **Load / performance tests** — k6, Locust: can ingestion handle Monday 9 a.m. × 400 stores?

#### Deeper version
- **In CI:** unit tests and linters on every PR (must be fast: < 10 min total), integration tests on PR or on merge, E2E and load tests nightly or before prod promotion, smoke tests after each deploy (and automatic rollback if they fail).
- **Mocks vs fakes vs real:** mock external SaaS (Planon API) at the HTTP boundary (responses library, VCR recordings); use real containers for things you own (Postgres, Kafka). Over-mocking tests the mocks, not the code.
- **Determinism:** freeze time (freezegun), fixed random seeds, no dependency on test order. Flaky tests destroy trust — quarantine and fix them.
- **Coverage** is a hint, not a goal. Focus on edge cases: late and out-of-order readings, duplicates, time zones and DST changes, unit mismatches, nulls, sensor resets (counter goes back to 0).
- **Testing PySpark** — covered in the CI/CD-for-data topic: local SparkSession fixture, small DataFrames, \`assertDataFrameEqual\`.
- **Shift left on security too:** SAST and dependency scans run with the tests.
- **Test data and GDPR:** never copy raw production occupancy data containing personal data into dev; use synthetic or anonymised data.`,
      why: `The JD explicitly lists automated testing. In a building data platform, bugs are often silent: a unit conversion error makes every energy KPI 1000× wrong without any crash. Tests at every layer — code, contracts, data and infrastructure — are what let you deploy daily without fear.`,
      analogy: `Testing a new IKEA kitchen: unit tests check each hinge and drawer runner in the factory; integration tests check the drawer fits the cabinet; end-to-end is a person cooking a full meal in the assembled kitchen. Data tests are the food inspector checking the ingredients, not just the kitchen.`,
      code: [
        {
          title: 'Unit tests with pytest for a reading parser (runs with pytest; self-check runs with plain python)',
          lang: 'python',
          code: `# test_parser.py
from datetime import datetime, timezone

def parse_reading(msg):
    """Turn a gateway payload into a clean reading dict. Raises ValueError if invalid."""
    if msg.get("unit") == "Wh":
        value, unit = msg["value"] / 1000, "kWh"         # normalise to kWh
    elif msg.get("unit") == "kWh":
        value, unit = float(msg["value"]), "kWh"
    else:
        raise ValueError(f"unknown unit {msg.get('unit')!r}")
    if value < 0:
        raise ValueError("negative energy reading")
    ts = datetime.fromtimestamp(msg["ts"], tz=timezone.utc)  # always UTC
    return {"device_id": msg["device"], "metric": "energy", "value": value, "unit": unit, "ts": ts}

def test_converts_wh_to_kwh():
    r = parse_reading({"device": "EM-01", "unit": "Wh", "value": 2500, "ts": 1735689600})
    assert r["value"] == 2.5 and r["unit"] == "kWh"

def test_timestamp_is_utc():
    r = parse_reading({"device": "EM-01", "unit": "kWh", "value": 1, "ts": 1735689600})
    assert r["ts"].isoformat() == "2025-01-01T00:00:00+00:00"

def test_rejects_unknown_unit():
    try:
        parse_reading({"device": "EM-01", "unit": "BTU", "value": 1, "ts": 0})
    except ValueError as e:
        assert "unknown unit" in str(e)
    else:
        raise AssertionError("expected ValueError")

if __name__ == "__main__":           # lets you run it without pytest too
    for t in (test_converts_wh_to_kwh, test_timestamp_is_utc, test_rejects_unknown_unit):
        t(); print("PASS", t.__name__)`,
        },
        {
          title: 'Integration test with a real Postgres via Testcontainers',
          lang: 'python',
          code: `# pip install pytest testcontainers[postgres] psycopg[binary]
import psycopg
import pytest
from testcontainers.postgres import PostgresContainer

@pytest.fixture(scope="session")
def pg_url():
    with PostgresContainer("postgres:16-alpine", driver=None) as pg:   # real DB in Docker
        yield pg.get_connection_url()

def test_upsert_is_idempotent(pg_url):
    with psycopg.connect(pg_url) as conn:
        conn.execute("""CREATE TABLE readings (device_id text, metric text, ts timestamptz,
                        value double precision, PRIMARY KEY (device_id, metric, ts))""")
        upsert = """INSERT INTO readings VALUES (%s, %s, %s, %s)
                    ON CONFLICT (device_id, metric, ts) DO UPDATE SET value = EXCLUDED.value"""
        row = ("EM-01", "energy", "2025-01-01T00:00:00Z", 2.5)
        conn.execute(upsert, row)
        conn.execute(upsert, row)            # duplicate delivery from MQTT (QoS 1)
        count = conn.execute("SELECT count(*) FROM readings").fetchone()[0]
    assert count == 1`,
        },
      ],
      output: `Running \`python3 test_parser.py\` prints three PASS lines; with pytest it reports \`3 passed\`. The tests pin down the important rules: Wh becomes kWh, timestamps are UTC, unknown units are rejected loudly instead of silently stored.

The integration test starts a real PostgreSQL 16 container, creates the table, and sends the same reading twice — like an MQTT QoS 1 redelivery. The \`ON CONFLICT\` upsert keeps exactly one row, proving the write path is idempotent. The container is removed when the session ends.`,
      questions: [
        {
          q: 'Describe your testing strategy for a microservice.',
          a: 'Many fast unit tests for logic, integration tests with real dependencies via Testcontainers, contract tests for APIs/events with other teams, a small number of E2E tests in a test environment, and post-deploy smoke tests with automatic rollback — all in CI with the fast ones on every PR.',
        },
        {
          q: 'How do you test a data pipeline?',
          a: 'Unit-test transformations with small hand-written input and expected output, integration-test the job end-to-end on a sample dataset in a dev workspace, and add data-quality checks (nulls, ranges, uniqueness, freshness, volume) that run in production on every load.',
        },
        {
          q: 'How do you deal with flaky tests?',
          a: 'Treat them as bugs: find the non-determinism (time, ordering, shared state, real network), fix or quarantine quickly with an owner, because a flaky suite teaches people to ignore red builds.',
        },
        {
          q: 'How do you test infrastructure code?',
          a: 'fmt/validate, tflint and checkov/trivy config scans on every PR, plan review (and policy checks on the plan), `terraform test` for modules, and deploying modules to an ephemeral sandbox in nightly runs.',
        },
      ],
      spoken: `"I follow the test pyramid: lots of fast pytest unit tests for parsing and transformation logic, integration tests against real dependencies in containers with Testcontainers — like checking an upsert is idempotent under duplicate MQTT deliveries — and only a few end-to-end tests. Between teams I use contract or schema-compatibility tests. For pipelines I add data-quality checks on every load: nulls, ranges, duplicates, freshness. For Terraform, validate, tflint, checkov and a reviewed plan. Fast tests gate every PR, slower suites run on merge or nightly, and smoke tests after deploy can trigger rollback."`,
      mistakes: [
        'Only E2E tests: slow, flaky, and they do not tell you what broke.',
        'Mocking the database you own — the SQL is never actually tested. Use a real one in a container.',
        'No tests for time zones, DST, duplicates and late data — exactly where IoT data bugs live.',
        'Using real production personal data (occupancy by badge) in test environments — a GDPR problem.',
        'Follow-up trap: "What coverage % do you aim for?" A number like 80% is a rough guide, but I care more that critical logic and edge cases are tested and that tests fail when behaviour breaks.',
      ],
      takeaway: 'Many unit tests, real-dependency integration tests, few E2E, plus contract, data-quality and infrastructure checks — all automated in CI.',
    },
    {
      id: 'cicd-for-data-databricks',
      title: 'CI/CD for Data Code: Testing PySpark, Databricks Asset Bundles, dev → test → prod, Schema Migrations',
      level: 'advanced',
      priority: 'must',
      frequency: 'very common',
      summary: 'Treat pipelines like software: package PySpark logic as a tested Python wheel, define Databricks jobs as code in an Asset Bundle (databricks.yml), deploy the same bundle to dev/test/prod targets from CI with a service principal, and version schema changes as migrations.',
      what: `Data teams used to edit notebooks directly in production. For a serious platform, **data code gets the same CI/CD as an API**:

1. **Code in Git** — transformation logic in normal Python modules (\`src/building_energy/transforms.py\`), not only in notebooks.
2. **Unit tests** — run PySpark locally in CI with a tiny \`SparkSession\` (\`local[1]\`) and small hand-made DataFrames. Spark 3.5 has \`pyspark.testing.assertDataFrameEqual\`.
3. **Package** — build a Python **wheel** (\`.whl\`) as the artifact.
4. **Define jobs as code** — **Databricks Asset Bundles (DABs)**: a \`databricks.yml\` file that describes jobs, pipelines, schedules, clusters and permissions, plus **targets** (dev, test, prod) with different workspaces and variables. The Databricks CLI (\`databricks bundle validate / deploy / run\`) deploys it.
5. **Promote** — CI deploys to **dev** on every merge, runs an integration job on sample data in **test**, then after approval deploys the same commit to **prod**.
6. **Schema changes** — versioned migration scripts (e.g. \`V012__add_co2_to_readings.sql\`) applied by the pipeline, never hand-run SQL in prod.

#### Deeper version
- **Bundle modes:** \`mode: development\` prefixes resources with your user name and pauses schedules, so each developer gets an isolated copy; \`mode: production\` enforces checks (e.g. run as a service principal, no personal paths).
- **Identity:** prod jobs \`run_as\` a **service principal**; CI authenticates with OIDC (GitHub/Azure DevOps workload identity federation to Entra ID, or Databricks' own OIDC federation) — no personal access tokens.
- **Environment isolation:** separate workspaces (or at least separate **Unity Catalog** catalogs: \`buildings_dev\`, \`buildings_test\`, \`buildings_prod\`) passed in as a bundle variable. Code never hard-codes a catalog name.
- **Integration tests:** run the deployed job in test against a fixed sample dataset and assert on output tables (row counts, key uniqueness, known KPI values).
- **Data migrations on Delta:** additive changes (\`ALTER TABLE ... ADD COLUMNS\`) are safe; renames/drops need **column mapping** enabled; type changes and backfills are jobs of their own. Use expand-and-contract so old and new job versions can coexist. Delta **time travel** (\`RESTORE TABLE ... TO VERSION AS OF\`) is a safety net. For Postgres/SQL Server serving databases use Flyway, Liquibase or Alembic.
- **Declarative pipelines:** Databricks renamed **Delta Live Tables (DLT)** to **Lakeflow Declarative Pipelines** in 2025 (and Workflows to **Lakeflow Jobs**); bundles deploy those too, and their **expectations** are built-in data-quality tests.
- **Databricks Connect** lets local code/tests run against a remote cluster when local Spark is not enough.
- **Version honesty:** Databricks renames products often; check current docs for exact bundle field names (for example serverless job environments) before an interview demo.`,
      why: `The JD says "CI/CD" and "Databricks hands-on is a must" in the same breath. Notebook edits in prod cause untested KPI changes, no rollback and no audit trail — exactly what breaks trust in energy and ESG numbers. Bundles + tests + promotion give versioned, reviewed, reproducible data pipelines across dev, test and prod workspaces.`,
      analogy: `It is like a commercial kitchen's recipe system. The recipe (PySpark code) is tested in the test kitchen with small portions (unit tests), written down in the official recipe book (Git + bundle), cooked once in a rehearsal (test workspace), and only then added to the restaurant menu (prod). Nobody improvises new recipes at the customer's table.`,
      code: [
        {
          title: 'Unit-testing a PySpark transformation with pytest (Spark 3.5)',
          lang: 'python',
          code: `# src/building_energy/transforms.py
from pyspark.sql import DataFrame, functions as F

def hourly_energy(readings: DataFrame) -> DataFrame:
    """kWh per site/building/hour from raw readings(site_id, building_id, device_id, metric, value, ts)."""
    return (readings
            .filter((F.col("metric") == "energy_kwh") & (F.col("value") >= 0))
            .dropDuplicates(["device_id", "metric", "ts"])          # QoS 1 redeliveries
            .groupBy("site_id", "building_id", F.date_trunc("hour", "ts").alias("hour"))
            .agg(F.round(F.sum("value"), 3).alias("kwh")))

# tests/test_transforms.py
from datetime import datetime
import pytest
from pyspark.sql import SparkSession
from pyspark.testing import assertDataFrameEqual
from building_energy.transforms import hourly_energy

@pytest.fixture(scope="session")
def spark():
    return (SparkSession.builder.master("local[1]").appName("unit-tests")
            .config("spark.sql.shuffle.partitions", "1")
            .config("spark.sql.session.timeZone", "UTC")
            .getOrCreate())

def test_hourly_energy_dedups_and_drops_negatives(spark):
    cols = ["site_id", "building_id", "device_id", "metric", "value", "ts"]
    raw = spark.createDataFrame([
        ("SE01", "B1", "EM-1", "energy_kwh", 1.5, datetime(2025, 1, 1, 10, 5)),
        ("SE01", "B1", "EM-1", "energy_kwh", 1.5, datetime(2025, 1, 1, 10, 5)),   # duplicate
        ("SE01", "B1", "EM-2", "energy_kwh", 2.0, datetime(2025, 1, 1, 10, 40)),
        ("SE01", "B1", "EM-2", "energy_kwh", -9.0, datetime(2025, 1, 1, 10, 41)), # bad reading
        ("SE01", "B1", "T-1", "temp_c", 21.0, datetime(2025, 1, 1, 10, 7)),       # other metric
    ], cols)

    expected = spark.createDataFrame(
        [("SE01", "B1", datetime(2025, 1, 1, 10, 0), 3.5)],
        ["site_id", "building_id", "hour", "kwh"])

    assertDataFrameEqual(hourly_energy(raw), expected)   # ignores row order by default`,
        },
        {
          title: 'databricks.yml — one bundle, three targets',
          lang: 'yaml',
          code: `bundle:
  name: building-energy

variables:
  catalog:
    description: Unity Catalog catalog for this environment
    default: buildings_dev

artifacts:
  wheel:
    type: whl
    build: python -m build --wheel      # produces dist/*.whl
    path: .

resources:
  jobs:
    energy_hourly:
      name: energy-hourly-\${bundle.target}
      schedule:
        quartz_cron_expression: "0 5 * * * ?"   # every hour at :05
        timezone_id: UTC
      job_clusters:
        - job_cluster_key: main
          new_cluster:
            spark_version: 15.4.x-scala2.12       # LTS runtime with Spark 3.5
            node_type_id: Standard_D4ds_v5
            num_workers: 2
            data_security_mode: SINGLE_USER     # Unity Catalog access mode
      tasks:
        - task_key: hourly_energy
          job_cluster_key: main
          python_wheel_task:
            package_name: building_energy
            entry_point: hourly
            parameters: ["--catalog", "\${var.catalog}"]
          libraries:
            - whl: ./dist/*.whl

targets:
  dev:
    mode: development          # prefixes names with your user, pauses schedules
    default: true
    workspace: { host: https://adb-1111111111111111.11.azuredatabricks.net }
  test:
    workspace: { host: https://adb-2222222222222222.12.azuredatabricks.net }
    variables: { catalog: buildings_test }
  prod:
    mode: production
    workspace: { host: https://adb-3333333333333333.13.azuredatabricks.net }
    variables: { catalog: buildings_prod }
    run_as:
      service_principal_name: 9f0e1d2c-0000-0000-0000-abcdefabcdef   # SP application id`,
        },
        {
          title: 'GitHub Actions: test → deploy test → (approval) → deploy prod',
          lang: 'yaml',
          code: `name: building-energy
on:
  push: { branches: [main] }
  pull_request:
permissions: { id-token: write, contents: read }

jobs:
  unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.11', cache: pip }   # match the Databricks runtime's Python
      - uses: actions/setup-java@v4                    # local Spark needs a JVM
        with: { distribution: temurin, java-version: '17' }
      - run: pip install -e ".[test]" && pytest -q

  deploy-test:
    if: github.ref == 'refs/heads/main'
    needs: unit
    runs-on: ubuntu-latest
    environment: test
    steps:
      - uses: actions/checkout@v4
      - uses: databricks/setup-cli@main
      - uses: azure/login@v2                           # OIDC, no tokens stored
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          allow-no-subscriptions: true
      - run: |
          databricks bundle validate -t test
          databricks bundle deploy -t test
          databricks bundle run -t test energy_hourly      # integration run on sample data
        env: { DATABRICKS_AUTH_TYPE: azure-cli }

  deploy-prod:
    needs: deploy-test
    runs-on: ubuntu-latest
    environment: production                            # required reviewers
    steps:
      - uses: actions/checkout@v4
      - uses: databricks/setup-cli@main
      - uses: azure/login@v2
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          allow-no-subscriptions: true
      - run: databricks bundle deploy -t prod
        env: { DATABRICKS_AUTH_TYPE: azure-cli }`,
        },
        {
          title: 'A versioned, idempotent Delta schema migration',
          lang: 'sql',
          code: `-- migrations/V012__add_co2_ppm_to_readings_silver.sql
-- Expand step: additive and safe for the running job version.
ALTER TABLE \${catalog}.silver.readings ADD COLUMNS (co2_ppm DOUBLE COMMENT 'CO2 in ppm, null before 2025-06');

-- Record that this migration ran (the migration runner skips already-applied versions)
INSERT INTO \${catalog}.ops.schema_migrations VALUES ('V012', current_timestamp());`,
        },
      ],
      output: `The unit test builds five raw rows: a duplicate, a negative value and a temperature reading. \`hourly_energy\` drops the duplicate (dedup on device/metric/ts), the negative value and the non-energy metric, and sums 1.5 + 2.0 = 3.5 kWh for hour 10:00 — matching \`expected\`. The test runs on a laptop or CI runner with Java, no cluster needed.

\`databricks bundle deploy -t test\` builds the wheel, uploads it, and creates/updates the job \`energy-hourly-test\` in the test workspace using catalog \`buildings_test\`; \`bundle run\` executes it as an integration test. After a reviewer approves the \`production\` environment, the same commit is deployed to prod, running as the service principal with catalog \`buildings_prod\`. In dev mode, each developer's copy is prefixed with their name and its schedule is paused. The migration file is plain, ordered and recorded, so every environment gets the same schema changes in the same order (the \`\${catalog}\` placeholder is filled in by the migration runner).`,
      questions: [
        {
          q: 'How do you do CI/CD for Databricks?',
          a: 'Keep logic in Python modules in Git, unit-test with local PySpark in CI, package a wheel, define jobs/pipelines in a Databricks Asset Bundle with dev/test/prod targets, deploy with the Databricks CLI from the pipeline using a service principal via OIDC, run an integration job in test, and gate prod with an approval.',
        },
        {
          q: 'How do you unit-test PySpark code?',
          a: 'Write transformations as pure functions DataFrame → DataFrame, create a local SparkSession fixture (local[1], few shuffle partitions, UTC timezone), build tiny input DataFrames with edge cases, and compare with `assertDataFrameEqual` (Spark 3.5+) or chispa.',
        },
        {
          q: 'How do you promote from dev to prod safely?',
          a: 'Same Git commit and artifact for every environment, environment differences only as bundle variables (catalog, workspace, schedules), separate workspaces or catalogs, automated tests in test, approval gate, prod runs as a service principal, and no manual edits in prod workspaces.',
        },
        {
          q: 'How do you handle schema changes in Delta tables?',
          a: 'As versioned migrations run by the pipeline: additive changes first (ADD COLUMNS), backfill as a separate job, switch readers, remove old columns later (needs column mapping). Avoid uncontrolled `mergeSchema` in prod writes; keep time travel as the rollback safety net.',
        },
      ],
      spoken: `"I treat data code like any service. Transformations are pure Python functions in a package, unit-tested with a local SparkSession and assertDataFrameEqual — duplicates, negatives, time zones. CI builds a wheel, and a Databricks Asset Bundle describes the jobs, clusters and schedules with dev, test and prod targets; only variables like the Unity Catalog catalog differ. The pipeline authenticates with OIDC, deploys to test and runs an integration job, then after approval deploys the same commit to prod, running as a service principal. Schema changes are versioned migrations using expand and contract."`,
      mistakes: [
        'Logic only in notebooks with hard-coded catalog names — impossible to unit-test or promote.',
        'Deploying with a personal access token of one engineer; when they leave, prod breaks (and it is a security risk).',
        'Letting `mergeSchema` silently add columns in prod when a device firmware sends a new field.',
        'Running local tests with a different Python/Spark version from the Databricks runtime — tests pass, prod fails.',
        'Follow-up trap: "Bundles vs Terraform for Databricks?" Both work. Common split: Terraform for workspaces, Unity Catalog metastores, catalogs, external locations and permissions (platform); Asset Bundles for jobs and pipelines owned by data teams (application).',
      ],
      takeaway: 'Tested Python package + Asset Bundle with targets + OIDC-authenticated CI + versioned migrations = data pipelines you can promote like software.',
    },
    {
      id: 'terraform-in-ci-and-alternatives',
      title: 'Terraform in CI (Plan on PR, Apply on Merge), tflint/checkov, and Bicep, Pulumi, OpenTofu',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'PRs run fmt, validate, tflint, checkov and terraform plan, posting the plan for review; merges apply the saved plan with an approval and OIDC identity. Know the alternatives: Bicep/ARM (Azure-only), Pulumi (real programming languages), OpenTofu (open-source Terraform fork).',
      what: `Nobody should run \`terraform apply\` from a laptop against production. The standard flow:

**On every pull request:**
1. \`terraform fmt -check\` — formatting.
2. \`terraform init\` + \`terraform validate\` — syntax and types.
3. **tflint** — a linter: provider-specific mistakes (invalid VM size, deprecated arguments), naming rules.
4. **checkov** (or Trivy config scanning, which absorbed tfsec) — security/compliance scan: "storage account allows public access", "Key Vault without purge protection".
5. \`terraform plan -out=tfplan\` — post the readable plan as a **PR comment** so reviewers see exactly what will change.

**On merge to main:** apply **the reviewed plan** (or re-plan and compare), behind an **environment approval** for prod, authenticated with **OIDC**, with concurrency so only one apply runs at a time.

**Alternatives you should be able to compare:**
- **ARM templates / Bicep** — Azure's native IaC. ARM is verbose JSON; **Bicep** is a cleaner language that compiles to ARM. No state file (Azure itself is the state), day-one support for new Azure features, Azure-only. \`what-if\` is Bicep's "plan". Deployment stacks add managed cleanup.
- **Pulumi** — IaC in **real programming languages** (Python, TypeScript, Go, C#): loops, functions, tests in your normal language. Has state like Terraform. Good for teams that prefer code over HCL.
- **OpenTofu** — an open-source **fork of Terraform** under the Linux Foundation, created after HashiCorp changed Terraform's license from MPL to the Business Source License (BSL) in August 2023. Mostly drop-in compatible (\`tofu init/plan/apply\`), and has added features of its own (e.g. client-side state encryption). HashiCorp itself was acquired by IBM (completed 2025).
- Cloud-specific: AWS CloudFormation/CDK, Google Cloud Infrastructure Manager (runs Terraform).

#### Deeper version
- **Policy as code:** OPA/Conftest or Sentinel (HCP Terraform) evaluate the **plan JSON** (\`terraform show -json tfplan\`) — e.g. "no public IPs in prod", "all resources tagged with cost_center".
- **Plan staleness:** if main moved between plan and apply, the saved plan is rejected ("Saved plan is stale") — re-plan. Some teams re-plan on merge and require the same resource changes.
- **Speed and safety:** split states so a PR only plans the stacks it touches (path filters); limit \`-parallelism\` for rate-limited APIs; use \`-lock-timeout\`.
- **Read vs write identities:** the PR plan job uses a **read-only** identity (plans only need read access to most resources); the apply job uses a write identity bound to the protected environment. This stops a malicious PR from changing infrastructure through the plan step (\`external\` data sources and provisioners can execute code during plan — another reason to restrict who can open PRs that run with credentials).
- **Cost in PRs:** **Infracost** comments the monthly cost difference of the plan.
- **Orchestrators:** Atlantis (plan/apply via PR comments), HCP Terraform, Spacelift, env0, Terramate.
- **Version honesty:** Terraform's license is BSL 1.1 for versions after 1.5.x; OpenTofu and Terraform are diverging slowly — check feature compatibility before switching.`,
      why: `Infrastructure changes are the riskiest changes (a wrong plan can delete a data lake). Plans on PRs make infra changes reviewable like code; automated linting and security scanning catch public storage or open firewall rules before they exist; applying only from CI with OIDC means no engineer needs standing write access to prod. IKEA is multi-cloud (Azure and GCP mentioned), so knowing Bicep/Pulumi/OpenTofu trade-offs is a plus.`,
      analogy: `It is like a building permit process. The PR is the permit application with drawings (the plan). tflint is the clerk checking the forms are filled in correctly; checkov is the fire-safety inspector; reviewers are the city planners. Only after the permit is stamped (approval) does the licensed builder (the CI identity) start work — not any random person with a shovel.`,
      code: [
        {
          title: 'GitHub Actions: plan on PR with checks and a PR comment, apply on merge',
          lang: 'yaml',
          code: `name: terraform-prod
on:
  pull_request:
    paths: ['terraform/envs/prod/**', 'terraform/modules/**']
  push:
    branches: [main]
    paths: ['terraform/envs/prod/**', 'terraform/modules/**']

permissions: { id-token: write, contents: read, pull-requests: write }
concurrency: { group: tf-prod, cancel-in-progress: false }

defaults:
  run: { working-directory: terraform/envs/prod }

env:
  ARM_USE_OIDC: "true"                       # azurerm provider + backend use OIDC
  ARM_CLIENT_ID: \${{ vars.AZURE_CLIENT_ID }}
  ARM_TENANT_ID: \${{ vars.AZURE_TENANT_ID }}
  ARM_SUBSCRIPTION_ID: \${{ vars.AZURE_SUBSCRIPTION_ID }}

jobs:
  plan:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    environment: prod-plan                   # identity with READ access only
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with: { terraform_version: 1.9.8 }
      - run: terraform fmt -check -recursive
      - run: terraform init -input=false
      - run: terraform validate
      - uses: terraform-linters/setup-tflint@v4
      - run: tflint --init && tflint --recursive
      - run: pip install checkov && checkov -d . --framework terraform --quiet
      - run: terraform plan -input=false -out=tfplan -lock-timeout=5m
      - run: terraform show -no-color tfplan > plan.txt
      - uses: actions/github-script@v7
        with:
          script: |
            const plan = require('fs').readFileSync('terraform/envs/prod/plan.txt', 'utf8');
            await github.rest.issues.createComment({
              ...context.repo, issue_number: context.issue.number,
              body: '### Terraform plan (prod)\\n\\n\`\`\`\\n' + plan.slice(0, 60000) + '\\n\`\`\`'
            });

  apply:
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: production                  # required reviewers + WRITE identity
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with: { terraform_version: 1.9.8 }
      - run: terraform init -input=false
      - run: terraform plan -input=false -out=tfplan
      - run: terraform apply -input=false tfplan`,
        },
        {
          title: 'The same storage account in Bicep and in Pulumi (Python)',
          lang: 'text',
          code: `// ---------- Bicep (main.bicep) ----------
param env string
param location string = resourceGroup().location

resource lake 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'bldg\${env}lake'
  location: location
  sku: { name: env == 'prod' ? 'Standard_ZRS' : 'Standard_LRS' }
  kind: 'StorageV2'
  properties: {
    isHnsEnabled: true
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
  }
}
output lakeId string = lake.id
// az deployment group what-if -g rg-buildings-dev -f main.bicep -p env=dev   (the "plan")
// az deployment group create  -g rg-buildings-dev -f main.bicep -p env=dev

# ---------- Pulumi (__main__.py) ----------
# import pulumi
# from pulumi_azure_native import storage
# env = pulumi.get_stack()                       # "dev" / "prod" stacks ~ environments
# lake = storage.StorageAccount("lake",
#     resource_group_name=f"rg-buildings-{env}",
#     sku=storage.SkuArgs(name="Standard_ZRS" if env == "prod" else "Standard_LRS"),
#     kind="StorageV2", is_hns_enabled=True, minimum_tls_version="TLS1_2",
#     allow_blob_public_access=False)
# pulumi.export("lake_id", lake.id)
# pulumi preview   (the "plan")      pulumi up   (the "apply")`,
        },
      ],
      output: `On a PR that touches prod Terraform, the plan job (using a read-only identity) fails fast on formatting, validation, tflint or checkov findings; otherwise it plans and comments the full plan on the PR, so reviewers see "1 to add, 0 to change, 0 to destroy" and the details. After merge, the apply job waits for a reviewer on the \`production\` environment, authenticates with OIDC via the \`ARM_USE_OIDC\` settings, plans again and applies that saved plan. The \`concurrency\` group guarantees only one prod Terraform run at a time.

The Bicep file creates the same ADLS Gen2 account with no state file (\`what-if\` previews changes against Azure directly). The Pulumi version is ordinary Python, using stacks for environments and \`preview\`/\`up\` instead of plan/apply.`,
      questions: [
        {
          q: 'Describe a Terraform CI/CD pipeline.',
          a: 'On PR: fmt -check, init, validate, tflint, checkov/trivy, plan with a read-only identity, post the plan (and Infracost) as a PR comment, optional policy checks on the plan JSON. On merge: approval on the prod environment, OIDC write identity, apply the saved/re-checked plan, with state locking and a concurrency group.',
        },
        {
          q: 'Terraform vs Bicep?',
          a: 'Terraform is multi-cloud with a state file and a huge provider ecosystem (Azure, GCP, Databricks, Kubernetes…). Bicep is Azure-only, no state file, immediate support for new Azure features, and what-if for previews. Multi-cloud or Databricks/K8s together → Terraform; pure Azure shops often like Bicep.',
        },
        {
          q: 'What is OpenTofu and why does it exist?',
          a: 'An open-source fork of Terraform maintained under the Linux Foundation, created after HashiCorp moved Terraform to the BSL license in 2023. It is largely compatible (same HCL, providers and state format for now) and adds some features like state encryption.',
        },
        {
          q: 'Why separate plan and apply identities?',
          a: 'The plan runs on unmerged PR code, so it should only have read access. The apply runs on reviewed, merged code behind an approval with write access. This limits what a malicious or mistaken PR can do.',
        },
      ],
      spoken: `"Terraform only runs from CI. On every pull request the pipeline runs fmt, validate, tflint and checkov, then a plan with a read-only OIDC identity, and posts the plan and the Infracost diff as a PR comment so reviewers see exactly what changes. On merge, the apply job sits behind a production environment approval, uses a separate write identity, and applies the reviewed plan with state locking and a concurrency group. As alternatives I'd mention Bicep for Azure-only shops, Pulumi for real programming languages, and OpenTofu, the open-source fork after Terraform's 2023 license change."`,
      mistakes: [
        'Running apply from laptops "just this once". It skips review, scanning and audit — and needs humans with standing prod write access.',
        'Giving the PR plan job the same powerful identity as apply.',
        'Not reading the plan comment because it is long. Look for destroys and replacements first.',
        'Follow-up trap: "Is checkov a replacement for reviewing the plan?" No. It checks configuration against known rules; it does not know your intent. A reviewer still checks what changes and why.',
      ],
      takeaway: 'Lint, scan and plan on PR with a read-only identity; approve and apply from CI with OIDC; know Bicep, Pulumi and OpenTofu trade-offs.',
    },
    {
      id: 'gitops-argocd-flux',
      title: 'GitOps with Argo CD and Flux',
      level: 'advanced',
      priority: 'good',
      frequency: 'common',
      summary: 'GitOps: the desired state of every cluster lives in Git, and an agent inside the cluster (Argo CD or Flux) continuously pulls and applies it, reverting drift; CI builds images, Git commits deploy them.',
      what: `In "push" CI/CD, the pipeline runs \`kubectl apply\` or \`helm upgrade\` against the cluster. In **GitOps**:

1. A Git repository holds the **desired state** of the cluster(s): Helm charts or Kustomize YAML, with image tags and values per environment.
2. An **agent running inside the cluster** — **Argo CD** or **Flux** (both CNCF graduated projects) — watches that repo and **pulls** changes, applying them automatically.
3. It also continuously compares the live cluster with Git and **reverts drift** (someone ran \`kubectl edit\` → it is changed back).

A deploy is now **a Git commit** (usually a PR that bumps an image tag). A rollback is **\`git revert\`**. The audit trail is the Git history.

Principles (OpenGitOps): declarative, versioned and immutable, **pulled** automatically, **continuously reconciled**.

#### Deeper version
- **Argo CD:** \`Application\` objects (repo, path, target revision, destination cluster/namespace), \`syncPolicy.automated\` with \`prune\` (delete what was removed from Git) and \`selfHeal\` (revert drift), a strong web UI, \`ApplicationSet\` to generate apps for many clusters/sites from one template, sync waves and hooks for ordering.
- **Flux:** a set of controllers: \`GitRepository\`/\`OCIRepository\` (source), \`Kustomization\` and \`HelmRelease\` (apply), image automation controllers (update tags in Git when a new image appears), notifications. CLI-first; used by Azure Arc's GitOps extension (Flux v2) and available on GKE fleets.
- **CI vs CD split:** CI (GitHub Actions) tests, builds and pushes the image, then opens a PR (or commits) to the config repo bumping the tag. CD is the agent. CI no longer needs cluster credentials — a big security win.
- **Repo layout:** separate **app repos** and a **config/environments repo** (\`apps/occupancy-api/overlays/{dev,prod}\`), or folders per cluster.
- **Secrets:** Git must not hold plain secrets → SOPS (Flux decrypts natively; Argo CD via plugins) or External Secrets Operator.
- **Fleet/edge:** for hundreds of store edge clusters (K3s), a pull model is ideal: each cluster pulls from Git when it is online — no inbound connection from the cloud to the store network needed.
- **Limits:** GitOps covers Kubernetes state well; cloud infrastructure still needs Terraform (or Crossplane/Azure Service Operator to manage cloud resources as K8s objects).`,
      why: `With many environments and possibly hundreds of edge clusters, "who deployed what where?" must have one answer: Git. GitOps gives automatic drift correction, easy rollbacks, a full audit trail for compliance, and removes the need for CI systems to hold powerful cluster credentials — and it works naturally for clusters behind store firewalls that can only make outbound connections.`,
      analogy: `GitOps is like a thermostat. You set the desired temperature (Git). The thermostat (Argo CD/Flux) constantly measures the room (cluster) and switches heating on or off to match. If someone opens a window (manual change), the thermostat corrects it. You never adjust the radiator by hand — you change the setting.`,
      code: [
        {
          title: 'Argo CD Application with auto-sync, prune and self-heal',
          lang: 'yaml',
          code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: occupancy-api-prod
  namespace: argocd
spec:
  project: buildings
  source:
    repoURL: https://github.com/ingka-buildings/k8s-config.git
    targetRevision: main
    path: apps/occupancy-api/overlays/prod      # Kustomize overlay with the prod image tag
  destination:
    server: https://kubernetes.default.svc
    namespace: buildings
  syncPolicy:
    automated:
      prune: true        # delete resources removed from Git
      selfHeal: true     # revert manual changes in the cluster
    syncOptions: [CreateNamespace=true]`,
        },
        {
          title: 'Flux: watch a repo and apply a path every few minutes',
          lang: 'yaml',
          code: `apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata: { name: k8s-config, namespace: flux-system }
spec:
  interval: 1m
  url: https://github.com/ingka-buildings/k8s-config
  ref: { branch: main }
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata: { name: edge-store-apps, namespace: flux-system }
spec:
  interval: 10m
  sourceRef: { kind: GitRepository, name: k8s-config }
  path: ./clusters/edge-stores
  prune: true
  decryption: { provider: sops }    # SOPS-encrypted secrets decrypted in-cluster`,
        },
        {
          title: 'CI step that "deploys" by committing the new tag to the config repo',
          lang: 'bash',
          code: `# runs after the image 9b7e0d2 is built, scanned and pushed
git clone https://x-access-token:$CONFIG_REPO_TOKEN@github.com/ingka-buildings/k8s-config.git
cd k8s-config/apps/occupancy-api/overlays/dev
kustomize edit set image occupancy-api=acrbuildings.azurecr.io/occupancy-api:9b7e0d2
git commit -am "occupancy-api: dev -> 9b7e0d2"
git push            # dev auto-syncs; prod is promoted by a reviewed PR to overlays/prod`,
        },
      ],
      output: `Argo CD checks the \`overlays/prod\` path on \`main\`; when the image tag changes in Git it syncs the Deployment, so Kubernetes performs a rolling update. If someone runs \`kubectl scale\` or edits the Deployment by hand, \`selfHeal\` puts it back to what Git says; if a manifest is removed from Git, \`prune\` deletes it from the cluster.

Flux on each edge store cluster pulls the config repo every minute and applies \`clusters/edge-stores\` every 10 minutes, decrypting SOPS secrets inside the cluster. The CI step shows the hand-off: CI never talks to a cluster; it only commits a new tag, and the agents do the rest. Rolling back prod = reverting that commit.`,
      questions: [
        {
          q: 'What is GitOps?',
          a: 'An operating model where Git holds the declarative desired state of the system, and an agent in the cluster continuously pulls and reconciles it, reverting drift. Deploys and rollbacks are Git commits and reverts.',
        },
        {
          q: 'Push-based CI/CD vs pull-based GitOps?',
          a: 'Push: the CI pipeline has cluster credentials and applies changes; drift is not corrected. Pull: an in-cluster agent pulls from Git, CI needs no cluster credentials, drift is continuously corrected, and it works for clusters behind firewalls.',
        },
        {
          q: 'Argo CD vs Flux?',
          a: 'Both are CNCF graduated GitOps controllers. Argo CD has a rich UI, Application/ApplicationSet model and is popular for app teams. Flux is a modular set of controllers, CLI-first, with built-in SOPS and image automation, and powers Azure Arc GitOps. Either is a good choice.',
        },
        {
          q: 'How do you handle secrets with GitOps?',
          a: 'Never commit plain secrets. Use External Secrets Operator to pull from Key Vault/Secret Manager, or encrypt with SOPS/Sealed Secrets so only the cluster can decrypt.',
        },
      ],
      spoken: `"With GitOps, Git is the source of truth for what runs in each cluster, and an in-cluster agent — Argo CD or Flux — pulls it and keeps reconciling, so manual drift gets reverted. CI only builds, scans and pushes the image, then commits the new tag to a config repo; it never needs cluster credentials. Promotion to prod is a reviewed PR, rollback is a git revert. It's especially good for fleets of edge clusters in stores, because each cluster only needs outbound access to pull. Secrets come from External Secrets or SOPS, never plain text in Git."`,
      mistakes: [
        'Keeping `kubectl apply` in CI as well as GitOps — two sources of truth fighting each other.',
        'Plain Kubernetes Secrets in the config repo.',
        'Auto-sync with prune on a misconfigured path — deleting everything that "is not in Git". Start with manual sync, review, then automate.',
        'Follow-up trap: "Does GitOps replace Terraform?" Not by itself. GitOps manages Kubernetes resources; cloud infrastructure (networks, clusters, Databricks) is still Terraform, unless you use Crossplane or Azure Service Operator.',
      ],
      takeaway: 'Git is the desired state, an in-cluster agent pulls and reconciles it; deploy = commit, rollback = revert, no cluster credentials in CI.',
    },
    {
      id: 'pipeline-security-supply-chain',
      title: 'Security in Pipelines: SAST, Dependency Scanning, SBOM, Signing and Least-Privilege Deploy Identities',
      level: 'advanced',
      priority: 'must',
      frequency: 'common',
      summary: 'Shift security left: scan your code (SAST), dependencies (SCA), secrets, images and IaC in every PR; produce an SBOM and signed provenance for every artifact; and deploy with narrowly scoped, short-lived identities.',
      what: `**DevSecOps** means security checks are automated inside the pipeline, not a yearly audit. The main checks:

- **SAST — Static Application Security Testing:** reads your source code for dangerous patterns (SQL injection, hard-coded passwords, unsafe deserialisation). Tools: **CodeQL** (GitHub), **Semgrep**, **Bandit** (Python), SonarQube.
- **SCA — Software Composition Analysis / dependency scanning:** checks your libraries (requirements.txt, package-lock.json) against known vulnerabilities (CVEs). Tools: **Dependabot**, **pip-audit**, Snyk, OSV-Scanner, Renovate for updates.
- **Secret scanning:** gitleaks, GitHub secret scanning with push protection.
- **Container image scanning:** Trivy, Grype, Defender for Containers.
- **IaC scanning:** checkov, Trivy config, tflint.
- **DAST — Dynamic testing:** attacks the running app in a test environment (OWASP ZAP).
- **SBOM — Software Bill of Materials:** a machine-readable list of every component and version inside your artifact (formats **SPDX** and **CycloneDX**). When the next "log4shell" happens, you can answer "are we affected?" in minutes. Tools: **Syft**, Trivy, docker buildx \`--sbom\`.
- **Signing and provenance:** sign images (**cosign**/Sigstore, Notation) and attach **provenance** (who built it, from which commit, with which workflow — the **SLSA** framework). The cluster only admits signed images from your pipeline.
- **Least-privilege deploy identities:** each pipeline/environment has its own identity (OIDC), scoped to exactly the resource group/project/namespace it deploys, short-lived, with no human sharing it.

#### Deeper version
- **Supply-chain attacks** target the pipeline itself: malicious packages (typosquatting \`reqeusts\`), compromised GitHub Actions, poisoned base images, stolen CI tokens. Defences: pin actions by SHA, use a private package mirror/proxy (Azure Artifacts, Artifact Registry remote repos), hash-pinned lock files (\`pip install --require-hashes\`), minimal GITHUB_TOKEN permissions, ephemeral runners.
- **Gating policy:** block merges on new HIGH/CRITICAL findings, but do not block on old backlog (baseline it and burn down) — otherwise teams disable the scanner.
- **Admission control in Kubernetes:** Kyverno or OPA Gatekeeper / Azure Policy for AKS — require signed images from approved registries, non-root, resource limits, no privileged pods.
- **Separation of duties:** the person who writes code cannot approve their own PR or prod deploy; pipeline definitions are CODEOWNERS-protected.
- **Regulation:** the EU **Cyber Resilience Act** and US federal requirements push SBOMs and vulnerability handling — relevant for a European company like IKEA (check current timelines).
- **OT/IoT angle:** building management systems are operational technology; a compromised deploy pipeline that reaches gateways could affect physical systems, so edge deployments deserve the strictest controls (signed artifacts verified on-device, ring rollouts).`,
      why: `The pipeline has the keys to production. If an attacker can change what the pipeline builds or deploys, every other control is bypassed. Automated scanning catches known issues cheaply and early, SBOMs make incident response fast, and least-privilege identities limit damage if anything is compromised. The JD lists security, IAM and secrets explicitly.`,
      analogy: `Think of a food factory. SAST checks the recipe for dangerous steps; dependency scanning checks every supplier's ingredients against recall lists; the SBOM is the ingredients label on the box; signing is the tamper-proof seal; least-privilege identities mean the delivery driver can only open the loading dock, not the vault.`,
      code: [
        {
          title: 'Security jobs in a GitHub Actions pipeline',
          lang: 'yaml',
          code: `name: security
on:
  pull_request:
  push: { branches: [main] }
permissions: { contents: read }

jobs:
  sast:
    runs-on: ubuntu-latest
    permissions: { contents: read, security-events: write }
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with: { languages: python }
      - uses: github/codeql-action/analyze@v3      # results appear in the Security tab
      - run: pip install bandit && bandit -r src -ll  # Python-specific SAST, medium+ severity

  dependencies:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install pip-audit && pip-audit -r requirements.txt --strict

  image-sbom-sign:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { contents: read, id-token: write, packages: write, attestations: write }
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t ghcr.io/ingka-buildings/occupancy-api:\${{ github.sha }} .
      - run: |
          curl -sSfL https://raw.githubusercontent.com/anchore/syft/main/install.sh | sh -s -- -b /usr/local/bin
          syft ghcr.io/ingka-buildings/occupancy-api:\${{ github.sha }} -o cyclonedx-json > sbom.cdx.json
      - run: trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 ghcr.io/ingka-buildings/occupancy-api:\${{ github.sha }}
      # then: docker push, cosign sign (keyless via OIDC) and attach sbom/provenance attestations`,
        },
        {
          title: 'Kyverno policy: only signed images from our registry may run',
          lang: 'yaml',
          code: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: { name: verify-buildings-images }
spec:
  validationFailureAction: Enforce
  rules:
    - name: require-signature
      match:
        any:
          - resources: { kinds: [Pod], namespaces: [buildings, ingestion] }
      verifyImages:
        - imageReferences: ["ghcr.io/ingka-buildings/*"]
          attestors:
            - entries:
                - keyless:
                    issuer: https://token.actions.githubusercontent.com
                    subject: "https://github.com/ingka-buildings/*/.github/workflows/*@refs/heads/main"`,
        },
      ],
      output: `On every PR, CodeQL and Bandit scan the Python code (findings show in GitHub's Security tab and as PR annotations), and pip-audit fails the build if a dependency has a known vulnerability. On main, the image is built, an SBOM in CycloneDX format lists every OS package and Python library inside it, and Trivy blocks fixable HIGH/CRITICAL CVEs. After pushing, the image is signed keylessly with the workflow's OIDC identity.

In the cluster, Kyverno rejects any pod in \`buildings\` or \`ingestion\` whose image is not signed by a workflow running on \`main\` in your organisation — so even someone with \`kubectl\` access cannot run an unofficial image there.`,
      questions: [
        {
          q: 'SAST vs DAST vs SCA?',
          a: 'SAST analyses source code without running it. DAST attacks the running application from outside. SCA checks third-party dependencies for known vulnerabilities and license issues. A mature pipeline uses all three plus secret, image and IaC scanning.',
        },
        {
          q: 'What is an SBOM and why does it matter?',
          a: 'A Software Bill of Materials: a machine-readable inventory of all components and versions in an artifact (SPDX or CycloneDX). When a new CVE drops, you can query SBOMs to find affected services in minutes; regulators and customers increasingly require them.',
        },
        {
          q: 'How do you protect the CI/CD pipeline itself?',
          a: 'OIDC short-lived credentials, least-privilege tokens, protected branches and CODEOWNERS on pipeline files, actions pinned by SHA, ephemeral runners, private package proxies with hash-pinned lock files, signed artifacts with provenance, and admission policies that only accept those artifacts.',
        },
        {
          q: 'What does a least-privilege deploy identity look like?',
          a: 'One identity per pipeline and environment, federated via OIDC to a specific repo + protected environment, with a role only on the resources it deploys (e.g. AcrPush on one registry, Contributor on one resource group, edit on one namespace), no secrets, short-lived tokens, and audited.',
        },
      ],
      spoken: `"Security is built into the pipeline. Every PR runs SAST — CodeQL or Semgrep plus Bandit for Python — dependency scanning with pip-audit or Dependabot, secret scanning, and checkov on Terraform. Images are scanned with Trivy, get a CycloneDX SBOM with Syft, and are signed with cosign plus build provenance, and the cluster's admission policy only runs signed images from our pipeline. The pipeline itself is hardened: actions pinned by SHA, minimal token permissions, and per-environment OIDC identities with only the roles they need."`,
      mistakes: [
        'Turning on every scanner in blocking mode on day one — 2,000 old findings, teams disable it. Baseline, block only new HIGH/CRITICAL, burn down the rest.',
        'Generating SBOMs but never storing or querying them.',
        'One all-powerful service principal used by every pipeline in the company.',
        'Follow-up trap: "What is SLSA?" Supply-chain Levels for Software Artifacts — a framework of levels for build integrity, e.g. provenance generated by a hardened, isolated build platform so you can prove an artifact came from a specific commit and workflow.',
      ],
      takeaway: 'Scan code, dependencies, secrets, images and IaC on every PR; ship SBOMs and signatures; deploy with narrowly scoped short-lived identities.',
    },
    {
      id: 'managed-k8s-and-edge',
      title: 'Managed Kubernetes (AKS, GKE, EKS) and Kubernetes at the Edge (K3s, Azure Arc, AKS Edge)',
      level: 'advanced',
      priority: 'good',
      frequency: 'common',
      summary: 'AKS, GKE and EKS run the control plane for you and integrate cloud identity, networking and registries; at the edge (stores, buildings) lightweight distributions like K3s run on small gateways, managed centrally through Azure Arc, GitOps and fleet tools.',
      what: `**Managed Kubernetes** = the cloud runs the control plane (API server, etcd, upgrades, high availability); you choose node pools (VM sizes, counts) or let the cloud manage those too.

- **AKS (Azure Kubernetes Service)** — integrates with Entra ID (login and RBAC), **Workload Identity** (pods → Azure resources), ACR, Azure CNI networking, Azure Monitor, Azure Policy, Key Vault CSI driver. **AKS Automatic** is a more hands-off mode.
- **GKE (Google Kubernetes Engine)** — considered the most "Kubernetes-native" (Google created K8s). **Autopilot** mode: Google manages nodes and you pay per pod resource request. Workload Identity Federation for GKE, Artifact Registry, Cloud Monitoring, fleet management.
- **EKS (Amazon Elastic Kubernetes Service)** — IAM integration (IRSA / EKS Pod Identity), ECR, Karpenter for node autoscaling, **EKS Auto Mode** for managed nodes.

**Kubernetes at the edge** — running containers **inside the building or store**, on a small industrial PC or gateway next to the BMS and sensors. Why: keep working when the internet link drops (buffer readings), low latency control loops, protocol translation (BACnet/Modbus/OPC UA → MQTT) close to the devices, and reduce data sent to the cloud.
- **K3s** — a lightweight, CNCF-certified Kubernetes distribution from Rancher/SUSE, a single small binary, runs on ARM and 512 MB–2 GB RAM devices. Also MicroK8s (Canonical), k0s.
- **Azure:** **Azure Arc-enabled Kubernetes** connects any cluster (K3s included) to Azure for policy, monitoring and GitOps (Flux); **AKS Edge Essentials** is Microsoft's lightweight Kubernetes for Windows IoT devices; **Azure IoT Operations** runs on Arc-enabled clusters and provides an MQTT broker and OPC UA connectors.
- **Google:** Google Distributed Cloud (connected/air-gapped) for edge; **AWS:** EKS Anywhere, and AWS IoT Greengrass (not Kubernetes) for small devices.

#### Deeper version
- **Production checklist for a managed cluster:** private API server or authorised IP ranges, Entra ID/IAM-integrated RBAC (no shared admin kubeconfig), workload identity, separate **system and user node pools**, nodes across **3 availability zones**, cluster autoscaler, network policies, auto-upgrade channel with maintenance windows, image pull from private registry via identity, Azure Policy/Gatekeeper/Kyverno, Defender/security posture, Container Insights/managed Prometheus, backups (Velero) for stateful bits.
- **Upgrades:** Kubernetes releases about 3 minor versions a year, each supported ~14 months upstream; managed clouds support a window of versions. Plan regular upgrades (dev first), check deprecated APIs (\`kubent\`, \`pluto\`), use surge upgrades and PodDisruptionBudgets.
- **Edge fleet challenges:** hundreds of sites, flaky networks, no on-site IT, physical security, limited hardware. Patterns: **pull-based GitOps** (works behind NAT/firewalls with outbound only), **ring rollouts** by site, local **store-and-forward** buffers (MQTT broker with persistence, or local disk queue) so readings survive WAN outages, remote monitoring of the cluster itself, immutable OS images (e.g. Flatcar, Talos, SUSE Edge) and secure boot, and a plan for replacing a dead device (re-provision from Git in minutes).
- **When not to use Kubernetes at the edge:** a single-purpose gateway with one container may be simpler with Docker/Podman + systemd or AWS Greengrass/Azure IoT Edge. Kubernetes pays off when there are several workloads per site and you want one consistent operational model with the cloud.
- **Version honesty:** Azure IoT Edge (module runtime) still exists, but Microsoft's newer direction for industrial edge is Azure IoT Operations on Arc-enabled Kubernetes — check current product status.`,
      why: `IKEA's real-estate platform covers stores, offices and distribution centres. Cloud services (AKS/GKE) host APIs and stream processing centrally, while each building may need an edge node translating BMS protocols to MQTT and buffering data during outages. Being able to discuss both — and how to manage 400 edge clusters like cattle, not pets — fits the "Cloud, Data & IoT" title exactly.`,
      analogy: `Managed Kubernetes is renting a fully serviced office: building management (the cloud) handles security guards, lifts and electricity (control plane), you just bring desks and staff (nodes and pods). Edge Kubernetes is a franchise kiosk in each store: small, has to work even if the phone line to head office is down, and gets its instructions and menu updates from head office whenever it can connect.`,
      code: [
        {
          title: 'Create a production-style AKS cluster and a GKE Autopilot cluster',
          lang: 'bash',
          code: `# AKS: zones, autoscaler, workload identity, Entra ID RBAC, attached ACR
az aks create -g rg-buildings-prod -n aks-buildings-prod \\
  --location westeurope --zones 1 2 3 \\
  --node-count 3 --enable-cluster-autoscaler --min-count 3 --max-count 10 \\
  --enable-oidc-issuer --enable-workload-identity \\
  --enable-aad --enable-azure-rbac \\
  --network-plugin azure --network-policy cilium --network-dataplane cilium \\
  --attach-acr acrbuildings \\
  --auto-upgrade-channel patch
az aks get-credentials -g rg-buildings-prod -n aks-buildings-prod

# GKE Autopilot: Google manages the nodes, you pay per pod request
gcloud container clusters create-auto gke-buildings-prod \\
  --region europe-west1 --release-channel regular
gcloud container clusters get-credentials gke-buildings-prod --region europe-west1

# (In real life both clusters are created with Terraform, not by hand.)`,
        },
        {
          title: 'K3s on a store gateway, connected to Azure Arc with Flux GitOps',
          lang: 'bash',
          code: `# On the edge gateway (x86 or ARM64 Linux)
curl -sfL https://get.k3s.io | sh -s - --write-kubeconfig-mode 644 --disable traefik
sudo k3s kubectl get nodes

# Connect it to Azure Arc so it appears in Azure (policy, monitoring, GitOps)
az connectedk8s connect --name k3s-se-malmo-01 --resource-group rg-buildings-edge \\
  --tags site=SE-MALMO-01 ring=pilot

# Install Flux and point it at the edge config repo (pull model: outbound only)
az k8s-configuration flux create -g rg-buildings-edge -c k3s-se-malmo-01 -t connectedClusters \\
  -n edge-apps --namespace flux-system --scope cluster \\
  -u https://github.com/ingka-buildings/k8s-config --branch main \\
  --kustomization name=apps path=./clusters/edge-stores/pilot prune=true`,
        },
      ],
      output: `The AKS command creates a zone-redundant cluster (nodes in zones 1–3) with autoscaling from 3 to 10 nodes, workload identity for pods, Entra ID logins with Azure RBAC for Kubernetes authorisation, Cilium network policies, pull access to ACR via managed identity, and automatic patch upgrades. GKE Autopilot needs far fewer flags because Google manages nodes.

On the gateway, K3s installs as a single service in under a minute. \`az connectedk8s connect\` registers it in Azure as an Arc resource with \`site\` and \`ring\` tags, and the Flux configuration makes it pull \`clusters/edge-stores/pilot\` from Git. The pilot ring gets new versions first; other rings point at other paths and are promoted by PRs.`,
      questions: [
        {
          q: 'Compare AKS, GKE and EKS.',
          a: 'All run a managed control plane with cloud identity, networking and registry integration. GKE is very mature with Autopilot (per-pod billing, fully managed nodes). AKS integrates tightly with Entra ID, Azure Policy and Arc, with AKS Automatic for a managed experience. EKS integrates with IAM and Karpenter, with Auto Mode. The choice usually follows the company\'s main cloud.',
        },
        {
          q: 'Why run Kubernetes at the edge, and what is K3s?',
          a: 'To run local workloads — protocol translation, buffering during WAN outages, low-latency logic — with the same deployment model as the cloud. K3s is a lightweight, certified Kubernetes distribution packaged as one small binary, suited to ARM and low-memory devices.',
        },
        {
          q: 'How would you manage 400 edge clusters?',
          a: 'Provision them identically from code, register them centrally (Azure Arc / fleet management), deploy with pull-based GitOps by ring (pilot → country waves), monitor cluster and data health centrally, buffer data locally for outages, and make devices replaceable by re-provisioning from Git.',
        },
        {
          q: 'What do you check before a Kubernetes version upgrade?',
          a: 'Removed/deprecated APIs in manifests and charts (pluto/kubent), add-on compatibility, PodDisruptionBudgets, surge settings, upgrade dev/test first, maintenance windows, and a rollback plan (usually a new node pool or cluster, since control-plane downgrades are not supported).',
        },
      ],
      spoken: `"In the cloud I'd use the managed service of our main cloud — AKS or GKE — with nodes across three zones, autoscaling, Entra or IAM-integrated RBAC, workload identity, network policies, a private registry pulled by identity and a regular upgrade cadence. For buildings, an edge node running K3s can translate BACnet or Modbus to MQTT and buffer readings when the WAN drops. I'd register those clusters centrally with Azure Arc or a fleet tool and deploy with pull-based GitOps in rings, pilot store first, so 400 sites are managed like cattle — any dead gateway can be re-provisioned from Git."`,
      mistakes: [
        'Running everything in one node pool with no zones — a single zone failure takes down the platform.',
        'Never upgrading the cluster until the version is out of support and a forced upgrade breaks deprecated APIs.',
        'Pushing deployments from the cloud into store networks (needs inbound access) instead of letting edge clusters pull.',
        'No local buffering at the edge — every WAN outage becomes permanent data loss.',
        'Follow-up trap: "Is K3s production-grade?" Yes — it is a CNCF-certified conformant distribution widely used at the edge; it swaps etcd for embedded SQLite by default on single nodes (embedded etcd for HA) and bundles components to stay small.',
      ],
      takeaway: 'Use the managed control plane in the cloud with identity, zones and upgrades handled well; at the edge, lightweight K3s managed centrally with pull-based GitOps and local buffering.',
    },
    {
      id: 'reliability-cost-efficiency',
      title: 'Reliability and Cost Efficiency Practices (DR, RPO/RTO, Autoscaling, Tagging, FinOps)',
      level: 'advanced',
      priority: 'good',
      frequency: 'common',
      summary: 'Design for failure (zones, retries, backups, tested DR with clear RPO/RTO) and for cost (tagging, budgets and alerts, right-sizing, autoscaling to zero, spot capacity for batch, storage tiers, job clusters with auto-termination) — and make both visible in pipelines.',
      what: `**Reliability** — the system keeps doing its job when parts fail.
- **Redundancy:** run across **availability zones** (separate data centres in one region); zone-redundant storage; at least 2–3 replicas of every service.
- **Graceful failure:** timeouts, retries with backoff and jitter, circuit breakers, idempotent consumers, dead-letter queues for bad messages.
- **Backups and disaster recovery (DR):**
  - **RPO — Recovery Point Objective:** how much data you can afford to lose (e.g. 15 minutes of readings).
  - **RTO — Recovery Time Objective:** how long you can be down (e.g. 4 hours).
  - DR patterns from cheap to expensive: backup & restore → pilot light → warm standby → active-active multi-region.
  - **Test** restores and failovers regularly — an untested backup is a hope, not a plan.
- **Change safety:** small changes, canaries, automatic rollback (other topics).

**Cost efficiency (FinOps)** — spend money deliberately:
- **Visibility:** **tag** every resource (\`cost_center\`, \`environment\`, \`owner\`, \`site\`), cost dashboards per team, **budgets with alerts**.
- **Right-sizing:** compare requests/VM sizes with actual usage; most workloads are over-provisioned.
- **Elasticity:** autoscale down at night/weekends; scale to zero for event-driven workers (KEDA, Container Apps, Cloud Run); shut down dev environments outside office hours.
- **Pricing models:** **spot/preemptible** VMs for fault-tolerant batch (up to large discounts, can be taken away), **reservations / savings plans / committed use discounts** for steady baseline load.
- **Storage:** lifecycle rules move old raw sensor files from hot → cool → archive tiers; set retention for logs (log ingestion is often a surprise bill).
- **Databricks:** use **job clusters** (or serverless) instead of always-on all-purpose clusters, **auto-termination**, **cluster policies** to cap sizes, Photon where it pays off, and monitor spend with the \`system.billing\` system tables.

#### Deeper version
- **Cost in the pipeline:** Infracost on Terraform PRs shows "+€420/month"; policy can require approval above a threshold.
- **Unit economics:** cost per building per month, cost per million readings — better than a raw total for a growing platform.
- **Data volume is the main cost driver for IoT:** downsample at the edge (send 1-minute averages instead of 1-second raw unless needed), compress, batch messages, choose sensible retention for raw vs aggregated data.
- **Reliability vs cost trade-off:** multi-region active-active doubles cost; for an analytics platform, zone redundancy + backups + a documented regional DR plan (with infrastructure re-creatable from Terraform) is often the right balance. Decide per data product based on RPO/RTO.
- **Chaos engineering:** deliberately kill pods/nodes or cut a zone in test (Azure Chaos Studio, Chaos Mesh, LitmusChaos) to prove the design.
- **Well-Architected frameworks** (Azure, Google Cloud, AWS) organise this as pillars: reliability, security, cost optimisation, operational excellence, performance efficiency — plus sustainability, which matters for IKEA's climate goals (efficient compute and region choice also cut emissions).`,
      why: `The JD lists "reliability and cost" next to CI/CD for a reason: an IoT data platform grows with every building connected, and costs can grow faster than value. Equally, energy and ESG reports must be trustworthy, so data loss is unacceptable. Interviewers want to hear that you design with explicit RPO/RTO targets and treat cost as an engineering metric.`,
      analogy: `Reliability is like a store's emergency plan: two entrances (zones), a backup generator (redundancy), fire drills (DR tests). Cost efficiency is like turning off the lights in empty rooms (autoscaling), renting a van only on moving day (spot/batch), storing old receipts in the cheap basement archive (storage tiers), and labelling every expense with a department (tags).`,
      code: [
        {
          title: 'Terraform: storage lifecycle tiers and a monthly budget alert',
          lang: 'text',
          code: `# Raw sensor files: hot for 30 days, cool until 180, archive until 3 years, then delete
resource "azurerm_storage_management_policy" "lake" {
  storage_account_id = azurerm_storage_account.lake.id
  rule {
    name    = "raw-telemetry-tiering"
    enabled = true
    filters {
      blob_types   = ["blockBlob"]
      prefix_match = ["raw/telemetry/"]
    }
    actions {
      base_blob {
        tier_to_cool_after_days_since_modification_greater_than    = 30
        tier_to_archive_after_days_since_modification_greater_than = 180
        delete_after_days_since_modification_greater_than          = 1095
      }
    }
  }
}

resource "azurerm_consumption_budget_resource_group" "platform" {
  name              = "budget-buildings-prod"
  resource_group_id = "/subscriptions/\${var.subscription_id}/resourceGroups/rg-buildings-prod"
  amount            = 15000
  time_grain        = "Monthly"
  time_period { start_date = "2026-01-01T00:00:00Z" }
  notification {
    enabled        = true
    threshold      = 80
    operator       = "GreaterThan"
    threshold_type = "Forecasted"           # warn BEFORE the money is spent
    contact_emails = ["buildings-platform@example.com"]
  }
}`,
        },
        {
          title: 'Kubernetes: batch work on a spot node pool, protected availability for the API',
          lang: 'yaml',
          code: `# Backfill Job tolerates the AKS spot taint and prefers spot nodes
apiVersion: batch/v1
kind: Job
metadata: { name: backfill-occupancy-2025, namespace: ingestion }
spec:
  backoffLimit: 6                # spot nodes can be evicted -> retries are expected
  template:
    spec:
      restartPolicy: OnFailure
      tolerations:
        - key: kubernetes.azure.com/scalesetpriority
          operator: Equal
          value: spot
          effect: NoSchedule
      affinity:
        nodeAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              preference:
                matchExpressions:
                  - { key: kubernetes.azure.com/scalesetpriority, operator: In, values: [spot] }
      containers:
        - name: backfill
          image: acrbuildings.azurecr.io/backfill:3f2a1c9
---
# Keep at least 2 API pods running during node upgrades/drains
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: occupancy-api, namespace: buildings }
spec:
  minAvailable: 2
  selector: { matchLabels: { app: occupancy-api } }`,
        },
        {
          title: 'Edge downsampling estimate (runs as-is)',
          lang: 'python',
          code: `# How much does sending 1-minute averages instead of 1-second raw readings save?
SENSORS_PER_BUILDING = 2_000
BUILDINGS = 450
BYTES_PER_READING = 120          # JSON payload incl. ids and timestamp

def monthly_gb(interval_seconds):
    readings = SENSORS_PER_BUILDING * BUILDINGS * (30 * 24 * 3600 / interval_seconds)
    return readings * BYTES_PER_READING / 1e9

raw = monthly_gb(1)
avg = monthly_gb(60)
print(f"1s raw:     {raw:,.0f} GB/month")
print(f"1min avg:   {avg:,.0f} GB/month  ({raw / avg:.0f}x less)")`,
        },
      ],
      output: `The lifecycle policy automatically moves raw telemetry to cheaper tiers as it ages and deletes it after 3 years (aggregated gold tables stay). The budget sends an email when the **forecast** passes 80% of €15,000, so the team can react mid-month.

The Job runs on cheap spot nodes and has a higher \`backoffLimit\` because spot nodes can be reclaimed; it must be idempotent. The PodDisruptionBudget means node upgrades drain nodes slowly enough that at least 2 API pods always serve traffic.

The Python estimate prints about \`279,936 GB/month\` for 1-second raw readings versus \`4,666 GB/month\` for 1-minute averages — \`60x less\` — showing why edge aggregation (when the use case allows) is the biggest cost lever in IoT.`,
      questions: [
        {
          q: 'What are RPO and RTO?',
          a: 'RPO (Recovery Point Objective) is the maximum acceptable data loss measured in time; RTO (Recovery Time Objective) is the maximum acceptable downtime. They drive the DR design: backups every 15 minutes for a 15-minute RPO, warm standby for a 1-hour RTO, and so on.',
        },
        {
          q: 'How do you reduce cloud cost without hurting reliability?',
          a: 'Tag everything and give teams visibility and budgets, right-size from real usage, autoscale (including to zero), spot for fault-tolerant batch, reservations for steady baselines, storage lifecycle tiers and log retention, Databricks job clusters with auto-termination and policies, and show cost diffs on PRs.',
        },
        {
          q: 'How do you make a service resilient to a zone failure?',
          a: 'Spread replicas across zones (topology spread constraints), zone-redundant data stores, a zone-redundant load balancer/ingress, PodDisruptionBudgets, enough headroom to absorb losing a third of capacity, and test it.',
        },
        {
          q: 'What drives cost in an IoT data platform and how do you control it?',
          a: 'Data volume (ingestion, storage, compute over it) and always-on compute. Control it with edge aggregation/downsampling where acceptable, batching and compression, tiered retention for raw vs aggregated data, and elastic compute for processing.',
        },
      ],
      spoken: `"For reliability I start with targets: RPO and RTO per data product, then design to them — zone-redundant everything, replicas spread across zones, idempotent consumers with retries and dead-letter queues, backups that we actually test restoring, and infrastructure re-creatable from Terraform for regional DR. For cost, tagging and forecast-based budget alerts give visibility; then right-sizing, autoscaling to zero, spot nodes for batch, storage lifecycle tiers, Databricks job clusters with auto-termination, and Infracost on PRs. In IoT the biggest lever is data volume, so aggregating at the edge where the use case allows."`,
      mistakes: [
        'Having backups but never testing a restore.',
        'Multi-region active-active "because it is best practice" without RPO/RTO requirements — double cost for no business need.',
        'All-purpose Databricks clusters left running overnight and all weekend.',
        'Running stateful or non-idempotent work on spot nodes.',
        'Follow-up trap: "Who owns cloud cost?" FinOps says everyone: engineering teams see and own their spend with tags and dashboards, finance and a central team set budgets and buy commitments.',
      ],
      takeaway: 'Set RPO/RTO and design (and test) to them; make cost visible with tags and budgets, then right-size, autoscale, use spot and storage tiers, and cut data volume at the source.',
    },
    // @@NEXT@@
  ],
  rapidFire: [
    // @@RAPID@@
  ],
};
