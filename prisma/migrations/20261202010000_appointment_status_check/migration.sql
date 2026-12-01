-- Enforce the appointment status domain at the database level. SQLite cannot
-- add a CHECK constraint to an existing table without rebuilding it, so use
-- triggers instead.
CREATE TRIGGER "Appointment_status_insert"
BEFORE INSERT ON "Appointment"
FOR EACH ROW
WHEN NEW."status" NOT IN ('scheduled', 'completed', 'cancelled', 'no-show')
BEGIN
  SELECT RAISE(ABORT, 'Invalid appointment status');
END;

CREATE TRIGGER "Appointment_status_update"
BEFORE UPDATE OF "status" ON "Appointment"
FOR EACH ROW
WHEN NEW."status" NOT IN ('scheduled', 'completed', 'cancelled', 'no-show')
BEGIN
  SELECT RAISE(ABORT, 'Invalid appointment status');
END;
