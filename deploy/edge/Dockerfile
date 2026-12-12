# Build context is deploy/edge.
FROM nginx:1-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY docker-entrypoint.sh /docker-entrypoint-unprivileged.sh
RUN chmod 755 /docker-entrypoint-unprivileged.sh
USER nginx
EXPOSE 8080
STOPSIGNAL SIGQUIT
ENTRYPOINT ["/docker-entrypoint-unprivileged.sh"]
