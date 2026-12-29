FROM node:22-alpine
WORKDIR /srv
COPY package.json ./
COPY serveur ./serveur
COPY web ./web
ENV PORT=8080
EXPOSE 8080
CMD ["node", "serveur/serveur.mjs"]
