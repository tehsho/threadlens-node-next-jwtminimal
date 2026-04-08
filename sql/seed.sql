-- =========================
-- Seed search data + one JWT demo user
-- =========================

-- Demo user
-- Email: demo@threadlens.local
-- Password: Passw0rd!
INSERT INTO users (id, email, password_hash, full_name, is_active)
VALUES (
    'dddddddd-dddd-dddd-dddd-dddddddddd01',
    'demo@threadlens.local',
    crypt('Passw0rd!', gen_salt('bf')),
    'Demo User',
    TRUE
)
ON CONFLICT (email) DO NOTHING;

-- Insert root messages first
INSERT INTO messages (
    id, thread_id, parent_id, author_name, source_platform, language_code,
    content, created_at, tags, reaction_count, is_solution_candidate, embedding
)
VALUES
(
    '11111111-1111-1111-1111-111111111001',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    NULL,
    'Alice',
    'forum',
    'en',
    'I cannot log in after yesterday''s update. The page reloads but I stay signed out.',
    NOW() - INTERVAL '3 days',
    ARRAY['login', 'bug', 'auth'],
    5,
    FALSE,
    '[0.10, 0.20, 0.30, 0.40]'
),
(
    '22222222-2222-2222-2222-222222222001',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    NULL,
    'David',
    'forum',
    'en',
    'Payment times out during checkout after I click confirm. Anyone found a fix?',
    NOW() - INTERVAL '2 days',
    ARRAY['payment', 'checkout', 'timeout'],
    7,
    FALSE,
    '[0.20, 0.10, 0.40, 0.30]'
),
(
    '33333333-3333-3333-3333-333333333001',
    'cccccccc-cccc-cccc-cccc-ccccccccccc1',
    NULL,
    'Maria',
    'forum',
    'en',
    'Would love a dark mode option in the dashboard. Current UI is too bright at night.',
    NOW() - INTERVAL '1 day',
    ARRAY['feature-request', 'ui', 'dashboard'],
    12,
    FALSE,
    '[0.80, 0.10, 0.10, 0.20]'
)
ON CONFLICT DO NOTHING;

-- Insert replies
INSERT INTO messages (
    id, thread_id, parent_id, author_name, source_platform, language_code,
    content, created_at, tags, reaction_count, is_solution_candidate, embedding
)
VALUES
(
    '11111111-1111-1111-1111-111111111002',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '11111111-1111-1111-1111-111111111001',
    'Bob',
    'forum',
    'en',
    'Same issue here. It started right after the last deployment.',
    NOW() - INTERVAL '2 days 20 hours',
    ARRAY['login', 'bug'],
    3,
    FALSE,
    '[0.12, 0.18, 0.28, 0.42]'
),
(
    '11111111-1111-1111-1111-111111111003',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '11111111-1111-1111-1111-111111111001',
    'Chris',
    'forum',
    'en',
    'Clearing local storage fixed it for me. After that I could log in normally.',
    NOW() - INTERVAL '2 days 18 hours',
    ARRAY['login', 'solution', 'workaround'],
    15,
    TRUE,
    '[0.11, 0.21, 0.29, 0.39]'
),
(
    '11111111-1111-1111-1111-111111111004',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '11111111-1111-1111-1111-111111111003',
    'Eve',
    'forum',
    'en',
    'For me I had to clear local storage and then reset cookies too.',
    NOW() - INTERVAL '2 days 16 hours',
    ARRAY['login', 'solution', 'cookies'],
    9,
    TRUE,
    '[0.10, 0.22, 0.27, 0.41]'
),
(
    '22222222-2222-2222-2222-222222222002',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    '22222222-2222-2222-2222-222222222001',
    'Nina',
    'forum',
    'en',
    'We solved it by disabling one browser extension that was blocking the payment redirect.',
    NOW() - INTERVAL '1 day 18 hours',
    ARRAY['payment', 'solution', 'browser-extension'],
    11,
    TRUE,
    '[0.22, 0.09, 0.38, 0.31]'
),
(
    '22222222-2222-2222-2222-222222222003',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    '22222222-2222-2222-2222-222222222001',
    'Oscar',
    'forum',
    'en',
    'We also saw a timeout when the backend fraud-check API was slow.',
    NOW() - INTERVAL '1 day 12 hours',
    ARRAY['payment', 'api', 'timeout'],
    6,
    FALSE,
    '[0.24, 0.08, 0.41, 0.29]'
),
(
    '33333333-3333-3333-3333-333333333002',
    'cccccccc-cccc-cccc-cccc-ccccccccccc1',
    '33333333-3333-3333-3333-333333333001',
    'Leo',
    'forum',
    'en',
    'Dark mode would be great. A system theme switch would help accessibility too.',
    NOW() - INTERVAL '20 hours',
    ARRAY['feature-request', 'dark-mode', 'accessibility'],
    8,
    FALSE,
    '[0.79, 0.11, 0.09, 0.22]'
)
ON CONFLICT DO NOTHING;

-- Insert aggregated thread documents
INSERT INTO thread_documents (
    thread_id,
    root_message_id,
    title_or_root_content,
    aggregated_content,
    summary,
    created_at,
    updated_at,
    message_count,
    participant_count,
    tags,
    embedding
)
VALUES
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '11111111-1111-1111-1111-111111111001',
    'I cannot log in after yesterday''s update.',
    'Original post: I cannot log in after yesterday''s update. The page reloads but I stay signed out.
     Reply: Same issue here. It started right after the last deployment.
     Reply: Clearing local storage fixed it for me. After that I could log in normally.
     Reply: For me I had to clear local storage and then reset cookies too.',
    'Login issue after update. Multiple users affected. Most useful workaround: clear local storage, and in some cases cookies too.',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '2 days 16 hours',
    4,
    4,
    ARRAY['login', 'auth', 'bug', 'solution'],
    '[0.11, 0.20, 0.29, 0.40]'
),
(
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    '22222222-2222-2222-2222-222222222001',
    'Payment times out during checkout.',
    'Original post: Payment times out during checkout after I click confirm. Anyone found a fix?
     Reply: We solved it by disabling one browser extension that was blocking the payment redirect.
     Reply: We also saw a timeout when the backend fraud-check API was slow.',
    'Checkout timeout discussion. Possible causes include browser extension interference and backend fraud-check latency.',
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '1 day 12 hours',
    3,
    3,
    ARRAY['payment', 'checkout', 'timeout', 'solution'],
    '[0.23, 0.09, 0.39, 0.30]'
),
(
    'cccccccc-cccc-cccc-cccc-ccccccccccc1',
    '33333333-3333-3333-3333-333333333001',
    'Dark mode request in dashboard.',
    'Original post: Would love a dark mode option in the dashboard. Current UI is too bright at night.
     Reply: Dark mode would be great. A system theme switch would help accessibility too.',
    'Feature request for dark mode in dashboard with accessibility benefits.',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '20 hours',
    2,
    2,
    ARRAY['feature-request', 'ui', 'dashboard', 'accessibility'],
    '[0.80, 0.10, 0.10, 0.21]'
)
ON CONFLICT (thread_id) DO NOTHING;
