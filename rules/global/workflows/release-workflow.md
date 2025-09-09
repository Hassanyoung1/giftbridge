# Release Workflow

1. Ensure main branch is green (tests & lint).
2. Tag release vX.Y.Z.
3. Publish changelog & migration notes.
4. Deploy: web -> orchestrator -> workers.
5. Monitor order success rate, vendor errors, and payment reconciliation for 30 minutes post-deploy.
