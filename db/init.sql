\set ON_ERROR_STOP on
\getenv reader_password READER_PASSWORD
\getenv writer_password WRITER_PASSWORD
CREATE EXTENSION IF NOT EXISTS timescaledb;
CREATE EXTENSION IF NOT EXISTS vector;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE ROLE ri_reader LOGIN PASSWORD :'reader_password';
CREATE ROLE ri_writer LOGIN PASSWORD :'writer_password';
ALTER ROLE ri_reader SET statement_timeout = '3s';
ALTER ROLE ri_reader SET default_transaction_read_only = on;

CREATE TABLE observation (
    period timestamptz NOT NULL,
    country text NOT NULL CHECK (country ~ '^[A-Z]{3}$'),
    indicator text NOT NULL,
    value double precision NOT NULL CHECK (value BETWEEN -1000 AND 1000),
    PRIMARY KEY (period, country, indicator)
);
SELECT create_hypertable('observation', 'period', chunk_time_interval => INTERVAL '5 years');
CREATE TABLE headline (
    id text PRIMARY KEY,
    published timestamptz NOT NULL,
    section text NOT NULL CHECK (section IN ('world','policy')),
    title text NOT NULL,
    outlet text NOT NULL,
    url text NOT NULL CHECK (url LIKE 'https://news.google.com/rss/articles/%'),
    features vector(256) NOT NULL
);
CREATE INDEX headline_date ON headline(published DESC);
GRANT SELECT ON observation, headline TO ri_reader;
GRANT SELECT, INSERT, UPDATE ON observation, headline TO ri_writer;
