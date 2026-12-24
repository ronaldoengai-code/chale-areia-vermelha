# Site estático servido pelo Caddy na porta 80. O HTTPS fica com o proxy da hospedagem.
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html /srv/
COPY css /srv/css
COPY js /srv/js
COPY assets /srv/assets
EXPOSE 80
