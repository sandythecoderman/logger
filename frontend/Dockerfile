# /frontend/Dockerfile

# --- Stage 1: The 'Builder' ---
# This stage installs dependencies and builds the React static files.
FROM node:18-alpine AS builder

# Set the working directory
WORKDIR /app

# Copy package.json AND package-lock.json to leverage Docker cache
# This is a critical step for build speed.
COPY package.json package-lock.json ./

# Use 'npm ci' which is faster and safer for automated builds.
# It installs dependencies exactly as defined in package-lock.json.
RUN npm ci

# Copy the rest of the application source code
COPY . .

# Run the production build script
# This creates an optimized 'build' folder with static assets.
RUN npm run build


# --- Stage 2: The 'Final Server' ---
# This stage takes the built files from Stage 1 and serves them with Nginx.
# Nginx is a lightweight, high-performance web server.
FROM nginx:1.25-alpine

# Copy the optimized static files from the 'builder' stage
COPY --from=builder /app/build /usr/share/nginx/html

# Copy the custom Nginx configuration file
# This is needed to make client-side routing (React Router) work correctly.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose the port Nginx listens on
EXPOSE 80

# The default command for the nginx image will start the server
CMD ["nginx", "-g", "daemon off;"]