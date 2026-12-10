Troubleshooting Guide

Common problems and fixes for the UniLLM API Gateway management backend (token management, provider routing, rate limits, usage tracking).

Adjust env var names, ports, and paths below to match your project.

Quick Checklist
Is the backend running? curl http://localhost:<PORT>/health
Are env vars loaded? (.env present, no typos, service restarted after change)
Is the database reachable and migrated?
Is the upstream provider (OpenAI, Anthropic, etc.) up and the key valid?
Check logs first: docker logs <container> --tail 200 or tail -f logs/app.log
1. Startup Issues
Server won't start / crashes immediately
Missing env vars: confirm required values exist (DATABASE_URL, JWT_SECRET, ENCRYPTION_KEY, provider keys).
Port already in use: lsof -i :<PORT> then kill the process or change PORT.
Dependency mismatch: reinstall (npm ci / pip install -r requirements.txt) and check Node/Python version.
Database connection errors
Verify host, port, user, password in DATABASE_URL.
Inside Docker, use the service name (e.g. db), not localhost.
Run pending migrations before starting the app.
2. Authentication & Token Management
401 Unauthorized
Cause	Fix
Missing Authorization header	Send Authorization: Bearer <token>
Token expired	Generate a new token / refresh
Token revoked or disabled	Check token status in the admin panel or DB
JWT_SECRET changed	Old tokens become invalid; reissue them
Extra whitespace or quotes in token	Copy the token again, trim it
403 Forbidden
Token lacks permission for the requested model/route.
Token is restricted by IP allowlist, model allowlist, or team/project scope.
Account is suspended or out of quota.
Token created but doesn't work
Confirm it was saved (check DB/cache).
If using Redis caching, flush or wait for TTL: redis-cli DEL token:<id>.
Make sure clocks are in sync (JWT iat/exp problems from server time drift).
Lost / leaked token
Revoke it immediately.
Issue a new one.
Review usage logs for suspicious activity.
Rotate JWT_SECRET only if the signing secret itself may be exposed (this invalidates all tokens).
3. Rate Limits & Quotas
429 Too Many Requests
Gateway limit hit: check the token's per-minute / per-day limits. Look at response headers such as Retry-After.
Upstream limit hit: the provider is rate limiting your key. Add more provider keys, enable fallback routing, or implement retry with exponential backoff.
Quota shows wrong value
Usage may be aggregated asynchronously; wait for the worker/queue to flush.
Check the cron/job that resets daily or monthly counters.
Verify timezone settings (reset boundaries differ between UTC and local time).
4. Upstream Provider Issues
502 / 503 / 504 from the gateway
Provider outage: check the provider's status page.
Timeout too low for long generations: increase UPSTREAM_TIMEOUT.
DNS / network egress blocked: curl https://api.openai.com from the server.
invalid_api_key from provider
Provider key is wrong, expired, or lacks billing.
Key stored encrypted but ENCRYPTION_KEY changed, so decryption fails. Re-enter the provider key.
Model not found
Model name mismatch between gateway alias and provider's real name.
Check the model mapping/config table.
Confirm the provider key has access to that model.
Streaming responses cut off or buffered
Disable proxy buffering (nginx: proxy_buffering off;).
Increase proxy_read_timeout.
Ensure Content-Type: text/event-stream and no gzip on SSE routes.
5. Routing, Load Balancing & Fallback
Requests always go to one provider: check weights/priority in routing config.
Fallback not triggering: confirm which status codes trigger fallback (usually 429, 5xx, timeouts).
Unhealthy provider not removed: verify health-check interval and failure threshold.
6. Usage, Billing & Logs
Usage not recorded
Check the logging worker/queue is running.
Confirm DB write permissions and disk space.
Streaming requests: token counts may only be written after the stream closes.
Token counts differ from provider
Gateway may estimate tokens with a different tokenizer. Prefer the usage field returned by the provider when available.
Costs look wrong
Verify per-model price table is up to date.
Check currency and per-1K vs per-1M token unit.
7. Deployment Issues
Docker
bash
docker compose ps
docker compose logs -f api
docker compose down && docker compose up -d --build
Container exits: read logs; often a missing env var or failed migration.
Changes not applied: rebuild with --build, and make sure .env is mounted or passed.
Reverse proxy (nginx / Caddy)
413 Request Entity Too Large: raise client_max_body_size.
CORS errors: add the frontend origin to the allowed origins setting.
Wrong client IP: configure X-Forwarded-For trust so IP-based rules work.
HTTPS / certificates
Renew expired certs; confirm the proxy reloaded.
8. Performance
Slow responses: compare gateway latency vs. direct provider latency to isolate the cause.
High DB load: add indexes on token ID, user ID, and timestamp columns in usage tables; archive old logs.
High memory: check for unbounded in-memory caches or unclosed streams.
9. Debugging Tips
Set LOG_LEVEL=debug temporarily (never log full tokens or provider keys).
Reproduce with curl:
bash
curl -i http://localhost:<PORT>/v1/chat/completions \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"model":"<model>","messages":[{"role":"user","content":"ping"}]}'
Include the request ID from the response in bug reports so logs can be traced.

10. Error Reference
Code	Meaning	First thing to check
400	Bad request	JSON body, model name, parameters
401	Unauthenticated	Token present, valid, not expired
403	Not permitted	Token scope, IP/model allowlist
404	Route/model not found	URL path, model mapping
413	Payload too large	Proxy body size limit
429	Rate limited	Gateway vs. upstream limit
500	Internal error	Backend logs / stack trace
502/503/504	Upstream failure/timeout	Provider status, timeout config
Still stuck?

When opening an issue, include:

Gateway version / commit hash
Request ID and timestamp
Sanitized request (no real tokens or keys)
Relevant log lines
Environment (Docker/bare metal, OS, DB type)
