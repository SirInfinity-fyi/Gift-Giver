
# GiftGiver

## Project Overview

GiftGiver is a mobile application designed to simplify the
process of finding, organizing, and selecting gifts for
friends, family members, and other recipients.

The application provides personalized gift recommendations
based on recipient information, interests, age, relationship,
occasion, and budget.

By combining AI-assisted recommendations, product discovery,
and wishlist management, GiftGiver aims to make gift shopping
more convenient, efficient, and personalized.

## Project Objectives

- Simplify the gift shopping experience.
- Reduce the time spent searching for appropriate gifts.
- Provide personalized gift recommendations using AI.
- Help users find gifts within their budget.
- Allow users to save and organize gift ideas.
- Support gift discovery through social features.

## Features

The following features represent the planned application scope.

### User Account Management
- Account registration and login
- User authentication
- Profile management
- Account settings

### Gift Discovery
- Search for gifts and products
- Browse gift recommendations
- Filter products based on preferences and budget
- View product descriptions, prices, ratings, and reviews

### AI-Assisted Recommendations
- Enter recipient information
- Specify interests, age, occasion, and budget
- Receive personalized gift suggestions

### Wishlist Management
- Add gifts to a personal wishlist
- View and manage saved gifts
- Remove unwanted gift ideas

### Social Features
- Add and manage friends
- View friends' wishlists
- Discover gift ideas for friends

### Interested List
- Save products that users are considering purchasing
- Organize potential gift purchases

### Store Information
- Discover nearby stores when supported
- View available pickup options
- Access external retailer information

### Notifications
- View application notifications
- Receive relevant gift-related updates

## System Architecture

GiftGiver is designed around a client-server architecture
that connects the mobile application to backend services,
a database, and external APIs.

| Component | Description |
|-----------|-------------|
| Mobile Application | Provides the user interface and navigation |
| Supabase | Handles authentication and application data |
| AI Service | Generates personalized gift recommendations |
| Product APIs | Provide external product and retailer information |
| Location Services | Support nearby store discovery |

## Technologies and Tools

- Supabase — Backend and database services
- PostgreSQL — Relational database
- REST APIs — External service communication
- AI API — Personalized gift recommendations
- Git — Version control
- GitHub — Repository and team collaboration
- Figma — UI/UX design and prototyping

## Application Workflow

1. The user creates an account or logs in.
2. The user searches for gifts or requests AI recommendations.
3. The user provides recipient preferences and a budget.
4. The application processes the provided information.
5. Relevant gift recommendations are displayed.
6. The user views product information.
7. The user saves gifts to a wishlist or interested list.
8. The user can explore purchasing options through retailers.

## Getting Started

### Prerequisites

Before running the application, ensure that you have:

- Git installed
- A compatible development environment
- The required mobile development tools
- Access to the project's Supabase instance
- Required API credentials

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd GiftGiver
   ```

3. Install the required project dependencies.

4. Configure the environment variables and backend services.

5. Start the application using the appropriate development
   command for the selected framework.

### Environment Configuration

The application may require credentials for:

- Supabase
- AI recommendation services
- External product APIs

Do not commit private API keys, passwords, or sensitive
environment variables to the repository.

## Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | General responses within 1 second |
| Gift Search | Search results within 3 seconds |
| AI Recommendations | Recommendations within 5 seconds |
| Filtering | Filter results within 2 seconds |
| Security | Protect user credentials and private information |
| Reliability | Handle failed requests without crashing |
| Usability | Provide simple and intuitive navigation |

## Testing

GiftGiver's test specification covers five levels of testing:

- Unit Testing
- Module Testing
- Integration Testing
- System Testing
- Acceptance Testing

Testing is intended to evaluate functionality, performance,
security, reliability, and usability.

## Project Documentation

The project includes the following documentation:

- Software Requirements Specification (SRS)
- Software Design Document
- User Manual
- Developer Guide
- Application Prototype
- Test Specification

## Development Team

| Team Member |
|-------------|
| Thanh Huynh |
| Nguyen Nguyen |
| Benjamin Lopez |
| PJ Vallente |
| Jeffrey Nuno |

## Project Status

Under Development

GiftGiver is being developed as an academic software
engineering project. Features and integrations are subject
to change throughout the development process.

---

GiftGiver — Making gift shopping simpler, smarter,
and more personal.
