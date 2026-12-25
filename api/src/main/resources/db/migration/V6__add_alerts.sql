-- Add important-date events and migrate the existing deadline scope in one step.
ALTER TABLE deadlines RENAME TO events;
ALTER TABLE events
    ADD COLUMN kind varchar(16) NOT NULL DEFAULT 'DEADLINE',
    ADD CONSTRAINT ck_events_kind CHECK (kind IN ('DEADLINE', 'ALERT'));
ALTER TABLE events RENAME CONSTRAINT pk_deadlines TO pk_events;
ALTER TABLE events RENAME CONSTRAINT fk_deadlines_thread TO fk_events_thread;
ALTER TABLE events RENAME CONSTRAINT ck_deadlines_title TO ck_events_title;
ALTER INDEX ix_deadlines_thread_completion RENAME TO ix_events_thread_completion;
ALTER SEQUENCE deadline_sequence RENAME TO event_sequence;

ALTER TABLE deadline_attachments RENAME TO event_attachments;
ALTER TABLE event_attachments RENAME COLUMN deadline_id TO event_id;
ALTER TABLE event_attachments RENAME CONSTRAINT pk_deadline_attachments TO pk_event_attachments;
ALTER TABLE event_attachments RENAME CONSTRAINT uq_deadline_attachments_object_key TO uq_event_attachments_object_key;
ALTER TABLE event_attachments RENAME CONSTRAINT fk_deadline_attachments_user TO fk_event_attachments_user;
ALTER TABLE event_attachments RENAME CONSTRAINT fk_deadline_attachments_deadline TO fk_event_attachments_event;
ALTER TABLE event_attachments RENAME CONSTRAINT ck_deadline_attachments_filename TO ck_event_attachments_filename;
ALTER TABLE event_attachments RENAME CONSTRAINT ck_deadline_attachments_size TO ck_event_attachments_size;
ALTER INDEX ix_deadline_attachments_deadline_uploaded RENAME TO ix_event_attachments_event_uploaded;
ALTER INDEX ix_deadline_attachments_user RENAME TO ix_event_attachments_user;
ALTER SEQUENCE ddl_attach_sequence RENAME TO event_attachment_sequence;

ALTER TABLE deadline_notifications RENAME TO event_notifications;
ALTER TABLE event_notifications RENAME COLUMN deadline_id TO event_id;
ALTER TABLE event_notifications RENAME CONSTRAINT pk_deadline_notifications TO pk_event_notifications;
ALTER TABLE event_notifications RENAME CONSTRAINT fk_deadline_notifications_deadline TO fk_event_notifications_event;
ALTER TABLE event_notifications RENAME CONSTRAINT ck_deadline_notifications_type TO ck_event_notifications_type;
ALTER TABLE event_notifications RENAME CONSTRAINT ck_deadline_notifications_status TO ck_event_notifications_status;
ALTER INDEX uq_deadline_notifications_pending_type RENAME TO uq_event_notifications_pending_type;
ALTER INDEX ix_deadline_notifications_deadline_status RENAME TO ix_event_notifications_event_status;
ALTER INDEX ix_deadline_notifications_due RENAME TO ix_event_notifications_due;

ALTER TABLE user_scopes
    DROP CONSTRAINT ck_user_scopes_scope_type,
    DROP CONSTRAINT ck_user_scopes_role_compatibility;
ALTER TABLE chat_subscriptions DROP CONSTRAINT ck_chat_subscriptions_scope_type;

CREATE OR REPLACE FUNCTION validate_polymorphic_scope_target()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    CASE NEW.scope_type
        WHEN 'ORG' THEN
            PERFORM 1 FROM organizations WHERE id = NEW.scope_id FOR KEY SHARE;
        WHEN 'THR' THEN
            PERFORM 1 FROM threads WHERE id = NEW.scope_id FOR KEY SHARE;
        WHEN 'EVT' THEN
            PERFORM 1 FROM events WHERE id = NEW.scope_id FOR KEY SHARE;
        ELSE
            RAISE EXCEPTION USING
                ERRCODE = '23514',
                MESSAGE = format('invalid scope type %L', NEW.scope_type);
    END CASE;

    IF NOT FOUND THEN
        RAISE EXCEPTION USING
            ERRCODE = '23503',
            MESSAGE = format(
                'insert or update on table %I violates polymorphic scope foreign key: %s %s does not exist',
                TG_TABLE_NAME, NEW.scope_type, NEW.scope_id
            );
    END IF;
    RETURN NEW;
