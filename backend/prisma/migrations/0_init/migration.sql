-- Baseline migration: the Workspace tables that already exist in production (the old
-- queries.sql, corrected to match production: global_activities.activity_name is not unique). Production is marked as having this migration applied with
-- `prisma migrate resolve --applied 0_init`, so this SQL only ever runs on new,
-- empty databases (local Docker, CI, a fresh environment).
--
-- Check constraints, the trigger and its function cannot be described in
-- schema.prisma, so they live only here (and in later migrations that change them).

-- Table: users
CREATE TABLE "users" (
    "user_email"    VARCHAR(150)  NOT NULL,
    "user_password" VARCHAR(1000) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("user_email")
);

-- Table: current_day_activities
CREATE TABLE "current_day_activities" (
    "activity_name"        VARCHAR(40)    NOT NULL,
    "activity_description" VARCHAR(500),
    "activity_priority"    INTEGER,
    "activity_start_time"  TIME           NOT NULL,
    "activity_end_time"    TIME           NOT NULL,
    "activity_uuid"        UUID           NOT NULL DEFAULT gen_random_uuid(),
    "activity_type"        VARCHAR(1)     DEFAULT 'c',
    "activity_status"      INTEGER,
    "user_email"           VARCHAR(150),
    "activity_notes"       VARCHAR(10000),
    CONSTRAINT "pk_current_day_activities" PRIMARY KEY ("activity_uuid"),
    CONSTRAINT "current_day_activities_activity_name_key" UNIQUE ("activity_name"),
    CONSTRAINT "current_day_activities_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION,
    CONSTRAINT "chk_time" CHECK ("activity_start_time"::text < "activity_end_time"::text),
    CONSTRAINT "current_day_activities_activity_end_time_check" CHECK ("activity_end_time"::text <> ''),
    CONSTRAINT "current_day_activities_activity_name_check" CHECK ("activity_name"::text <> ''),
    CONSTRAINT "current_day_activities_activity_start_time_check" CHECK ("activity_start_time"::text <> ''),
    CONSTRAINT "current_day_activities_activity_status_check" CHECK ("activity_status" = ANY (ARRAY[0, 1]))
);

-- Function + trigger: start/end times of current-day activities must be in the future (EST)
CREATE OR REPLACE FUNCTION "check_start_end_time_future"()
RETURNS TRIGGER AS $$
DECLARE
    current_est_time TIME := (now() AT TIME ZONE 'America/New_York')::time;
    end_of_day TIME := '23:59:59';
BEGIN
    IF (NEW.activity_start_time IS DISTINCT FROM OLD.activity_start_time) OR
       (NEW.activity_end_time IS DISTINCT FROM OLD.activity_end_time) THEN

        IF NEW.activity_start_time <= current_est_time THEN
            RAISE EXCEPTION 'activity_start_time must be in the future (EST)';
        END IF;

        IF NEW.activity_start_time > end_of_day THEN
            RAISE EXCEPTION 'activity_start_time must be before 11:59 PM (EST)';
        END IF;

        IF NEW.activity_end_time <= NEW.activity_start_time THEN
            RAISE EXCEPTION 'activity_end_time must be after activity_start_time';
        END IF;

    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "ensure_start_end_time_future"
    BEFORE INSERT OR UPDATE ON "current_day_activities"
    FOR EACH ROW
    EXECUTE FUNCTION "check_start_end_time_future"();

-- Table: daily_activities
CREATE TABLE "daily_activities" (
    "activity_name"        VARCHAR(50)    NOT NULL,
    "activity_description" VARCHAR(500),
    "activity_priority"    INTEGER,
    "activity_start_time"  TIME           NOT NULL,
    "activity_end_time"    TIME           NOT NULL,
    "activity_uuid"        UUID           NOT NULL DEFAULT gen_random_uuid(),
    "activity_type"        VARCHAR(1)     DEFAULT 'd',
    "activity_status"      INTEGER,
    "user_email"           VARCHAR(150)   NOT NULL,
    "activity_notes"       VARCHAR(10000),
    CONSTRAINT "pk_activities" PRIMARY KEY ("activity_uuid"),
    CONSTRAINT "activities_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION,
    CONSTRAINT "activities_activity_end_time_check" CHECK ("activity_end_time"::text <> ''),
    CONSTRAINT "activities_activity_name_check" CHECK ("activity_name"::text <> ''),
    CONSTRAINT "activities_activity_start_time_check" CHECK ("activity_start_time"::text <> ''),
    CONSTRAINT "activities_activity_status_check" CHECK ("activity_status" = ANY (ARRAY[0, 1, 2])),
    CONSTRAINT "chk_time" CHECK ("activity_start_time"::text < "activity_end_time"::text)
);

