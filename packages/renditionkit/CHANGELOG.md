# renditionkit

## 0.1.3

### Patch Changes

- Share one `MediaRejectedError` between all entry points. Files rejected by `renditionkit/image` or `renditionkit/repository-postgres` are now marked as rejected by a `renditionkit/bullmq` worker instead of being retried and marked as failed.
