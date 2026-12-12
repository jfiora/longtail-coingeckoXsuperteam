#!/bin/sh
set -e
mkdir -p /tmp/client_body /tmp/proxy /tmp/fastcgi /tmp/uwsgi /tmp/scgi
exec nginx -c /etc/nginx/nginx.conf -g "daemon off;"
