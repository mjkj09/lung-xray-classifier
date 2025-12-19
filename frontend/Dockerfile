FROM node:24-alpine

WORKDIR /app

# Step 1: Copy package definition files
COPY package*.json ./

# Step 2: Install dependencies
RUN npm install

# Step 3: Copy the rest of the frontend source code
COPY . .

CMD ["npm", "run", "dev"]