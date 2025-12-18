FROM nginx:alpine

# Copia os arquivos do frontend
COPY . /usr/share/nginx/html

# Copia a configuração customizada do Nginx (proxy /api)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
