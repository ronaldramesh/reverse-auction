-- Reverse Auction for Services Platform - Database Schema

-- Drop tables if they exist (for development)
DROP TABLE IF EXISTS dispute_messages;

DROP TABLE IF EXISTS disputes;

DROP TABLE IF EXISTS milestone_payments;

DROP TABLE IF EXISTS milestones;

DROP TABLE IF EXISTS messages;

DROP TABLE IF EXISTS reviews;

DROP TABLE IF EXISTS notifications;

DROP TABLE IF EXISTS transactions;

DROP TABLE IF EXISTS bids;

DROP TABLE IF EXISTS service_request_attachments;

DROP TABLE IF EXISTS service_requests;

DROP TABLE IF EXISTS provider_portfolios;

DROP TABLE IF EXISTS provider_skills;

DROP TABLE IF EXISTS service_providers;

DROP TABLE IF EXISTS categories;

DROP TABLE IF EXISTS users;

-- Users table (both clients and service providers)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    profile_image_url VARCHAR(500),
    role ENUM('CLIENT', 'PROVIDER', 'ADMIN') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Categories for services
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_category_id BIGINT,
    icon_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES categories (id) ON DELETE SET NULL,
    INDEX idx_parent (parent_category_id)
);

-- Service Providers extended profile
CREATE TABLE service_providers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    bio TEXT,
    hourly_rate DECIMAL(10, 2),
    experience_years INT,
    portfolio_url VARCHAR(500),
    verification_status ENUM(
        'PENDING',
        'VERIFIED',
        'REJECTED'
    ) DEFAULT 'PENDING',
    verification_document_url VARCHAR(500),
    rating_average DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    total_completed INT DEFAULT 0,
    total_earnings DECIMAL(12, 2) DEFAULT 0.00,
    response_time_hours INT,
    completion_rate DECIMAL(5, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_rating (rating_average),
    INDEX idx_verification (verification_status)
);

-- Provider Skills (many-to-many relationship concept, simplified)
CREATE TABLE provider_skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    provider_id BIGINT NOT NULL,
    skill_name VARCHAR(100) NOT NULL,
    proficiency_level ENUM(
        'BEGINNER',
        'INTERMEDIATE',
        'EXPERT'
    ) DEFAULT 'INTERMEDIATE',
    years_experience INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (provider_id) REFERENCES service_providers (id) ON DELETE CASCADE,
    INDEX idx_provider (provider_id),
    INDEX idx_skill (skill_name)
);

-- Provider Portfolio items
CREATE TABLE provider_portfolios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    provider_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    project_url VARCHAR(500),
    category_id BIGINT,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (provider_id) REFERENCES service_providers (id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
    INDEX idx_provider (provider_id)
);

-- Service Requests posted by clients
CREATE TABLE service_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    client_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    budget_min DECIMAL(10, 2),
    budget_max DECIMAL(10, 2),
    budget_currency VARCHAR(3) DEFAULT 'USD',
    deadline DATE,
    location VARCHAR(255),
    is_remote BOOLEAN DEFAULT TRUE,
    status ENUM(
        'OPEN',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED',
        'DISPUTED'
    ) DEFAULT 'OPEN',
    accepted_bid_id BIGINT,
    total_bids INT DEFAULT 0,
    views_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (client_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE RESTRICT,
    INDEX idx_client (client_id),
    INDEX idx_category (category_id),
    INDEX idx_status (status),
    INDEX idx_created (created_at)
);

-- Attachments for service requests
CREATE TABLE service_request_attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(50),
    file_size_kb INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
    INDEX idx_request (request_id)
);

-- Bids submitted by providers
CREATE TABLE bids (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    provider_id BIGINT NOT NULL,
    bid_amount DECIMAL(10, 2) NOT NULL,
    proposed_timeline_days INT,
    cover_letter TEXT,
    status ENUM(
        'PENDING',
        'ACCEPTED',
        'REJECTED',
        'WITHDRAWN'
    ) DEFAULT 'PENDING',
    is_auto_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES service_providers (id) ON DELETE CASCADE,
    INDEX idx_request (request_id),
    INDEX idx_provider (provider_id),
    INDEX idx_status (status),
    INDEX idx_amount (bid_amount),
    UNIQUE KEY unique_bid (request_id, provider_id)
);

-- Transactions and Escrow
CREATE TABLE transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    bid_id BIGINT NOT NULL,
    payer_id BIGINT NOT NULL,
    payee_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    platform_fee DECIMAL(10, 2) DEFAULT 0.00,
    net_amount DECIMAL(10, 2),
    payment_gateway VARCHAR(50), -- STRIPE, RAZORPAY, PAYPAL
    payment_gateway_transaction_id VARCHAR(255),
    escrow_status ENUM(
        'PENDING',
        'HELD',
        'RELEASED',
        'REFUNDED',
        'DISPUTED'
    ) DEFAULT 'PENDING',
    payment_method VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    released_at TIMESTAMP NULL,
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE RESTRICT,
    FOREIGN KEY (bid_id) REFERENCES bids (id) ON DELETE RESTRICT,
    FOREIGN KEY (payer_id) REFERENCES users (id) ON DELETE RESTRICT,
    FOREIGN KEY (payee_id) REFERENCES users (id) ON DELETE RESTRICT,
    INDEX idx_request (request_id),
    INDEX idx_escrow_status (escrow_status)
);

