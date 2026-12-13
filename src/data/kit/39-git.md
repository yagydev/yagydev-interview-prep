---
title: Q&A: Git
group: Core .NET, cloud and architecture (Q&A)
summary: About 93 questions with answers, kept in the order and wording of the original preparation notes.
---

A practical interview-preparation guide covering Git fundamentals, everyday commands, branching, merge/rebase, history rewriting, collaboration, internals, CI/CD, troubleshooting, and senior-level scenarios. Focused on questions commonly expected from experienced .NET developers, technical leads, architects, and principal engineers.

### Git Fundamentals

**Q. What is Git?**

Git is a distributed version control system used to track source-code changes, collaborate across branches, review history, and manage different versions of a project.

**Q. Git vs GitHub?**

Git is the version control system. GitHub is a hosted platform that provides Git repositories plus collaboration features such as pull requests, reviews, issues, actions, and permissions.

**Q. What is a repository?**

A Git repository contains the project's tracked history, objects, references, and metadata. A local repository stores its own copy of the history.

**Q. Working tree vs staging area vs repository?**

The working tree contains your current files, the staging area (index) records what will go into the next commit, and the repository stores committed history.

**Q. What is a commit?**

A commit is a snapshot of staged changes with metadata such as author, timestamp, parent commit(s), and message.

**Q. What is HEAD?**

HEAD is Git's symbolic reference to the currently checked-out commit or branch. It tells Git where your current checkout is positioned.

**Q. What is a branch?**

A branch is a movable reference to a commit, commonly used to develop a line of work independently.

**Q. What is a remote?**

A remote is a named reference to another Git repository, commonly used for sharing and synchronizing changes.

**Q. What is origin?**

origin is the conventional default name assigned to the remote repository from which a repository was cloned. It is only a name and can be changed.

**Q. What is .gitignore?**

It specifies intentionally untracked files or patterns Git should ignore, such as build output, local configuration, IDE files, and secrets. It does not remove files already tracked.

### Everyday Git Commands

**Q. git init?**

Initializes a new Git repository in the current directory.

**Q. git clone?**

Creates a local copy of a remote repository, including its history and configured remote reference.

**Q. git status?**

Shows the current branch, staged changes, unstaged changes, and untracked files.

**Q. git add?**

Stages changes for the next commit. It changes the index, not the commit history.

**Q. git commit?**

Creates a new commit from the staged snapshot.

**Q. git fetch?**

Downloads objects and updated remote-tracking references without merging them into the current branch.

**Q. git pull?**

Fetches from a remote and then integrates the fetched changes into the current branch according to the configured pull strategy, commonly merge or rebase.

**Q. git push?**

Transfers local commits/refs to a remote repository and updates the remote branch when permitted.

**Q. git log?**

Displays commit history. Options can show graph, branches, statistics, patches, and filtered history.

**Q. git diff?**

Shows differences between working-tree, index, and commits depending on the arguments used.

**Q. git show?**

Displays details and changes associated with a specific object, commonly a commit.

**Q. git restore?**

Used to restore files in the working tree or index. It provides a clearer alternative to some older checkout/reset usages.

**Q. git switch?**

Used primarily to switch branches and create branches, providing a clearer alternative to checkout for branch operations.

### Branching & Merging

**Q. Why use branches?**

Branches isolate work such as features, fixes, releases, or experiments so changes can be developed and reviewed without immediately affecting the main line.

**Q. How do you create and switch to a branch?**

Modern Git commonly uses git switch -c branch-name. Older workflows often use git checkout -b branch-name.

**Q. What is merging?**

Merging combines histories from two lines of development and may create a merge commit when the histories have diverged.

**Q. Fast-forward merge?**

If the target branch has no new commits since the source branch diverged, Git can move the target reference forward without creating a merge commit.

**Q. What is a three-way merge?**

Git compares the two branch tips and their common ancestor to determine how changes should be combined.

**Q. Merge conflict?**

A conflict occurs when Git cannot automatically reconcile competing changes. The developer resolves the affected files, stages the resolution, and completes the merge or rebase.

**Q. How do you resolve a merge conflict?**

Inspect conflict markers, understand both changes, choose or combine the correct result, test the code, stage resolved files, and continue the merge/rebase.

**Q. What is branch protection?**

Repository policies can require reviews, passing checks, signed commits, or other conditions before changes can be merged into protected branches.

**Q. What is a release branch?**

A branch used by some workflows to stabilize and prepare a release. Modern teams may instead use trunk-based development or short-lived branches depending on their delivery model.

### Merge vs Rebase

**Q. Merge vs rebase?**

Merge preserves the existing branch history and combines it with a merge commit when necessary. Rebase rewrites commits by replaying them on a new base, producing a more linear history.

**Q. When should you use rebase?**

It is useful for keeping a private/local feature branch current with the target branch before sharing or opening a final integration. It should be used carefully on already-published shared history.

**Q. Why avoid rebasing shared branches?**

Rebase changes commit identities. Other developers who already based work on the old history may face difficult reconciliation.

