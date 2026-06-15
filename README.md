# Baatapp

Real-time chat application built with Spring Boot, WebSocket, RabbitMQ, and Redis.

## Architecture

- **WebSocket/STOMP** — bidirectional message transport
- **RabbitMQ** — message broker for distributed messaging
- **Redis** — user presence tracking
- **PostgreSQL** — message persistence
- **JWT** — stateless authentication

## Prerequisites

- Java 21
- PostgreSQL 13+
- RabbitMQ 3.9+
- Redis 6.0+
- Gradle

## Setup

### 1. PostgreSQL

```bash
createdb Baatapp
2. RabbitMQ
Download and start RabbitMQ:

bash
# macOS
brew install rabbitmq
brew services start rabbitmq

# Linux
sudo apt-get install rabbitmq-server
sudo systemctl start rabbitmq-server

# Docker
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3.12-management
Access management UI: http://localhost:15672 (guest/guest)

3. Redis
bash
# macOS
brew install redis
brew services start redis

# Linux
sudo apt-get install redis-server
sudo systemctl start redis-server

# Docker
docker run -d --name redis -p 6379:6379 redis:7
4. Application
bash
gradle clean build
gradle bootRun
Application runs on http://localhost:8080

API Endpoints
Auth
POST /api/auth/register — Register user
POST /api/auth/login — Login user

Conversations
POST /api/conversations — Create conversation
GET /api/conversations — Get user's conversations
GET /api/conversations/{id} — Get conversation details

Friend Requests
POST /api/users/friend-request/{username} — Send friend request
POST /api/users/friend-request/accept/{requestId} — Accept friend request
POST /api/users/friend-request/reject/{requestId} — Reject friend request
GET /api/users/friend-requests/pending — Get pending requests
GET /api/users/search/global — Search users
GET /api/users/search/connected — Search friends

WebSocket
Connect: ws://localhost:8080/ws/chat
Send: /app/chat/{conversationId} with ChatMessage payload
Subscribe: /topic/conversation/{conversationId}

Example Client Flow
javascript
const stompClient = new StompJs.Client({
    brokerURL: 'ws://localhost:8080/ws/chat'
});

stompClient.onConnect = () => {
    stompClient.subscribe('/topic/conversation/1', (message) => {
        console.log(JSON.parse(message.body));
    });
};

stompClient.activate();

// Send message
stompClient.publish({
    destination: '/app/chat/1',
    body: JSON.stringify({
        conversationId: 1,
        senderUsername: 'user1',
        content: 'Hello'
    })
});
Project Structure
text
src/main/java/com/nideev/Baatapp/
├── config/          — Spring configs (WebSocket, Security, RabbitMQ)
├── controller/      — REST + WebSocket controllers
├── dto/             — Data transfer objects
├── entity/          — JPA entities
├── event/           — RabbitMQ publisher/consumer + WebSocket events
├── exception/       — Global exception handling
├── repository/      — JPA repositories
├── security/        — JWT + Auth
├── service/         — Business logic
└── util/            — Utilities (JWT)
Testing
bash
gradle test
Uses H2 in-memory DB + Mockito for unit tests.

Features
✅ User authentication with JWT
✅ Real-time messaging via WebSocket
✅ Friend request system with accept/reject
✅ 1-day cooldown after rejection
✅ Global user search
✅ Redis presence tracking
✅ RabbitMQ message brokering