-- Milestones for project tracking
CREATE TABLE milestones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    description VARCHAR(500) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    due_date DATE,
    status ENUM(
        'PENDING',
        'SUBMITTED',
        'APPROVED',
        'REJECTED',
        'PAID'
    ) DEFAULT 'PENDING',
    milestone_order INT,
    deliverable_url VARCHAR(500),
    client_feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
    INDEX idx_request (request_id),
    INDEX idx_status (status)
);

-- Milestone payments
CREATE TABLE milestone_payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    milestone_id BIGINT NOT NULL,
    transaction_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (milestone_id) REFERENCES milestones (id) ON DELETE CASCADE,
    FOREIGN KEY (transaction_id) REFERENCES transactions (id) ON DELETE RESTRICT
);

-- Reviews and Ratings
CREATE TABLE reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    reviewer_id BIGINT NOT NULL,
    reviewee_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (
        rating >= 1
        AND rating <= 5
    ),
    review_text TEXT,
    communication_rating INT CHECK (
        communication_rating >= 1
        AND communication_rating <= 5
    ),
    quality_rating INT CHECK (
        quality_rating >= 1
        AND quality_rating <= 5
    ),
    professionalism_rating INT CHECK (
        professionalism_rating >= 1
        AND professionalism_rating <= 5
    ),
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (reviewee_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_reviewee (reviewee_id),
    INDEX idx_rating (rating),
    UNIQUE KEY unique_review (request_id, reviewer_id)
);

-- Messages between clients and providers
CREATE TABLE messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    message_text TEXT NOT NULL,
    attachment_url VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_request (request_id),
    INDEX idx_receiver (receiver_id),
    INDEX idx_created (created_at)
);

-- Notifications
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL, -- NEW_BID, BID_ACCEPTED, PAYMENT_RECEIVED, etc.
    title VARCHAR(255) NOT NULL,
    message TEXT,
    reference_id BIGINT, -- ID of related entity (bid, request, transaction)
    reference_type VARCHAR(50), -- BID, REQUEST, TRANSACTION, etc.
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_read (is_read),
    INDEX idx_created (created_at)
);

-- Disputes
CREATE TABLE disputes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    transaction_id BIGINT NOT NULL,
    raised_by_id BIGINT NOT NULL,
    against_id BIGINT NOT NULL,
    reason TEXT NOT NULL,
    status ENUM(
        'OPEN',
        'UNDER_REVIEW',
        'RESOLVED',
        'CLOSED'
    ) DEFAULT 'OPEN',
    resolution TEXT,
    resolved_by_admin_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
    FOREIGN KEY (transaction_id) REFERENCES transactions (id) ON DELETE RESTRICT,
    FOREIGN KEY (raised_by_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (against_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (resolved_by_admin_id) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_status (status)
);

-- Dispute messages/communications
CREATE TABLE dispute_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    dispute_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    message TEXT NOT NULL,
    attachment_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dispute_id) REFERENCES disputes (id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_dispute (dispute_id)
);

-- Insert sample categories
INSERT INTO
    categories (
        name,
        description,
        parent_category_id
    )
VALUES (
        'Graphic Design',
        'Logo, branding, illustrations, and visual design services',
        NULL
    ),
    (
        'Web Development',
        'Website creation, maintenance, and web applications',
        NULL
    ),
    (
        'Writing & Translation',
        'Content writing, copywriting, and translation services',
        NULL
    ),
    (
        'Digital Marketing',
        'SEO, social media marketing, and online advertising',
        NULL
    ),
    (
        'Video & Animation',
        'Video editing, motion graphics, and animation services',
        NULL
    ),
    (
        'Programming & Tech',
        'Software development, mobile apps, and technical services',
        NULL
    ),
    (
        'Business Consulting',
        'Strategy, planning, and business advisory services',
        NULL
    ),
    (
        'Tutoring & Education',
        'Academic tutoring and skill-based teaching',
        NULL
    ),
    (
        'Home Services',
        'Repairs, cleaning, and home improvement services',
        NULL
    ),
    (
        'Photography',
        'Event photography, product photography, and photo editing',
        NULL
    );

-- Insert subcategories
INSERT INTO
    categories (
        name,
        description,
        parent_category_id
    )
VALUES (
        'Logo Design',
        'Custom logo creation and branding',
        1
    ),
    (
        'UI/UX Design',
        'User interface and experience design',
        1
    ),
    (
        'Frontend Development',
        'HTML, CSS, JavaScript, React development',
        2
    ),
    (
        'Backend Development',
        'Server-side development, APIs, databases',
        2
    ),
    (
        'Content Writing',
        'Blog posts, articles, and website content',
        3
    ),
    (
        'Technical Writing',
        'Documentation, manuals, and guides',
        3
    ),
    (
        'SEO Services',
        'Search engine optimization and keyword research',
        4
    ),
    (
        'Social Media Management',
        'Content creation and community management',
        4
    );