**Q. What does git pull --rebase do?**

It fetches remote changes and rebases your local unpublished commits on top of the updated remote branch rather than creating a merge commit.

**Q. Is rebase better than merge?**

Neither is universally better. Rebase can create a cleaner linear history; merge preserves the exact topology of integration. Team workflow and branch ownership should determine the choice.

**Q. How do you abort a rebase?**

Use git rebase --abort to return to the state before the rebase when it is safe and supported by the current operation.

### Reset, Revert & Restore

**Q. git reset --soft vs --mixed vs --hard?**

Soft moves HEAD while keeping changes staged. Mixed (the default) moves HEAD and resets the index while keeping working-tree changes. Hard resets HEAD, index, and working tree to the target commit and can discard uncommitted changes.

**Q. git revert?**

Creates a new commit that reverses the effect of an earlier commit. It is generally safer for shared history because it does not rewrite existing commits.

**Q. Reset vs revert?**

Reset rewrites where a branch reference points and can rewrite local history. Revert preserves history by adding a new inverse commit.

**Q. When should you use revert on production branches?**

When a committed change needs to be undone on a shared branch without rewriting history.

**Q. What is the danger of git reset --hard?**

Uncommitted working-tree and staged changes can be discarded. Recovery may be difficult unless the changes exist elsewhere or can be found through Git's reflog/object database.

**Q. What does git restore --staged do?**

It removes selected changes from the staging area while leaving the working-tree modifications intact.

### Stash, Cherry-Pick & Tags

**Q. What is git stash?**

It temporarily stores local modifications so you can switch context without committing unfinished work.

**Q. git stash vs commit?**

A commit creates a permanent history entry intended to represent a meaningful change. Stash is temporary local work-in-progress storage.

**Q. What is cherry-pick?**

Cherry-pick applies the changes introduced by one or more existing commits onto the current branch, creating new commit(s).

**Q. When would you use cherry-pick?**

For selectively backporting a bug fix to a release branch or moving a small isolated change between branches when a full merge is unnecessary.

**Q. What are Git tags?**

Tags are references used to mark specific commits, commonly for releases such as v1.0.0.

**Q. Annotated vs lightweight tag?**

A lightweight tag is simply a reference. An annotated tag is a Git object containing metadata such as tagger, date, message, and optionally a signature.

**Q. What is git bisect?**

A binary-search tool that helps identify the commit that introduced a bug by repeatedly testing good and bad revisions.

### Remote Collaboration

**Q. fetch vs pull?**

Fetch downloads remote history without changing your current branch. Pull fetches and then integrates those changes.

**Q. What is a remote-tracking branch?**

A local reference such as origin/main that records the last known state of a branch on a remote.

**Q. What is upstream branch?**

The branch configured as the default remote tracking target for a local branch, simplifying commands such as pull and push.

**Q. What is a pull request?**

A collaboration workflow where proposed changes are reviewed, checked by automation, discussed, and eventually integrated into a target branch.

**Q. What is a force push?**

A push that updates the remote branch even when the update is not a fast-forward. It can overwrite remote history and should be used carefully.

**Q. git push --force vs --force-with-lease?**

- force can overwrite remote history unconditionally. --force-with-lease adds a safety check that the remote reference has not changed unexpectedly, making it generally safer for intended history rewrites.

**Q. How do you keep a feature branch updated?**

Fetch the target branch and either merge it into the feature branch or rebase the feature branch onto it, following team policy. Run tests afterward.

### Git Internals

**Q. What is a Git object?**

Git stores content in objects such as blobs, trees, commits, and annotated tags, identified by cryptographic object IDs.

**Q. Blob vs tree?**

A blob stores file content. A tree represents directory structure and maps names to blobs or other trees.

**Q. What does a commit contain?**

A commit points to a tree representing the snapshot, parent commit(s), and metadata such as author, committer, message, and timestamps.

**Q. Why is Git considered distributed?**

Each clone normally contains its own repository history and can perform many operations locally without contacting a central server.

**Q. What is reflog?**

Reflog records movements of references such as HEAD and branch tips in a local repository, often allowing recovery of commits that are no longer reachable from normal branch references.

**Q. What is a detached HEAD?**

HEAD points directly to a commit rather than a branch reference. It is useful for inspecting or testing historical commits, but new commits may become unreachable unless you create a branch/tag.

**Q. What is garbage collection in Git?**

Git periodically or explicitly prunes unreachable objects after they are no longer protected by references/reflogs according to repository policies.

### Git Workflows & Best Practices

**Q. Git Flow vs trunk-based development?**

Git Flow uses structured long-lived branches such as develop/release/hotfix. Trunk-based development favors short-lived branches and frequent integration into the main branch. The right choice depends on release cadence, risk, and team practices.

**Q. What makes a good commit?**

A focused, logically complete change with a clear message, passing tests, and minimal unrelated modifications.

**Q. How often should you commit?**

Commit frequently enough to create useful logical checkpoints. Avoid commits that are so fragmented that the history becomes difficult to understand.

**Q. Should secrets be committed?**