-- Table: daily_activities_progress
CREATE TABLE "daily_activities_progress" (
    "record_uuid"    UUID         NOT NULL DEFAULT gen_random_uuid(),
    "activity_name"  VARCHAR(50)  NOT NULL,
    "activity_uuid"  VARCHAR(200) NOT NULL,
    "date_completed" DATE         NOT NULL,
    "user_email"     VARCHAR(150) NOT NULL,
    CONSTRAINT "daily_activities_progress_pkey" PRIMARY KEY ("record_uuid"),
    CONSTRAINT "daily_activities_progress_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION
);

-- Table: global_activities
CREATE TABLE "global_activities" (
    "record_uuid"   UUID         NOT NULL DEFAULT gen_random_uuid(),
    "activity_name" VARCHAR(50)  NOT NULL,
    "activity_uuid" VARCHAR(200) NOT NULL,
    "user_email"    VARCHAR(150) NOT NULL,
    CONSTRAINT "global_activities_pkey" PRIMARY KEY ("record_uuid"),
    CONSTRAINT "global_activities_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION
);

-- Table: missed_activities
CREATE TABLE "missed_activities" (
    "activity_name"        VARCHAR(50)  NOT NULL,
    "activity_description" VARCHAR(500),
    "activity_priority"    INTEGER,
    "activity_start_time"  TIME         NOT NULL,
    "activity_end_time"    TIME         NOT NULL,
    "activity_uuid"        UUID         NOT NULL DEFAULT gen_random_uuid(),
    "activity_date"        DATE,
    "user_email"           VARCHAR(150) NOT NULL,
    CONSTRAINT "missed_activities_pkey" PRIMARY KEY ("activity_uuid"),
    CONSTRAINT "missed_activities_activity_name_key" UNIQUE ("activity_name"),
    CONSTRAINT "missed_activities_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION,
    CONSTRAINT "chk_time" CHECK ("activity_start_time"::text < "activity_end_time"::text),
    CONSTRAINT "missed_activities_activity_end_time_check" CHECK ("activity_end_time"::text <> ''),
    CONSTRAINT "missed_activities_activity_name_check" CHECK ("activity_name"::text <> ''),
    CONSTRAINT "missed_activities_activity_start_time_check" CHECK ("activity_start_time"::text <> '')
);

-- Table: upcoming_activities
CREATE TABLE "upcoming_activities" (
    "activity_name"        VARCHAR(50)  NOT NULL,
    "activity_description" VARCHAR(500),
    "activity_priority"    INTEGER,
    "activity_start_time"  TIME         NOT NULL,
    "activity_end_time"    TIME         NOT NULL,
    "activity_uuid"        UUID         NOT NULL DEFAULT gen_random_uuid(),
    "activity_date"        DATE,
    "user_email"           VARCHAR(150) NOT NULL,
    CONSTRAINT "upcoming_activities_pkey" PRIMARY KEY ("activity_uuid"),
    CONSTRAINT "upcoming_activities_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION,
    CONSTRAINT "chk_time" CHECK ("activity_start_time"::text < "activity_end_time"::text),
    CONSTRAINT "upcoming_activities_activity_end_time_check" CHECK ("activity_end_time"::text <> ''),
    CONSTRAINT "upcoming_activities_activity_name_check" CHECK ("activity_name"::text <> ''),
    CONSTRAINT "upcoming_activities_activity_start_time_check" CHECK ("activity_start_time"::text <> '')
);

-- Table: user_session
CREATE TABLE "user_session" (
    "record_uuid"        UUID         NOT NULL DEFAULT gen_random_uuid(),
    "user_email"         VARCHAR(150),
    "session_start_time" TIME,
    "session_end_time"   TIME,
    "break_time"         INTEGER,
    "total_sessions"     INTEGER,
    "session_type"       VARCHAR(1),
    "session_version"    VARCHAR(1),
    CONSTRAINT "user_session_pkey" PRIMARY KEY ("record_uuid"),
    CONSTRAINT "user_session_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION,
    CONSTRAINT "user_session_check" CHECK ("session_start_time" < "session_end_time"),
    CONSTRAINT "user_session_session_type_check" CHECK ("session_type"::text = ANY (ARRAY['q'::character varying::text, 'd'::character varying::text])),
    CONSTRAINT "user_session_session_version_check" CHECK ("session_version"::text = ANY (ARRAY['o'::character varying::text, 'n'::character varying::text]))
);

-- Table: user_statistics
CREATE TABLE "user_statistics" (
    "record_id"            UUID         NOT NULL DEFAULT gen_random_uuid(),
    "user_email"           VARCHAR(150) NOT NULL,
    "date"                 DATE         NOT NULL,
    "skipped_activities"   INTEGER      NOT NULL,
    "completed_activities" INTEGER      NOT NULL,
    CONSTRAINT "user_statistics_pkey" PRIMARY KEY ("record_id"),
    CONSTRAINT "user_statistics_user_email_fkey" FOREIGN KEY ("user_email")
        REFERENCES "users" ("user_email") ON UPDATE NO ACTION ON DELETE NO ACTION
);
