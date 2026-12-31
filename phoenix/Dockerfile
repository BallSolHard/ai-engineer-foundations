# The recipe for the box Phoenix travels in. The pipeline follows it from top to bottom, and builds an image.

# Start from a small Linux with Node already on it.
FROM node:22-alpine

# Work in this folder inside the box.
WORKDIR /app

# Install the two packages Phoenix needs to talk to AWS.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy Phoenix in.
COPY . .

# Let other computers reach it, and not only this one.
ENV HOST=0.0.0.0

# PHX-417: from here on, Phoenix runs as root, and root can do anything inside the box. Add the line that fixes it.

# Phoenix listens on port 3000.
EXPOSE 3000

# What to run when the box starts.
CMD ["node", "--disable-warning=ExperimentalWarning", "server.ts"]