No. Secrets should be stored in appropriate secret-management systems. If a secret is accidentally committed, remove it from the current code and rotate/revoke it because deleting the file alone does not erase it from history.

**Q. Why use small pull requests?**

They are easier to review, test, merge, and troubleshoot and reduce the risk of hiding unrelated changes.

**Q. What is conventional commit style?**

A structured commit-message convention, commonly using types such as feat, fix, docs, refactor, test, and chore. It can support automation and clearer history.

**Q. How do you handle generated files?**

Usually exclude reproducible build output and local artifacts through .gitignore, while committing generated files only when they are intentional source artifacts required by the project.

### Git Troubleshooting Questions

**Q. You committed to the wrong branch. What do you do?**

If the commit is local and unpublished, you can move the commit to the intended branch using branch/reset techniques. If already shared, prefer a safe approach such as revert/cherry-pick depending on the situation.

**Q. You have uncommitted changes and need to switch branches.**

Commit the work if it is logically ready, or stash it if it is temporary. Avoid destructive commands unless you intentionally want to discard changes.

**Q. Your push is rejected as non-fast-forward. Why?**

The remote branch contains commits that your local branch does not have. Fetch/integrate the remote changes, resolve conflicts if needed, then push again.

**Q. You accidentally deleted a branch. Can it be recovered?**

Often yes if the commit is still reachable through reflog or another reference. Find the previous commit and recreate the branch.

**Q. A bad commit was pushed. What should you do?**

For shared history, normally create a revert commit. For private/unshared history, reset or rebase may be appropriate.

**Q. Merge conflict appears during rebase. What steps?**

Inspect the conflict, resolve the files, stage them, run tests as appropriate, then use git rebase --continue. Abort with git rebase --abort if the operation should be abandoned.

**Q. Git repository is huge. What do you investigate?**

Large binaries, generated files, long-lived history, duplicated artifacts, large objects, and unnecessary files. Use appropriate history-rewriting or Git LFS strategies carefully, especially for shared repositories.

### Git + CI/CD + .NET

**Q. How does Git fit into CI/CD?**

A push or pull request can trigger automated build, test, security, packaging, and deployment workflows. Branch policies can require these checks before merging.

**Q. What should a CI pipeline validate?**

Restore/build, unit tests, integration tests where appropriate, static analysis, dependency/security checks, packaging, and other quality gates relevant to the project.

**Q. How would you manage environment-specific configuration?**

Keep environment-independent configuration in source control where appropriate, but store secrets and sensitive environment values in secure configuration/secret-management systems.

**Q. How should versioning work with Git?**

Use a consistent release strategy such as semantic versioning and tags, with automated build/release metadata where useful.

**Q. What is GitOps?**

An operational model where the desired system state is represented declaratively in Git and changes to that state drive automated deployment/reconciliation processes.

### Senior / Principal-Level Git Scenarios

**Q. A developer force-pushed main and removed commits. What do you do?**

Check reflogs/remote references or other clones to identify the previous tip, restore the branch carefully, communicate before rewriting again, and strengthen branch protection to prevent recurrence.

**Q. How would you design a branching strategy for a large .NET team?**

Choose based on release cadence and team topology. Prefer short-lived feature branches, protected main/release branches where necessary, mandatory CI/review gates, and automated deployment. Avoid long-lived divergence unless it provides clear value.

**Q. How do you handle hotfixes in production?**

Create a controlled fix from the appropriate production/release baseline, test it, review it, deploy it, and then ensure the fix is propagated back to the main development line to prevent regression.

**Q. A large feature has been under development for months. What would you change?**

Reduce branch lifetime through incremental delivery, feature flags, smaller vertical slices, frequent integration, and backward-compatible changes where possible.

**Q. How would you recover from accidentally committed secrets?**

Treat the secret as compromised: revoke/rotate it immediately, remove it from active code, clean history if required by the security process, and audit access/logs. History rewriting alone is not sufficient.

**Q. How do you investigate a regression introduced recently?**

Use git log, git diff, blame, bisect, CI artifacts, and deployment metadata to narrow the change. Reproduce with a test, fix it, and preserve the regression test.

**Q. How do you keep Git history useful at scale?**

Use focused commits, meaningful messages, small PRs, consistent merge/rebase policy, protected branches, tags/releases, automated checks, and documentation for exceptional workflows.

**Q. What Git topics should a principal engineer understand beyond commands?**

History rewriting and recovery, collaboration models, branching strategy, repository governance, CI/CD integration, release management, security, monorepo/polyrepo trade-offs, large-file management, and developer productivity.

### Rapid Revision — Must Know

**Q. Top Git questions to revise before an interview**

Git vs GitHub; working tree/index/repository; commit/HEAD/branch/remote; fetch vs pull; merge vs rebase; fast-forward; conflicts; reset vs revert vs restore; stash; cherry-pick; tags; bisect; reflog; detached HEAD; force vs force-with-lease; branch strategy; pull requests; branch protection; secrets; CI/CD; GitOps; production hotfixes; recovery scenarios.
