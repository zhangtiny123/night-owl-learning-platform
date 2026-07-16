FROM busybox:1.36.1-musl AS probe

FROM otel/opentelemetry-collector-contrib:0.104.0
COPY --from=probe /bin/busybox /busybox

# Preserve the pinned upstream image's non-root runtime explicitly.
USER 10001:10001
