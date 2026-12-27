CREATE TABLE IF NOT EXISTS abuse_reports (
    id BIGSERIAL PRIMARY KEY,

    short_code VARCHAR(32) NOT NULL,

    reason VARCHAR(50) NOT NULL
        CHECK (
            reason IN (
                'phishing',
                'malware',
                'spam',
                'scam',
                'other'
            )
        ),

    description TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (
            status IN (
                'pending',
                'reviewed',
                'dismissed',
                'action_taken'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_abuse_reports_status_created
ON abuse_reports (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_abuse_reports_short_code
ON abuse_reports (short_code);