END;
$$;

UPDATE user_scopes
SET scope_type = 'EVT', role = 'EVT_ASSIGNEE'
WHERE scope_type = 'DDL';
UPDATE chat_subscriptions SET scope_type = 'EVT' WHERE scope_type = 'DDL';

ALTER TABLE user_scopes
    ADD CONSTRAINT ck_user_scopes_scope_type CHECK (scope_type IN ('ORG', 'THR', 'EVT')),
    ADD CONSTRAINT ck_user_scopes_role_compatibility CHECK (
        (scope_type = 'ORG' AND role IN ('ORG_MEMBER', 'ORG_ADMIN', 'ORG_OWNER'))
        OR (scope_type = 'THR' AND role IN ('THR_ASSIGNEE', 'THR_ADMIN', 'THR_OWNER'))
        OR (scope_type = 'EVT' AND role = 'EVT_ASSIGNEE')
    );
ALTER TABLE chat_subscriptions
    ADD CONSTRAINT ck_chat_subscriptions_scope_type CHECK (scope_type IN ('ORG', 'THR', 'EVT'));

DROP TRIGGER trg_deadlines_cleanup_scope_targets ON events;
CREATE TRIGGER trg_events_cleanup_scope_targets
AFTER DELETE ON events
FOR EACH ROW EXECUTE FUNCTION cleanup_polymorphic_scope_targets('EVT');

ALTER TABLE notification_outbox DROP CONSTRAINT ck_notification_outbox_source;
UPDATE notification_outbox SET source = CASE source
    WHEN 'DDL_EXPIRATION' THEN 'EVT_EXPIRATION'
    WHEN 'DDL_DUE_CHANGED' THEN 'EVT_DUE_CHANGED'
    ELSE source
END;
ALTER TABLE notification_outbox
    ADD CONSTRAINT ck_notification_outbox_source CHECK (source IN ('EVT_EXPIRATION', 'EVT_DUE_CHANGED'));

-- Convert persisted notification payloads before the typed publisher reads them.
-- Messages already in Kafka are normalized independently by the bot consumers.
UPDATE notification_outbox
SET payload = (payload - 'deadline') || jsonb_build_object(
    'type', CASE source
        WHEN 'EVT_EXPIRATION' THEN 'EVENT_REMINDER'
        WHEN 'EVT_DUE_CHANGED' THEN 'EVENT_DUE_CHANGED'
    END,
    'event', (payload->'deadline') || jsonb_build_object('kind', 'DEADLINE')
)
WHERE topic = 'private.integration.notifications'
    AND payload ? 'deadline';

DROP VIEW deadline_notification_recipients;
CREATE VIEW event_notification_recipients AS
SELECT
    e.id AS event_id,
    e.title AS event_title,
    e.due,
    e.is_completed,
    t.id AS thread_id,
    t.title AS thread_title,
    o.id AS organization_id,
    o.title AS organization_title,
    c.id AS chat_id,
    c.messenger_chat_id,
    c.messenger,
    c.language,
    c.time_zone,
    e.kind
FROM events e
JOIN threads t ON t.id = e.thread_id
JOIN organizations o ON o.id = t.organization_id
JOIN LATERAL (
    SELECT cs.chat_id FROM chat_subscriptions cs
    WHERE cs.scope_type = 'EVT' AND cs.scope_id = e.id
    UNION
    SELECT cs.chat_id FROM chat_subscriptions cs
    WHERE cs.scope_type = 'THR' AND cs.scope_id = t.id
    UNION
    SELECT cs.chat_id FROM chat_subscriptions cs
    WHERE cs.scope_type = 'ORG' AND cs.scope_id = o.id
) subscriptions ON true
JOIN chats c ON c.id = subscriptions.chat_id;
