FROM node:18-slim
WORKDIR /app
RUN npm install -g firebase-tools
COPY functions/package*.json ./functions/
RUN npm ci --prefix functions
COPY . .
EXPOSE 5001
CMD ["firebase", "emulators:start", "--only", "functions"]
