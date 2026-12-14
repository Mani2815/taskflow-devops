# Git and GitHub – Local Repository Configuration

Complete instructions for configuring Git and pushing the initial TaskFlow application (without hardcoding account-specific credentials).

## 1. Configure Git Username and Email

```bash
git config --global user.name "Your Full Name"
git config --global user.email "your-email@example.com"
git config --list
```

## 2. Initialize Local Git Repository

```bash
cd taskflow-devops
git init
```

## 3. Verify `.gitignore`

Ensure `.gitignore` excludes `node_modules/`, `.env`, logs, `dist/`, and `coverage/` so secrets and generated artifacts are never committed:

```bash
cat .gitignore
git status
```

## 4. Stage and Commit the Initial Application

```bash
git add .
git commit -m "Initial TaskFlow Node.js and MongoDB DevOps application"
```

## 5. Rename Primary Branch to `main`

```bash
git branch -M main
git branch
```

## 6. Create a GitHub Repository

1. Sign in to GitHub (`https://github.com`).
2. Click **New repository** (`+` menu -> **New repository**).
3. Set Repository name to `taskflow-devops`.
4. Choose **Public** (recommended for exam submission visibility).
5. **Do not** initialize with a README, `.gitignore`, or license (they already exist locally).
6. Click **Create repository**.

## 7. Connect Local Repository to GitHub

Replace `YOUR_GITHUB_USERNAME` with your GitHub username:

```bash
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/taskflow-devops.git
```

## 8. Push Initial Application to Remote

```bash
git push -u origin main
```

> **Authentication note:** When pushing over HTTPS, use your GitHub Personal Access Token (PAT) when prompted for a password, or configure SSH keys (`git@github.com:YOUR_GITHUB_USERNAME/taskflow-devops.git`). Never store tokens inside files.

## 9. Verify Remote Repository and Commit History

```bash
git remote -v
git log --oneline
git status
```
